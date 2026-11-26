import { attachAccountBalances } from './accounts';
import type { FinzAppState } from './types';

const MONTHS_SHORT = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
];

const MONTHS_LONG = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

export function getMonthKey(dateIso: string): string {
  return dateIso.slice(0, 7);
}

export function shiftMonthKey(monthKey: string, deltaMonths: number): string {
  const [y, m] = monthKey.split('-').map(Number);
  const total = y * 12 + (m - 1) + deltaMonths;
  const nextY = Math.floor(total / 12);
  const nextM = ((total % 12) + 12) % 12;
  return `${nextY}-${String(nextM + 1).padStart(2, '0')}`;
}

export function getMonthLabelShort(monthKey: string): string {
  const m = Number(monthKey.slice(5, 7)) - 1;
  return MONTHS_SHORT[m] ?? monthKey;
}

export function getMonthLabelLong(monthKey: string): string {
  const y = monthKey.slice(0, 4);
  const m = Number(monthKey.slice(5, 7)) - 1;
  return `${MONTHS_LONG[m] ?? monthKey} ${y}`;
}

export interface MonthlySummary {
  monthKey: string;
  incomeTotal: number;
  expensesNonInstallment: number;
  installmentsTotal: number;
  installmentsPaidTotal: number;
  installmentsPendingTotal: number;
  totalOutflow: number;
  remainingThisMonth: number;
}

export function computeMonthlySummary(
  state: FinzAppState,
  monthKey: string,
  accountId?: string,
): MonthlySummary {
  const planAccountMap = new Map(
    state.installmentPlans.map((p) => [p.id, p.accountId]),
  );
  const paidTxIds = new Set(
    state.installments
      .map((i) => i.paidTransactionId)
      .filter((id): id is string => Boolean(id)),
  );

  let incomeTotal = 0;
  let expensesNonInstallment = 0;

  for (const tx of state.transactions) {
    if (!tx.date.startsWith(monthKey)) continue;
    if (accountId && tx.accountId !== accountId && tx.transferAccountId !== accountId) {
      continue;
    }

    if (tx.type === 'income') {
      incomeTotal += tx.amount;
    } else if (tx.type === 'expense' && !paidTxIds.has(tx.id)) {
      expensesNonInstallment += tx.amount;
    }
  }

  let installmentsPaidTotal = 0;
  let installmentsPendingTotal = 0;

  for (const inst of state.installments) {
    if (!inst.dueDate.startsWith(monthKey)) continue;
    if (accountId && planAccountMap.get(inst.planId) !== accountId) continue;

    if (inst.status === 'paid') {
      installmentsPaidTotal += inst.amount;
    } else {
      installmentsPendingTotal += inst.amount;
    }
  }

  const installmentsTotal = installmentsPaidTotal + installmentsPendingTotal;
  const totalOutflow = expensesNonInstallment + installmentsTotal;

  return {
    monthKey,
    incomeTotal,
    expensesNonInstallment,
    installmentsTotal,
    installmentsPaidTotal,
    installmentsPendingTotal,
    totalOutflow,
    remainingThisMonth: incomeTotal - totalOutflow,
  };
}

export interface HorizonMonthBar {
  monthKey: string;
  labelShort: string;
  labelLong: string;
  totalAmount: number;
  pendingAmount: number;
  paidAmount: number;
  plansCount: number;
  tier: 'confirmed' | 'projected';
  isCritical: boolean;
}

/**
 * Horizonte futuro de cuotas para los próximos `months` meses a partir del mes siguiente a `baseMonthKey`.
 */
export function computeInstallmentHorizon(
  state: FinzAppState,
  baseMonthKey: string,
  months = 6,
  criticalThresholdCents = 250_000_00,
): HorizonMonthBar[] {
  const result: HorizonMonthBar[] = [];

  for (let offset = 1; offset <= months; offset++) {
    const mk = shiftMonthKey(baseMonthKey, offset);
    let pendingAmount = 0;
    let paidAmount = 0;
    const planSet = new Set<string>();

    for (const inst of state.installments) {
      if (!inst.dueDate.startsWith(mk)) continue;
      planSet.add(inst.planId);
      if (inst.status === 'paid') paidAmount += inst.amount;
      else pendingAmount += inst.amount;
    }

    const totalAmount = pendingAmount + paidAmount;
    result.push({
      monthKey: mk,
      labelShort: getMonthLabelShort(mk),
      labelLong: getMonthLabelLong(mk),
      totalAmount,
      pendingAmount,
      paidAmount,
      plansCount: planSet.size,
      tier: offset <= 2 ? 'confirmed' : 'projected',
      isCritical: totalAmount >= criticalThresholdCents,
    });
  }

  return result;
}

export interface CategoryBreakdownItem {
  id: string;
  name: string;
  color: string;
  amount: number;
  percentage: number;
}

export function computeCategoryBreakdown(
  state: FinzAppState,
  monthKey: string,
  accountId?: string,
): { totalOutflow: number; items: CategoryBreakdownItem[] } {
  const summary = computeMonthlySummary(state, monthKey, accountId);
  const paidTxIds = new Set(
    state.installments
      .map((i) => i.paidTransactionId)
      .filter((id): id is string => Boolean(id)),
  );
  const categoryMap = new Map(state.categories.map((c) => [c.id, c]));
  const buckets = new Map<string, { id: string; name: string; color: string; amount: number }>();

  if (summary.installmentsTotal > 0) {
    buckets.set('__installments__', {
      id: '__installments__',
      name: 'Cuotas del mes',
      color: '#9A6E00',
      amount: summary.installmentsTotal,
    });
  }

  for (const tx of state.transactions) {
    if (!tx.date.startsWith(monthKey)) continue;
    if (tx.type !== 'expense' || paidTxIds.has(tx.id)) continue;
    if (accountId && tx.accountId !== accountId) continue;

    const cat = tx.categoryId ? categoryMap.get(tx.categoryId) : undefined;
    const key = cat ? cat.id : '__uncategorized__';
    const existing = buckets.get(key);
    if (existing) {
      existing.amount += tx.amount;
    } else {
      buckets.set(key, {
        id: key,
        name: cat ? cat.name : 'Sin categoría',
        color: cat ? cat.color : '#3C5647',
        amount: tx.amount,
      });
    }
  }

  const totalOutflow = summary.totalOutflow;
  const items = Array.from(buckets.values())
    .sort((a, b) => b.amount - a.amount)
    .map((item) => ({
      ...item,
      percentage: totalOutflow > 0 ? Math.round((item.amount / totalOutflow) * 100) : 0,
    }));

  return { totalOutflow, items };
}

export interface MonthlyFlowPoint {
  monthKey: string;
  labelShort: string;
  income: number;
  outflow: number;
  net: number;
}

export function computeMonthlyFlow(
  state: FinzAppState,
  endMonthKey: string,
  monthsCount = 5,
  accountId?: string,
): MonthlyFlowPoint[] {
  const points: MonthlyFlowPoint[] = [];
  for (let offset = -(monthsCount - 1); offset <= 0; offset++) {
    const mk = shiftMonthKey(endMonthKey, offset);
    const s = computeMonthlySummary(state, mk, accountId);
    points.push({
      monthKey: mk,
      labelShort: getMonthLabelShort(mk).toUpperCase(),
      income: s.incomeTotal,
      outflow: s.totalOutflow,
      net: s.remainingThisMonth,
    });
  }
  return points;
}

export interface BalanceEvolutionPoint {
  monthKey: string;
  labelShort: string;
  balance: number;
}

export function computeBalanceEvolution(
  state: FinzAppState,
  endMonthKey: string,
  monthsCount = 5,
  accountId?: string,
): BalanceEvolutionPoint[] {
  const points: BalanceEvolutionPoint[] = [];
  const filteredAccounts = accountId
    ? state.accounts.filter((a) => a.id === accountId)
    : state.accounts.filter((a) => !a.archived);

  for (let offset = -(monthsCount - 1); offset <= 0; offset++) {
    const mk = shiftMonthKey(endMonthKey, offset);
    const cutoff = `${mk}-31`;
    const txsUpToMonth = state.transactions.filter((tx) => tx.date <= cutoff);
    const contribsUpToMonth = state.goalContributions.filter((c) => c.date <= cutoff);
    const withBalances = attachAccountBalances(
      filteredAccounts,
      txsUpToMonth,
      contribsUpToMonth,
    );
    const balance = withBalances.reduce((sum, a) => sum + a.currentBalance, 0);
    points.push({
      monthKey: mk,
      labelShort: getMonthLabelShort(mk).toUpperCase(),
      balance,
    });
  }

  return points;
}
