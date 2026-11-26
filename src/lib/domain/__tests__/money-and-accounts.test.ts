import { describe, expect, it } from 'vitest';
import {
  attachAccountBalances,
  calculateAccountBalance,
  calculateTotalLiquidity,
} from '../accounts';
import { formatARS, formatCompactARS, parsePesosToCents } from '../money';
import type { Account, GoalContribution, Transaction } from '../types';

describe('Money & ARS formatting', () => {
  it('convierte formatos argentinos a centavos enteros exactos', () => {
    expect(parsePesosToCents('412.300')).toBe(41230000);
    expect(parsePesosToCents('$ 1.250.000,50')).toBe(125000050);
    expect(parsePesosToCents('38900.25')).toBe(3890025);
    expect(parsePesosToCents('0')).toBe(0);
    expect(parsePesosToCents(24500)).toBe(2450000);
  });

  it('formatea en es-AR sin decimales cuando es entero y con decimales cuando hay centavos', () => {
    expect(formatARS(41230000)).toBe('$ 412.300');
    expect(formatARS(-3890000)).toBe('− $ 38.900');
    expect(formatARS(125000000, { signed: true })).toBe('+ $ 1.250.000');
    expect(formatARS(2450075)).toBe('$ 24.500,75');
    expect(formatCompactARS(18650000)).toBe('187k');
    expect(formatCompactARS(150000000)).toBe('1,5M');
  });
});

describe('Accounts calculated balance', () => {
  const accounts: Account[] = [
    {
      id: 'acc-cash',
      userId: 'u1',
      name: 'Efectivo',
      type: 'cash',
      initialBalance: 50_000_00,
      archived: false,
      createdAt: '2026-11-01T00:00:00Z',
    },
    {
      id: 'acc-bank',
      userId: 'u1',
      name: 'Banco',
      type: 'bank',
      initialBalance: 100_000_00,
      archived: false,
      createdAt: '2026-11-01T00:00:00Z',
    },
    {
      id: 'acc-wallet',
      userId: 'u1',
      name: 'Billetera',
      type: 'wallet',
      initialBalance: 0,
      archived: false,
      createdAt: '2026-11-01T00:00:00Z',
    },
    {
      id: 'acc-old',
      userId: 'u1',
      name: 'Cuenta cerrada',
      type: 'bank',
      initialBalance: 999_000_00,
      archived: true,
      createdAt: '2026-10-01T00:00:00Z',
    },
  ];

  const txs: Transaction[] = [
    {
      id: 'tx-1',
      userId: 'u1',
      accountId: 'acc-bank',
      categoryId: 'cat-salary',
      type: 'income',
      amount: 1_250_000_00,
      date: '2026-11-04',
      note: 'Sueldo',
      transferAccountId: null,
      tagIds: [],
      createdAt: '2026-11-04T10:00:00Z',
    },
    {
      id: 'tx-2',
      userId: 'u1',
      accountId: 'acc-bank',
      categoryId: null,
      type: 'transfer',
      amount: 60_000_00,
      date: '2026-11-10',
      note: 'Fondeo billetera',
      transferAccountId: 'acc-wallet',
      tagIds: [],
      createdAt: '2026-11-10T10:00:00Z',
    },
    {
      id: 'tx-3',
      userId: 'u1',
      accountId: 'acc-wallet',
      categoryId: 'cat-food',
      type: 'expense',
      amount: 38_900_00,
      date: '2026-11-20',
      note: 'Supermercado',
      transferAccountId: null,
      tagIds: [],
      createdAt: '2026-11-20T10:00:00Z',
    },
  ];

  const contribs: GoalContribution[] = [
    {
      id: 'gc-1',
      goalId: 'g1',
      userId: 'u1',
      accountId: 'acc-bank',
      amount: 100_000_00,
      date: '2026-11-05',
      note: 'Reserva',
      createdAt: '2026-11-05T10:00:00Z',
    },
  ];

  it('calcula saldo exacto considerando saldo inicial, ingresos, gastos, transferencias y aportes', () => {
    expect(calculateAccountBalance(accounts[0], txs, contribs)).toBe(50_000_00);
    expect(calculateAccountBalance(accounts[1], txs, contribs)).toBe(
      100_000_00 + 1_250_000_00 - 60_000_00 - 100_000_00,
    );
    expect(calculateAccountBalance(accounts[2], txs, contribs)).toBe(
      60_000_00 - 38_900_00,
    );
  });

  it('excluye cuentas archivadas de la liquidez total activa', () => {
    const enriched = attachAccountBalances(accounts, txs, contribs);
    expect(calculateTotalLiquidity(enriched)).toBe(
      50_000_00 + 1_190_000_00 + 21_100_00,
    );
  });
});
