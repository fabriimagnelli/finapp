import { z } from 'zod';
import type { Installment, InstallmentPlan, Transaction } from './types';

export const installmentPlanInputSchema = z
  .object({
    accountId: z.string().min(1, 'Elegí la cuenta donde impacta.'),
    categoryId: z.string().nullable().optional().default(null),
    description: z
      .string()
      .trim()
      .min(1, 'Ingresá una descripción de la compra.')
      .max(120, 'La descripción es demasiado larga.'),
    purchaseDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Fecha de compra inválida.'),
    firstDueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Fecha de 1.er vencimiento inválida.'),
    installmentsCount: z
      .number()
      .int('La cantidad de cuotas debe ser entera.')
      .min(1, 'Mínimo 1 cuota.')
      .max(120, 'Máximo 120 cuotas.'),
    mode: z.enum(['equal', 'financed_plus_installment']),
    totalAmount: z.number().int().positive().optional(),
    financedAmount: z.number().int().positive().optional(),
    installmentAmount: z.number().int().positive().optional(),
  })
  .superRefine((val, ctx) => {
    if (val.mode === 'equal') {
      if (!val.totalAmount || val.totalAmount <= 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['totalAmount'],
          message: 'Ingresá el monto total de la compra.',
        });
      }
    } else {
      if (!val.financedAmount || val.financedAmount <= 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['financedAmount'],
          message: 'Ingresá el monto financiado (valor contado).',
        });
      }
      if (!val.installmentAmount || val.installmentAmount <= 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['installmentAmount'],
          message: 'Ingresá el valor de cada cuota.',
        });
      }
    }
  });

export type InstallmentPlanInput = z.infer<typeof installmentPlanInputSchema>;

export interface ScheduledInstallmentPreview {
  number: number;
  dueDate: string;
  amount: number;
}

export interface InstallmentCalculation {
  totalAmount: number;
  financedAmount: number | null;
  interestAmount: number;
  interestRatePct: number;
  schedule: ScheduledInstallmentPreview[];
}

export function addMonthsKeepingDay(dateIso: string, monthsToAdd: number): string {
  const [y, m, d] = dateIso.split('-').map(Number);
  const targetZeroBasedMonth = m - 1 + monthsToAdd;
  const targetYear = y + Math.floor(targetZeroBasedMonth / 12);
  const targetMonth = ((targetZeroBasedMonth % 12) + 12) % 12;
  const daysInTargetMonth = new Date(targetYear, targetMonth + 1, 0).getDate();
  const clampedDay = Math.min(d, daysInTargetMonth);
  const mm = String(targetMonth + 1).padStart(2, '0');
  const dd = String(clampedDay).padStart(2, '0');
  return `${targetYear}-${mm}-${dd}`;
}

export function calculateInstallmentPlan(
  input: InstallmentPlanInput,
): InstallmentCalculation {
  const n = input.installmentsCount;
  const schedule: ScheduledInstallmentPreview[] = [];

  if (input.mode === 'equal') {
    const total = input.totalAmount ?? 0;
    const base = Math.floor(total / n);
    const remainder = total % n;

    for (let i = 1; i <= n; i++) {
      schedule.push({
        number: i,
        dueDate: addMonthsKeepingDay(input.firstDueDate, i - 1),
        amount: base + (i <= remainder ? 1 : 0),
      });
    }

    return {
      totalAmount: total,
      financedAmount: null,
      interestAmount: 0,
      interestRatePct: 0,
      schedule,
    };
  }

  const financed = input.financedAmount ?? 0;
  const quota = input.installmentAmount ?? 0;
  const total = quota * n;
  const interestAmount = total - financed;
  const interestRatePct =
    financed > 0 ? Math.round((interestAmount / financed) * 1000) / 10 : 0;

  for (let i = 1; i <= n; i++) {
    schedule.push({
      number: i,
      dueDate: addMonthsKeepingDay(input.firstDueDate, i - 1),
      amount: quota,
    });
  }

  return {
    totalAmount: total,
    financedAmount: financed,
    interestAmount,
    interestRatePct,
    schedule,
  };
}

export interface PlanSummary {
  paidCount: number;
  pendingCount: number;
  paidAmount: number;
  remainingAmount: number;
  interestAmount: number;
  interestRatePct: number;
  nextPending: Installment | null;
}

export function summarizeInstallmentPlan(
  plan: InstallmentPlan,
  installments: Installment[],
): PlanSummary {
  const sorted = [...installments].sort((a, b) => a.number - b.number);
  let paidCount = 0;
  let paidAmount = 0;
  let remainingAmount = 0;
  let nextPending: Installment | null = null;

  for (const inst of sorted) {
    if (inst.status === 'paid') {
      paidCount += 1;
      paidAmount += inst.amount;
    } else {
      remainingAmount += inst.amount;
      if (!nextPending) {
        nextPending = inst;
      }
    }
  }

  const interestAmount =
    plan.mode === 'financed_plus_installment' && plan.financedAmount
      ? plan.totalAmount - plan.financedAmount
      : 0;
  const interestRatePct =
    plan.mode === 'financed_plus_installment' &&
    plan.financedAmount &&
    plan.financedAmount > 0
      ? Math.round((interestAmount / plan.financedAmount) * 1000) / 10
      : 0;

  return {
    paidCount,
    pendingCount: sorted.length - paidCount,
    paidAmount,
    remainingAmount,
    interestAmount,
    interestRatePct,
    nextPending,
  };
}

export function buildPaymentTransactionDraft(
  plan: InstallmentPlan,
  installment: Installment,
  paymentDate: string,
): Omit<Transaction, 'id' | 'userId' | 'createdAt'> {
  return {
    accountId: plan.accountId,
    categoryId: plan.categoryId,
    type: 'expense',
    amount: installment.amount,
    date: paymentDate,
    note: `${plan.description} (${installment.number}/${plan.installmentsCount})`,
    transferAccountId: null,
    tagIds: [],
  };
}
