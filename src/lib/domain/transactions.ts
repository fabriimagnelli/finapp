import { z } from 'zod';
import type { Account, Category, Tag, Transaction, TransactionType } from './types';

export const transactionInputSchema = z
  .object({
    accountId: z.string().min(1, 'Elegí una cuenta.'),
    categoryId: z.string().nullable().optional().default(null),
    type: z.enum(['income', 'expense', 'transfer']),
    amount: z.number().int('El monto debe estar en centavos.').positive('El monto debe ser mayor a cero.'),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Fecha inválida (AAAA-MM-DD).'),
    note: z.string().trim().max(240, 'La nota no puede superar los 240 caracteres.').default(''),
    transferAccountId: z.string().nullable().optional().default(null),
    tagIds: z.array(z.string()).optional().default([]),
  })
  .superRefine((val, ctx) => {
    if (val.type === 'transfer') {
      if (!val.transferAccountId) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['transferAccountId'],
          message: 'Elegí la cuenta de destino para transferir.',
        });
      } else if (val.transferAccountId === val.accountId) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['transferAccountId'],
          message: 'La cuenta de destino debe ser distinta a la de origen.',
        });
      }
    } else if (val.transferAccountId !== null) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['transferAccountId'],
        message: 'Solo las transferencias llevan cuenta de destino.',
      });
    }
  });

export type TransactionInput = z.infer<typeof transactionInputSchema>;

export interface TransactionFilters {
  month?: string; // YYYY-MM
  type?: TransactionType | 'all' | 'installment';
  accountId?: string;
  categoryId?: string;
  tagId?: string;
  query?: string;
  installmentTransactionIds?: Set<string>;
}

function normalizeSearch(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function filterTransactions(
  transactions: Transaction[],
  categories: Category[],
  tags: Tag[],
  accounts: Account[],
  filters: TransactionFilters,
): Transaction[] {
  const categoryMap = new Map(categories.map((c) => [c.id, c]));
  const tagMap = new Map(tags.map((t) => [t.id, t]));
  const accountMap = new Map(accounts.map((a) => [a.id, a]));
  const q = filters.query ? normalizeSearch(filters.query) : '';

  return transactions.filter((tx) => {
    if (filters.month && !tx.date.startsWith(filters.month)) {
      return false;
    }

    if (filters.type && filters.type !== 'all') {
      if (filters.type === 'installment') {
        if (!filters.installmentTransactionIds?.has(tx.id)) {
          return false;
        }
      } else if (tx.type !== filters.type) {
        return false;
      }
    }

    if (
      filters.accountId &&
      tx.accountId !== filters.accountId &&
      tx.transferAccountId !== filters.accountId
    ) {
      return false;
    }

    if (filters.categoryId && tx.categoryId !== filters.categoryId) {
      return false;
    }

    if (filters.tagId && !tx.tagIds.includes(filters.tagId)) {
      return false;
    }

    if (q.length > 0) {
      const catName = tx.categoryId ? categoryMap.get(tx.categoryId)?.name ?? '' : '';
      const accName = accountMap.get(tx.accountId)?.name ?? '';
      const dstName = tx.transferAccountId
        ? accountMap.get(tx.transferAccountId)?.name ?? ''
        : '';
      const tagNames = tx.tagIds.map((id) => tagMap.get(id)?.name ?? '').join(' ');

      const haystack = normalizeSearch(
        `${tx.note} ${catName} ${accName} ${dstName} ${tagNames}`,
      );
      if (!haystack.includes(q)) {
        return false;
      }
    }

    return true;
  });
}

export interface DayGroup {
  date: string;
  label: string;
  dayNetCents: number;
  items: Transaction[];
}

const shortDayFormatter = new Intl.DateTimeFormat('es-AR', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
});

export function formatDayLabel(dateIso: string, todayIso: string): string {
  const [y, m, d] = dateIso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  const formatted = shortDayFormatter.format(dt).replace(',', '');
  const capitalized = formatted.charAt(0).toUpperCase() + formatted.slice(1);

  if (dateIso === todayIso) {
    return `Hoy · ${capitalized}`;
  }
  const yesterdayIso = shiftIsoDate(todayIso, -1);
  if (dateIso === yesterdayIso) {
    return `Ayer · ${capitalized}`;
  }
  return capitalized;
}

export function shiftIsoDate(baseIso: string, deltaDays: number): string {
  const [y, m, d] = baseIso.split('-').map(Number);
  const dt = new Date(y, m - 1, d + deltaDays);
  const yyyy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function getTodayIsoDate(now = new Date()): string {
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function getQuickDateShortcuts(todayIso: string) {
  return [
    { key: 'today', label: `Hoy ${Number(todayIso.slice(8, 10))}`, date: todayIso },
    {
      key: 'yesterday',
      label: `Ayer ${Number(shiftIsoDate(todayIso, -1).slice(8, 10))}`,
      date: shiftIsoDate(todayIso, -1),
    },
    {
      key: 'two-days-ago',
      label: `Hace 2 días`,
      date: shiftIsoDate(todayIso, -2),
    },
  ];
}

export function groupTransactionsByDay(
  transactions: Transaction[],
  todayIso: string,
): DayGroup[] {
  const sorted = [...transactions].sort((a, b) => {
    if (a.date !== b.date) return b.date.localeCompare(a.date);
    return b.createdAt.localeCompare(a.createdAt);
  });

  const groups = new Map<string, Transaction[]>();
  for (const tx of sorted) {
    const existing = groups.get(tx.date);
    if (existing) {
      existing.push(tx);
    } else {
      groups.set(tx.date, [tx]);
    }
  }

  return Array.from(groups.entries()).map(([date, items]) => {
    const dayNetCents = items.reduce((acc, tx) => {
      if (tx.type === 'income') return acc + tx.amount;
      if (tx.type === 'expense') return acc - tx.amount;
      return acc;
    }, 0);

    return {
      date,
      label: formatDayLabel(date, todayIso),
      dayNetCents,
      items,
    };
  });
}
