import { z } from 'zod';
import type { HorizonMonthBar } from './reports';
import type { Goal, GoalContribution } from './types';

export const goalInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Ingresá un nombre para la meta.')
    .max(100, 'El nombre es demasiado largo.'),
  targetAmount: z
    .number()
    .int('El objetivo debe expresarse en centavos.')
    .positive('El objetivo debe ser mayor a cero.'),
  targetDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Fecha límite inválida.'),
  color: z
    .string()
    .trim()
    .regex(/^#[0-9A-Fa-f]{6}$/)
    .default('#0E4D34'),
  icon: z.string().trim().min(1).max(32).default('target'),
});

export const goalContributionInputSchema = z.object({
  goalId: z.string().min(1, 'Elegí una meta.'),
  accountId: z.string().nullable().optional().default(null),
  amount: z
    .number()
    .int('El aporte debe expresarse en centavos.')
    .positive('El aporte debe ser mayor a cero.'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Fecha de aporte inválida.'),
  note: z.string().trim().max(180).optional().default(''),
});

export interface GoalWithProgress extends Goal {
  savedAmount: number;
  remainingAmount: number;
  progressPct: number;
}

export function summarizeGoals(
  goals: Goal[],
  contributions: GoalContribution[],
): GoalWithProgress[] {
  const byGoal = new Map<string, number>();
  for (const c of contributions) {
    byGoal.set(c.goalId, (byGoal.get(c.goalId) ?? 0) + c.amount);
  }

  return goals.map((goal) => {
    const savedAmount = byGoal.get(goal.id) ?? 0;
    const remainingAmount = Math.max(0, goal.targetAmount - savedAmount);
    const progressPct =
      goal.targetAmount > 0
        ? Math.min(100, Math.round((savedAmount / goal.targetAmount) * 100))
        : 0;
    return {
      ...goal,
      savedAmount,
      remainingAmount,
      progressPct,
    };
  });
}

export interface TightMonthAlert {
  isTight: boolean;
  monthKey: string;
  monthLabel: string;
  installmentsAmount: number;
  estimatedMargin: number;
}

export function evaluateTightMonthAlert(
  horizon: HorizonMonthBar[],
  referenceMonthlyIncome: number,
  referenceMonthlyNonInstallmentExpense: number,
): TightMonthAlert | null {
  const nextMonth = horizon[0];
  if (!nextMonth || nextMonth.totalAmount === 0) return null;

  const estimatedMargin =
    referenceMonthlyIncome -
    referenceMonthlyNonInstallmentExpense -
    nextMonth.totalAmount;

  const isTight =
    nextMonth.isCritical ||
    (referenceMonthlyIncome > 0 && estimatedMargin < 100_000_00);

  if (!isTight) return null;

  return {
    isTight: true,
    monthKey: nextMonth.monthKey,
    monthLabel: nextMonth.labelLong,
    installmentsAmount: nextMonth.totalAmount,
    estimatedMargin,
  };
}
