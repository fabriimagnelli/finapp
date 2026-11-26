import { describe, expect, it } from 'vitest';
import {
  computeBalanceEvolution,
  computeCategoryBreakdown,
  computeInstallmentHorizon,
  computeMonthlyFlow,
  computeMonthlySummary,
} from '../reports';
import type { FinzAppState } from '../types';

const sampleState: FinzAppState = {
  accounts: [
    {
      id: 'acc-bank',
      userId: 'u1',
      name: 'Banco',
      type: 'bank',
      initialBalance: 100_000_00,
      archived: false,
      createdAt: '2026-07-01T00:00:00Z',
    },
  ],
  categories: [
    {
      id: 'cat-super',
      userId: 'u1',
      name: 'Supermercado',
      kind: 'expense',
      color: '#0E4D34',
      icon: 'cart',
      isDefault: true,
      createdAt: '2026-07-01T00:00:00Z',
    },
    {
      id: 'cat-sueldo',
      userId: 'u1',
      name: 'Sueldo',
      kind: 'income',
      color: '#0D6B43',
      icon: 'cash',
      isDefault: true,
      createdAt: '2026-07-01T00:00:00Z',
    },
  ],
  tags: [],
  transactions: [
    {
      id: 'tx-inc',
      userId: 'u1',
      accountId: 'acc-bank',
      categoryId: 'cat-sueldo',
      type: 'income',
      amount: 1_250_000_00,
      date: '2026-11-04',
      note: 'Sueldo',
      transferAccountId: null,
      tagIds: [],
      createdAt: '2026-11-04T09:00:00Z',
    },
    {
      id: 'tx-exp',
      userId: 'u1',
      accountId: 'acc-bank',
      categoryId: 'cat-super',
      type: 'expense',
      amount: 148_200_00,
      date: '2026-11-15',
      note: 'Compra del mes',
      transferAccountId: null,
      tagIds: [],
      createdAt: '2026-11-15T12:00:00Z',
    },
    {
      id: 'tx-inst-paid',
      userId: 'u1',
      accountId: 'acc-bank',
      categoryId: 'cat-super',
      type: 'expense',
      amount: 62_000_00,
      date: '2026-11-10',
      note: 'Notebook (3/12)',
      transferAccountId: null,
      tagIds: [],
      createdAt: '2026-11-10T12:00:00Z',
    },
  ],
  installmentPlans: [
    {
      id: 'plan-1',
      userId: 'u1',
      accountId: 'acc-bank',
      categoryId: null,
      description: 'Notebook',
      purchaseDate: '2026-08-12',
      totalAmount: 744_000_00,
      financedAmount: null,
      installmentsCount: 12,
      firstDueDate: '2026-09-10',
      mode: 'equal',
      createdAt: '2026-08-12T10:00:00Z',
    },
  ],
  installments: [
    {
      id: 'i-nov',
      planId: 'plan-1',
      userId: 'u1',
      number: 3,
      dueDate: '2026-11-10',
      amount: 62_000_00,
      status: 'paid',
      paidTransactionId: 'tx-inst-paid',
      createdAt: '2026-08-12T10:00:00Z',
    },
    {
      id: 'i-dec',
      planId: 'plan-1',
      userId: 'u1',
      number: 4,
      dueDate: '2026-12-10',
      amount: 265_000_00,
      status: 'pending',
      paidTransactionId: null,
      createdAt: '2026-08-12T10:00:00Z',
    },
  ],
  goals: [],
  goalContributions: [],
};

describe('Reports, monthly summary & installment horizon', () => {
  it('calcula el resumen mensual sin duplicar cuotas pagadas', () => {
    const summary = computeMonthlySummary(sampleState, '2026-11');
    expect(summary.incomeTotal).toBe(1_250_000_00);
    expect(summary.expensesNonInstallment).toBe(148_200_00);
    expect(summary.installmentsTotal).toBe(62_000_00);
    expect(summary.totalOutflow).toBe(210_200_00);
    expect(summary.remainingThisMonth).toBe(1_039_800_00);
  });

  it('arma horizonte de 6 meses de cuotas marcando el mes crítico', () => {
    const horizon = computeInstallmentHorizon(sampleState, '2026-11', 6, 250_000_00);
    expect(horizon).toHaveLength(6);
    expect(horizon[0].monthKey).toBe('2026-12');
    expect(horizon[0].totalAmount).toBe(265_000_00);
    expect(horizon[0].isCritical).toBe(true);
    expect(horizon[0].tier).toBe('confirmed');
    expect(horizon[2].tier).toBe('projected');
  });

  it('reconcilia gasto por categoría, flujo mensual y evolución de saldo', () => {
    const breakdown = computeCategoryBreakdown(sampleState, '2026-11');
    expect(breakdown.totalOutflow).toBe(210_200_00);
    expect(breakdown.items.reduce((s, x) => s + x.amount, 0)).toBe(210_200_00);

    const flow = computeMonthlyFlow(sampleState, '2026-11', 3);
    expect(flow).toHaveLength(3);
    expect(flow[2].income).toBe(1_250_000_00);
    expect(flow[2].outflow).toBe(210_200_00);

    const evolution = computeBalanceEvolution(sampleState, '2026-11', 3);
    expect(evolution[0].balance).toBe(100_000_00);
    expect(evolution[2].balance).toBe(100_000_00 + 1_250_000_00 - 148_200_00 - 62_000_00);
  });
});
