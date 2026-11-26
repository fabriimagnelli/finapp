import { z } from 'zod';
import type { Account, GoalContribution, Transaction } from './types';

export const accountSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Ingresá un nombre para la cuenta.')
    .max(80, 'El nombre no puede superar los 80 caracteres.'),
  type: z.enum(['cash', 'bank', 'wallet']),
  initialBalance: z.number().int('El saldo inicial debe expresarse en centavos enteros.'),
  archived: z.boolean().optional().default(false),
});

export const accountUpdateSchema = accountSchema.partial();

export const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Ingresá un nombre para la categoría.')
    .max(60, 'El nombre es demasiado largo.'),
  kind: z.enum(['expense', 'income']),
  color: z
    .string()
    .trim()
    .regex(/^#[0-9A-Fa-f]{6}$/, 'Color hexadecimal inválido.')
    .default('#0E4D34'),
  icon: z.string().trim().min(1).max(32).default('tag'),
});

export const tagSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Ingresá un nombre para la etiqueta.')
    .max(40, 'La etiqueta es demasiado larga.')
    .transform((v) => v.toLowerCase().replace(/^#/, '')),
  color: z
    .string()
    .trim()
    .regex(/^#[0-9A-Fa-f]{6}$/, 'Color hexadecimal inválido.')
    .default('#E9B62A'),
});

export const ACCOUNT_TYPE_LABELS: Record<Account['type'], string> = {
  cash: 'Efectivo',
  bank: 'Banco',
  wallet: 'Billetera',
};

/**
 * Calcula el saldo actual (en centavos) de una cuenta a partir de su saldo inicial,
 * movimientos (ingresos, gastos, transferencias salientes/entrantes) y aportes a metas
 * descontados desde la cuenta.
 */
export function calculateAccountBalance(
  account: Account,
  transactions: Transaction[],
  goalContributions: GoalContribution[] = [],
): number {
  let balance = account.initialBalance;

  for (const tx of transactions) {
    if (tx.type === 'income' && tx.accountId === account.id) {
      balance += tx.amount;
    } else if (tx.type === 'expense' && tx.accountId === account.id) {
      balance -= tx.amount;
    } else if (tx.type === 'transfer') {
      if (tx.accountId === account.id) {
        balance -= tx.amount;
      }
      if (tx.transferAccountId === account.id) {
        balance += tx.amount;
      }
    }
  }

  for (const contrib of goalContributions) {
    if (contrib.accountId === account.id) {
      balance -= contrib.amount;
    }
  }

  return balance;
}

export interface AccountWithBalance extends Account {
  currentBalance: number;
}

export function attachAccountBalances(
  accounts: Account[],
  transactions: Transaction[],
  goalContributions: GoalContribution[] = [],
): AccountWithBalance[] {
  return accounts.map((acc) => ({
    ...acc,
    currentBalance: calculateAccountBalance(acc, transactions, goalContributions),
  }));
}

export function calculateTotalLiquidity(accountsWithBalances: AccountWithBalance[]): number {
  return accountsWithBalances
    .filter((a) => !a.archived)
    .reduce((sum, a) => sum + a.currentBalance, 0);
}
