import { describe, expect, it } from 'vitest';
import { evaluateTightMonthAlert, summarizeGoals } from '../goals';
import type { HorizonMonthBar } from '../reports';
import type { Goal, GoalContribution } from '../types';

describe('Savings goals & tight-month alert', () => {
  const goals: Goal[] = [
    {
      id: 'g1',
      userId: 'u1',
      name: 'Fondo de emergencia',
      targetAmount: 1_500_000_00,
      targetDate: '2027-06-30',
      color: '#0E4D34',
      icon: 'target',
      createdAt: '2026-10-01T00:00:00Z',
    },
  ];

  const contribs: GoalContribution[] = [
    {
      id: 'c1',
      goalId: 'g1',
      userId: 'u1',
      accountId: 'acc-bank',
      amount: 950_000_00,
      date: '2026-11-05',
      note: 'Ahorro mensual',
      createdAt: '2026-11-05T10:00:00Z',
    },
  ];

  it('calcula acumulado, faltante y porcentaje redondeado', () => {
    const res = summarizeGoals(goals, contribs);
    expect(res[0].savedAmount).toBe(950_000_00);
    expect(res[0].remainingAmount).toBe(550_000_00);
    expect(res[0].progressPct).toBe(63);
  });

  it('emite alerta operativa cuando las cuotas del próximo mes dejan margen ajustado', () => {
    const horizon: HorizonMonthBar[] = [
      {
        monthKey: '2026-12',
        labelShort: 'dic',
        labelLong: 'Diciembre 2026',
        totalAmount: 265_000_00,
        pendingAmount: 265_000_00,
        paidAmount: 0,
        plansCount: 3,
        tier: 'confirmed',
        isCritical: true,
      },
    ];

    const alert = evaluateTightMonthAlert(horizon, 800_000_00, 487_000_00);
    expect(alert).not.toBeNull();
    expect(alert?.estimatedMargin).toBe(48_000_00);
    expect(alert?.installmentsAmount).toBe(265_000_00);
  });
});
