import { describe, expect, it } from 'vitest';
import {
  filterTransactions,
  groupTransactionsByDay,
  transactionInputSchema,
} from '../transactions';
import type { Account, Category, Tag, Transaction } from '../types';

describe('Transactions validation, filtering & grouping', () => {
  const accounts: Account[] = [
    {
      id: 'acc-bank',
      userId: 'u1',
      name: 'Banco',
      type: 'bank',
      initialBalance: 0,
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
  ];

  const categories: Category[] = [
    {
      id: 'cat-super',
      userId: 'u1',
      name: 'Supermercado',
      kind: 'expense',
      color: '#0E4D34',
      icon: 'cart',
      isDefault: true,
      createdAt: '2026-11-01T00:00:00Z',
    },
  ];

  const tags: Tag[] = [
    {
      id: 'tag-casa',
      userId: 'u1',
      name: 'casa',
      color: '#E9B62A',
      createdAt: '2026-11-01T00:00:00Z',
    },
  ];

  const txs: Transaction[] = [
    {
      id: 'tx-1',
      userId: 'u1',
      accountId: 'acc-wallet',
      categoryId: 'cat-super',
      type: 'expense',
      amount: 38_900_00,
      date: '2026-11-26',
      note: 'Verdulería y almacén',
      transferAccountId: null,
      tagIds: ['tag-casa'],
      createdAt: '2026-11-26T12:00:00Z',
    },
    {
      id: 'tx-2',
      userId: 'u1',
      accountId: 'acc-bank',
      categoryId: null,
      type: 'transfer',
      amount: 60_000_00,
      date: '2026-11-24',
      note: 'Recarga semanal',
      transferAccountId: 'acc-wallet',
      tagIds: [],
      createdAt: '2026-11-24T10:00:00Z',
    },
  ];

  it('valida transferencias prohibiendo origen igual a destino', () => {
    const invalid = transactionInputSchema.safeParse({
      accountId: 'acc-bank',
      type: 'transfer',
      amount: 10000,
      date: '2026-11-26',
      transferAccountId: 'acc-bank',
    });
    expect(invalid.success).toBe(false);

    const valid = transactionInputSchema.safeParse({
      accountId: 'acc-bank',
      type: 'transfer',
      amount: 10000,
      date: '2026-11-24',
      transferAccountId: 'acc-wallet',
    });
    expect(valid.success).toBe(true);
  });

  it('filtra por búsqueda sin tildes, etiquetas y cuenta', () => {
    const byText = filterTransactions(txs, categories, tags, accounts, {
      query: 'verduleria',
    });
    expect(byText).toHaveLength(1);
    expect(byText[0].id).toBe('tx-1');

    const byWallet = filterTransactions(txs, categories, tags, accounts, {
      accountId: 'acc-wallet',
    });
    expect(byWallet).toHaveLength(2); // incluye transferencia entrante a Billetera

    const byTag = filterTransactions(txs, categories, tags, accounts, {
      tagId: 'tag-casa',
    });
    expect(byTag).toHaveLength(1);
  });

  it('agrupa por día en orden descendente dejando las transferencias neutras en el neto diario', () => {
    const groups = groupTransactionsByDay(txs, '2026-11-26');
    expect(groups).toHaveLength(2);
    expect(groups[0].label).toContain('Hoy');
    expect(groups[0].dayNetCents).toBe(-38_900_00);
    expect(groups[1].dayNetCents).toBe(0);
  });
});
