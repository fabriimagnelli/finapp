import { describe, expect, it } from 'vitest';
import {
  addMonthsKeepingDay,
  buildPaymentTransactionDraft,
  calculateInstallmentPlan,
  summarizeInstallmentPlan,
} from '../installments';
import type { Installment, InstallmentPlan } from '../types';

describe('Installment plans & schedule math', () => {
  it('mantiene el día del mes sin desbordar meses cortos', () => {
    expect(addMonthsKeepingDay('2026-01-31', 1)).toBe('2026-02-28');
    expect(addMonthsKeepingDay('2026-12-10', 2)).toBe('2027-02-10');
  });

  it('reparte centavos exactamente en modo equal (Total ÷ N)', () => {
    const calc = calculateInstallmentPlan({
      accountId: 'acc-bank',
      categoryId: 'cat-tech',
      description: 'Monitor',
      purchaseDate: '2026-11-24',
      firstDueDate: '2026-12-10',
      installmentsCount: 3,
      mode: 'equal',
      totalAmount: 10_000_00 + 2, // $ 10.000,02 => 333.334 + 333.334 + 333.334? No: 1000002 / 3 = 333334 exacto, probemos +1:
    });
    expect(calc.schedule.reduce((s, x) => s + x.amount, 0)).toBe(10_000_02);

    const uneven = calculateInstallmentPlan({
      accountId: 'acc-bank',
      categoryId: 'cat-tech',
      description: 'Auriculares',
      purchaseDate: '2026-11-24',
      firstDueDate: '2026-12-10',
      installmentsCount: 3,
      mode: 'equal',
      totalAmount: 10_000_01, // 1000001 % 3 = 2
    });
    expect(uneven.schedule.map((s) => s.amount)).toEqual([333334, 333334, 333333]);
    expect(uneven.schedule.reduce((s, x) => s + x.amount, 0)).toBe(10_000_01);
    expect(uneven.interestAmount).toBe(0);
  });

  it('deduce el interés total y porcentaje en modo Financiado + cuota', () => {
    const calc = calculateInstallmentPlan({
      accountId: 'acc-bank',
      categoryId: 'cat-home',
      description: 'Silla ergonómica estudio',
      purchaseDate: '2026-11-24',
      firstDueDate: '2026-12-10',
      installmentsCount: 6,
      mode: 'financed_plus_installment',
      financedAmount: 420_000_00,
      installmentAmount: 78_500_00,
    });

    expect(calc.totalAmount).toBe(471_000_00);
    expect(calc.interestAmount).toBe(51_000_00);
    expect(calc.interestRatePct).toBe(12.1);
    expect(calc.schedule).toHaveLength(6);
    expect(calc.schedule[0].dueDate).toBe('2026-12-10');
    expect(calc.schedule[5].dueDate).toBe('2027-05-10');
  });

  it('resume progreso del plan y genera el gasto al marcar una cuota pagada', () => {
    const plan: InstallmentPlan = {
      id: 'plan-1',
      userId: 'u1',
      accountId: 'acc-bank',
      categoryId: 'cat-tech',
      description: 'Notebook trabajo',
      purchaseDate: '2026-08-12',
      totalAmount: 186_000_00,
      financedAmount: null,
      installmentsCount: 3,
      firstDueDate: '2026-09-10',
      mode: 'equal',
      createdAt: '2026-08-12T10:00:00Z',
    };
    const insts: Installment[] = [
      {
        id: 'i1',
        planId: 'plan-1',
        userId: 'u1',
        number: 1,
        dueDate: '2026-09-10',
        amount: 62_000_00,
        status: 'paid',
        paidTransactionId: 'tx-p1',
        createdAt: '2026-08-12T10:00:00Z',
      },
      {
        id: 'i2',
        planId: 'plan-1',
        userId: 'u1',
        number: 2,
        dueDate: '2026-10-10',
        amount: 62_000_00,
        status: 'pending',
        paidTransactionId: null,
        createdAt: '2026-08-12T10:00:00Z',
      },
      {
        id: 'i3',
        planId: 'plan-1',
        userId: 'u1',
        number: 3,
        dueDate: '2026-11-10',
        amount: 62_000_00,
        status: 'pending',
        paidTransactionId: null,
        createdAt: '2026-08-12T10:00:00Z',
      },
    ];

    const summary = summarizeInstallmentPlan(plan, insts);
    expect(summary.paidCount).toBe(1);
    expect(summary.pendingCount).toBe(2);
    expect(summary.paidAmount).toBe(62_000_00);
    expect(summary.remainingAmount).toBe(124_000_00);
    expect(summary.nextPending?.id).toBe('i2');

    const draft = buildPaymentTransactionDraft(plan, insts[1], '2026-10-10');
    expect(draft.type).toBe('expense');
    expect(draft.amount).toBe(62_000_00);
    expect(draft.note).toBe('Notebook trabajo (2/3)');
  });
});
