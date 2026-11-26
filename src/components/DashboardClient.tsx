'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Home,
  List,
  LogOut,
  Plus,
  Search,
  Settings2,
  Target,
  Trash2,
  WifiOff,
} from 'lucide-react';
import {
  attachAccountBalances,
  calculateTotalLiquidity,
} from '@/lib/domain/accounts';
import { summarizeInstallmentPlan } from '@/lib/domain/installments';
import { formatARS, formatCompactARS } from '@/lib/domain/money';
import {
  computeInstallmentHorizon,
  computeMonthlySummary,
  getMonthKey,
  getMonthLabelLong,
  shiftMonthKey,
} from '@/lib/domain/reports';
import {
  filterTransactions,
  getTodayIsoDate,
  groupTransactionsByDay,
} from '@/lib/domain/transactions';
import type { FinzAppState, InstallmentPlan, TransactionType } from '@/lib/domain/types';
import { AccountsCategoriesSheet } from './AccountsCategoriesSheet';
import { CategoryIcon } from './CategoryIcon';
import { EntrySheet } from './EntrySheet';
import { GoalsSection } from './GoalsSection';
import { InstallmentDetailView } from './InstallmentDetailView';
import { ReportsSection } from './ReportsSection';
import { ThemeToggle } from './ThemeManager';

type ActiveTab = 'home' | 'movements' | 'reports' | 'goals';

const OFFLINE_CACHE_KEY = 'finzapp-offline-state-v1';

export function DashboardClient({
  userEmail,
  initialState,
}: {
  userEmail: string;
  initialState: FinzAppState;
}) {
  const router = useRouter();
  const todayIso = useMemo(() => getTodayIsoDate(), []);
  const [state, setState] = useState<FinzAppState>(initialState);
  const [selectedMonth, setSelectedMonth] = useState<string>(() =>
    getMonthKey(todayIso),
  );
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
  const [isOffline, setIsOffline] = useState(false);

  const [entrySheetOpen, setEntrySheetOpen] = useState(false);
  const [entryInitialTab, setEntryInitialTab] = useState<
    TransactionType | 'installment'
  >('expense');
  const [accountsSheetOpen, setAccountsSheetOpen] = useState(false);

  // Filtros de Movimientos
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<
    TransactionType | 'all' | 'installment'
  >('all');
  const [accountFilter, setAccountFilter] = useState<string>('');
  const [tagFilter, setTagFilter] = useState<string>('');

  useEffect(() => {
    try {
      localStorage.setItem(OFFLINE_CACHE_KEY, JSON.stringify(state));
    } catch {
      // Ignorar si almacenamiento está lleno
    }
  }, [state]);

  useEffect(() => {
    const updateNet = () => {
      const offline = typeof navigator !== 'undefined' && !navigator.onLine;
      setIsOffline(offline);
      if (offline) {
        try {
          const cached = localStorage.getItem(OFFLINE_CACHE_KEY);
          if (cached) {
            setState(JSON.parse(cached) as FinzAppState);
          }
        } catch {
          // Ignorar
        }
      }
    };
    updateNet();
    window.addEventListener('online', updateNet);
    window.addEventListener('offline', updateNet);
    return () => {
      window.removeEventListener('online', updateNet);
      window.removeEventListener('offline', updateNet);
    };
  }, []);

  const refreshState = useCallback(async () => {
    const res = await fetch('/api/state', { cache: 'no-store' });
    if (res.status === 401 || res.status === 403) {
      router.push('/login');
      return;
    }
    if (res.ok) {
      const data = (await res.json()) as { state: FinzAppState };
      setState(data.state);
    }
  }, [router]);

  async function handleLogout() {
    await fetch('/api/auth/session', { method: 'DELETE' });
    router.push('/login');
    router.refresh();
  }

  async function handleDeleteTransaction(id: string) {
    const res = await fetch(`/api/transactions/${id}`, { method: 'DELETE' });
    if (res.ok) {
      await refreshState();
    }
  }

  const accountsWithBalances = useMemo(
    () =>
      attachAccountBalances(
        state.accounts,
        state.transactions,
        state.goalContributions,
      ),
    [state.accounts, state.transactions, state.goalContributions],
  );
  const activeAccounts = useMemo(
    () => accountsWithBalances.filter((a) => !a.archived),
    [accountsWithBalances],
  );
  const totalLiquidity = useMemo(
    () => calculateTotalLiquidity(accountsWithBalances),
    [accountsWithBalances],
  );

  const summary = useMemo(
    () => computeMonthlySummary(state, selectedMonth),
    [state, selectedMonth],
  );
  const horizon = useMemo(
    () => computeInstallmentHorizon(state, selectedMonth, 6),
    [state, selectedMonth],
  );
  const maxHorizonAmount = useMemo(
    () => Math.max(1, ...horizon.map((h) => h.totalAmount)),
    [horizon],
  );

  const categoryMap = useMemo(
    () => new Map(state.categories.map((c) => [c.id, c])),
    [state.categories],
  );
  const accountMap = useMemo(
    () => new Map(state.accounts.map((a) => [a.id, a])),
    [state.accounts],
  );
  const tagMap = useMemo(
    () => new Map(state.tags.map((t) => [t.id, t])),
    [state.tags],
  );

  const installmentTxIds = useMemo(
    () =>
      new Set(
        state.installments
          .map((i) => i.paidTransactionId)
          .filter((id): id is string => Boolean(id)),
      ),
    [state.installments],
  );

  const recentTransactions = useMemo(
    () =>
      [...state.transactions]
        .sort((a, b) =>
          a.date !== b.date
            ? b.date.localeCompare(a.date)
            : b.createdAt.localeCompare(a.createdAt),
        )
        .slice(0, 4),
    [state.transactions],
  );

  const filteredMovements = useMemo(
    () =>
      filterTransactions(
        state.transactions,
        state.categories,
        state.tags,
        state.accounts,
        {
          type: typeFilter,
          accountId: accountFilter || undefined,
          tagId: tagFilter || undefined,
          query: searchQuery,
          installmentTransactionIds: installmentTxIds,
        },
      ),
    [
      state.transactions,
      state.categories,
      state.tags,
      state.accounts,
      typeFilter,
      accountFilter,
      tagFilter,
      searchQuery,
      installmentTxIds,
    ],
  );

  const dayGroups = useMemo(
    () => groupTransactionsByDay(filteredMovements, todayIso),
    [filteredMovements, todayIso],
  );

  const selectedPlan: InstallmentPlan | null = useMemo(
    () => state.installmentPlans.find((p) => p.id === selectedPlanId) ?? null,
    [state.installmentPlans, selectedPlanId],
  );

  function openEntry(tab: TransactionType | 'installment') {
    setEntryInitialTab(tab);
    setEntrySheetOpen(true);
  }

  return (
    <div className="min-h-screen bg-bg text-ink flex flex-col items-center">
      <div className="w-full max-w-[460px] min-h-screen bg-bg flex flex-col relative pb-24">
        {isOffline && (
          <div
            role="status"
            className="bg-gold text-[#10241A] px-4 py-2 text-xs font-bold flex items-center justify-center gap-2"
          >
            <WifiOff className="w-4 h-4" />
            <span>Modo sin conexión: estás viendo los últimos datos guardados.</span>
          </div>
        )}

        {selectedPlan ? (
          <InstallmentDetailView
            plan={selectedPlan}
            state={state}
            onBack={() => setSelectedPlanId(null)}
            onRefresh={refreshState}
          />
        ) : activeTab === 'home' ? (
          <div className="flex flex-col">
            <header className="hero-surface bg-hero-bg text-hero-ink px-4 pt-4 pb-3 flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 font-display font-extrabold text-[17px] tracking-tight">
                <span className="w-7 h-7 rounded-lg bg-gold text-[#10241A] inline-flex items-center justify-center font-extrabold text-sm">
                  F
                </span>
                <span>FinzApp</span>
              </div>

              <div className="flex items-center gap-1.5">
                <ThemeToggle variant="hero" />
                <button
                  type="button"
                  onClick={() => setAccountsSheetOpen(true)}
                  aria-label="Administrar cuentas y categorías"
                  className="min-w-[44px] min-h-[44px] rounded-full border border-gold/45 bg-white/10 text-hero-ink inline-flex items-center justify-center"
                >
                  <Settings2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  aria-label={`Cerrar sesión de ${userEmail}`}
                  className="min-w-[44px] min-h-[44px] rounded-full border border-gold/45 bg-white/10 text-hero-ink inline-flex items-center justify-center"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </header>

            <section className="hero-surface bg-hero-bg text-hero-ink px-4 pb-5 border-b-4 border-gold relative">
              <div className="flex items-center justify-between gap-2">
                <h1 className="font-display font-bold text-lg text-gold">
                  Te quedan este mes
                </h1>
                <div className="inline-flex items-center gap-1 bg-white/10 border border-gold/40 rounded-full px-1">
                  <button
                    type="button"
                    aria-label="Mes anterior"
                    onClick={() => setSelectedMonth((m) => shiftMonthKey(m, -1))}
                    className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center text-hero-ink"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="tabular text-xs font-bold px-1">
                    {getMonthLabelLong(selectedMonth)}
                  </span>
                  <button
                    type="button"
                    aria-label="Mes siguiente"
                    onClick={() => setSelectedMonth((m) => shiftMonthKey(m, 1))}
                    className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center text-hero-ink"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <p className="tabular hero-amount-shadow mt-1 font-display font-extrabold text-[48px] leading-none tracking-tight text-hero-ink">
                {formatARS(summary.remainingThisMonth)}
              </p>
              <p className="mt-1.5 text-[13px] text-hero-muted">
                Contando los gastos y cuotas de {getMonthLabelLong(selectedMonth).toLowerCase()}
              </p>

              <div className="mt-3.5 pt-3 border-t border-gold/35 grid grid-cols-3 gap-2">
                <div>
                  <span className="block text-[11.5px] text-hero-muted">Entró</span>
                  <strong className="tabular block text-sm font-bold text-hero-ink mt-0.5">
                    {formatARS(summary.incomeTotal)}
                  </strong>
                </div>
                <div>
                  <span className="block text-[11.5px] text-hero-muted">Gastaste</span>
                  <strong className="tabular block text-sm font-bold text-hero-ink mt-0.5">
                    {formatARS(summary.expensesNonInstallment)}
                  </strong>
                </div>
                <div>
                  <span className="block text-[11.5px] text-hero-muted">Cuotas</span>
                  <strong className="tabular block text-sm font-bold text-hero-ink mt-0.5">
                    {formatARS(summary.installmentsTotal)}
                  </strong>
                </div>
              </div>
              <div className="h-[2px] bg-gold absolute left-4 right-4 -bottom-[9px]" />
            </section>

            <div className="px-4 pt-5 flex flex-col gap-4">
              {/* Cinta de cuotas comprometidas */}
              <section className="bg-surface border border-border rounded-[14px] p-3.5 shadow-[var(--shadow-card)]">
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="font-display font-extrabold text-base text-ink">
                    Cuotas que vienen
                  </h2>
                  <span className="tabular text-xs font-semibold text-ink-muted">
                    Próximos 6 meses
                  </span>
                </div>

                <div
                  className="mt-2.5 grid grid-cols-6 gap-1.5 items-end"
                  aria-label="Horizonte de cuotas próximos 6 meses"
                >
                  {horizon.map((bar) => {
                    const heightPct =
                      bar.totalAmount === 0
                        ? 8
                        : Math.max(16, Math.round((bar.totalAmount / maxHorizonAmount) * 100));
                    return (
                      <div key={bar.monthKey} className="flex flex-col items-center gap-1">
                        <span
                          className={`tabular text-[11px] font-bold whitespace-nowrap ${
                            bar.isCritical ? 'text-crimson-ink' : 'text-ink'
                          }`}
                        >
                          {bar.totalAmount > 0 ? formatCompactARS(bar.totalAmount) : '—'}
                        </span>
                        <div className="w-full h-16 flex items-end">
                          <div
                            className={`w-full rounded-t-[4px] ${
                              bar.totalAmount === 0
                                ? 'bg-surface-subtle border border-border'
                                : bar.isCritical
                                  ? 'bg-crimson border-[1.5px] border-crimson-ink'
                                  : bar.tier === 'confirmed'
                                    ? 'bg-gold border-[1.5px] border-border-strong'
                                    : 'bg-gold-soft border-2 border-dashed border-gold-ink'
                            }`}
                            style={{ height: `${heightPct}%` }}
                          />
                        </div>
                        <span
                          className={`text-[11px] font-bold uppercase ${
                            bar.isCritical ? 'text-crimson-ink' : 'text-ink-muted'
                          }`}
                        >
                          {bar.labelShort}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-2.5 pt-2 border-t border-border flex flex-wrap justify-between gap-2 text-[11.5px] text-ink-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <i className="w-2.5 h-2.5 rounded-[2px] bg-gold border border-border-strong inline-block" />
                    Confirmadas
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <i className="w-2.5 h-2.5 rounded-[2px] bg-gold-soft border border-dashed border-gold-ink inline-block" />
                    Proyectadas
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <i className="w-2.5 h-2.5 rounded-[2px] bg-crimson border border-crimson-ink inline-block" />
                    Crítico
                  </span>
                </div>
              </section>

              {/* Cuentas */}
              <section>
                <div className="flex items-baseline justify-between mb-2">
                  <h2 className="font-display font-extrabold text-base text-ink">Cuentas</h2>
                  <button
                    type="button"
                    onClick={() => setAccountsSheetOpen(true)}
                    className="tabular min-h-[44px] px-2 text-xs font-bold text-ink-muted underline"
                  >
                    Total {formatARS(totalLiquidity)} · Gestionar
                  </button>
                </div>

                {activeAccounts.length === 0 ? (
                  <div className="bg-surface border border-dashed border-border-strong rounded-[14px] p-4 text-center flex flex-col items-center gap-2.5">
                    <p className="text-sm font-semibold text-ink">
                      Todavía no cargaste cuentas
                    </p>
                    <p className="text-xs text-ink-muted">
                      Creá tu cuenta de efectivo, banco o billetera para llevar tu saldo real.
                    </p>
                    <button
                      type="button"
                      onClick={() => setAccountsSheetOpen(true)}
                      className="min-h-[44px] px-4 rounded-xl bg-hero-bg text-hero-ink font-display font-bold text-sm inline-flex items-center gap-1.5"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Crear cuenta</span>
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-2">
                    {activeAccounts.map((acc) => (
                      <button
                        key={acc.id}
                        type="button"
                        onClick={() => {
                          setAccountFilter(acc.id);
                          setActiveTab('movements');
                        }}
                        className="bg-surface border border-border rounded-xl p-2.5 shadow-[var(--shadow-card)] text-left min-w-0 min-h-[68px]"
                      >
                        <div className="flex items-center gap-1 text-[11.5px] font-semibold text-ink-muted truncate">
                          <CategoryIcon name={acc.type} className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{acc.name}</span>
                        </div>
                        <div className="tabular mt-1 text-[13px] font-extrabold text-ink truncate">
                          {formatARS(acc.currentBalance)}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </section>

              {/* Planes de cuotas activos */}
              {state.installmentPlans.length > 0 && (
                <section>
                  <div className="flex items-baseline justify-between mb-2">
                    <h2 className="font-display font-extrabold text-base text-ink">
                      Planes en cuotas
                    </h2>
                    <button
                      type="button"
                      onClick={() => openEntry('installment')}
                      className="min-h-[44px] px-2 text-xs font-bold text-ink-muted underline"
                    >
                      + Nueva compra
                    </button>
                  </div>
                  <div className="bg-surface border border-border rounded-[14px] divide-y divide-border overflow-hidden shadow-[var(--shadow-card)]">
                    {state.installmentPlans.map((plan) => {
                      const planInsts = state.installments.filter(
                        (i) => i.planId === plan.id,
                      );
                      const sum = summarizeInstallmentPlan(plan, planInsts);
                      return (
                        <button
                          key={plan.id}
                          type="button"
                          onClick={() => setSelectedPlanId(plan.id)}
                          className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 min-h-[54px] text-left hover:bg-surface-subtle"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="w-8 h-8 rounded-lg bg-gold-soft border border-gold-ink text-gold-ink inline-flex items-center justify-center shrink-0">
                              <CreditCard className="w-4 h-4" />
                            </span>
                            <div className="min-w-0">
                              <div className="text-sm font-bold text-ink truncate">
                                {plan.description}
                              </div>
                              <div className="tabular text-xs text-ink-muted">
                                {sum.paidCount} de {plan.installmentsCount} pagadas · Falta{' '}
                                {formatARS(sum.remainingAmount)}
                              </div>
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-ink-muted shrink-0" />
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Últimos movimientos */}
              <section>
                <div className="flex items-baseline justify-between mb-2">
                  <h2 className="font-display font-extrabold text-base text-ink">
                    Últimos movimientos
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('movements')}
                    className="min-h-[44px] px-2 text-xs font-bold text-ink-muted underline"
                  >
                    Ver todos
                  </button>
                </div>

                {recentTransactions.length === 0 ? (
                  <div className="bg-surface border border-border rounded-[14px] p-4 text-center text-xs text-ink-muted">
                    Todavía no registraste movimientos. Tocá el botón rojo + para cargar el primero.
                  </div>
                ) : (
                  <div className="bg-surface border border-border rounded-[14px] divide-y divide-border overflow-hidden shadow-[var(--shadow-card)]">
                    {recentTransactions.map((tx) => {
                      const cat = tx.categoryId ? categoryMap.get(tx.categoryId) : null;
                      const acc = accountMap.get(tx.accountId);
                      const dst = tx.transferAccountId
                        ? accountMap.get(tx.transferAccountId)
                        : null;
                      return (
                        <div
                          key={tx.id}
                          className="px-3.5 py-2.5 flex items-center justify-between gap-2 min-h-[52px]"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="w-8 h-8 rounded-lg bg-surface-subtle border border-border inline-flex items-center justify-center shrink-0">
                              <CategoryIcon
                                name={tx.type === 'transfer' ? 'transfer' : cat?.icon ?? 'tag'}
                                className="w-4 h-4"
                              />
                            </span>
                            <div className="min-w-0">
                              <div className="text-sm font-semibold text-ink truncate">
                                {tx.type === 'transfer'
                                  ? `${acc?.name ?? 'Origen'} → ${dst?.name ?? 'Destino'}`
                                  : tx.note || cat?.name || 'Movimiento'}
                              </div>
                              <div className="tabular text-xs text-ink-muted truncate">
                                {tx.date} · {acc?.name ?? 'Cuenta'}
                              </div>
                            </div>
                          </div>
                          <div
                            className={`tabular text-sm font-bold whitespace-nowrap ${
                              tx.type === 'income' ? 'text-positive' : 'text-ink'
                            }`}
                          >
                            {tx.type === 'income'
                              ? formatARS(tx.amount, { signed: true })
                              : tx.type === 'expense'
                                ? formatARS(-tx.amount)
                                : formatARS(tx.amount)}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            </div>
          </div>
        ) : activeTab === 'movements' ? (
          <div className="flex flex-col gap-3 pb-6">
            <header className="px-4 pt-3 flex items-center justify-between gap-2">
              <h2 className="font-display font-extrabold text-2xl tracking-tight text-ink">
                Movimientos
              </h2>
              <span className="tabular text-xs font-semibold text-ink-muted">
                {filteredMovements.length} items
              </span>
            </header>

            <div className="px-4">
              <label className="bg-surface border border-border rounded-xl px-3 min-h-[44px] flex items-center gap-2 focus-within:outline focus-within:outline-2 focus-within:outline-[var(--gold-graphic)]">
                <Search className="w-4 h-4 text-ink-muted shrink-0" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar por nota, categoría o etiqueta"
                  aria-label="Buscar movimientos"
                  className="w-full bg-transparent text-sm text-ink placeholder:text-ink-muted outline-none"
                />
              </label>
            </div>

            <div className="px-4 flex gap-1.5 overflow-x-auto pb-1">
              {(
                [
                  { id: 'all', label: 'Todo' },
                  { id: 'expense', label: 'Gastos' },
                  { id: 'income', label: 'Ingresos' },
                  { id: 'transfer', label: 'Transf.' },
                  { id: 'installment', label: 'Cuotas' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setTypeFilter(f.id)}
                  className={`min-h-[44px] px-3.5 rounded-full border text-xs font-semibold whitespace-nowrap ${
                    typeFilter === f.id
                      ? 'bg-gold text-[#10241A] border-border-strong font-bold'
                      : 'bg-surface text-ink border-border'
                  }`}
                >
                  {f.label}
                </button>
              ))}
              {activeAccounts.map((acc) => (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() =>
                    setAccountFilter((prev) => (prev === acc.id ? '' : acc.id))
                  }
                  className={`min-h-[44px] px-3.5 rounded-full border text-xs font-semibold whitespace-nowrap ${
                    accountFilter === acc.id
                      ? 'bg-hero-bg text-hero-ink border-hero-bg font-bold'
                      : 'bg-surface text-ink border-border'
                  }`}
                >
                  {acc.name}
                </button>
              ))}
              {state.tags.map((tg) => (
                <button
                  key={tg.id}
                  type="button"
                  onClick={() => setTagFilter((prev) => (prev === tg.id ? '' : tg.id))}
                  className={`min-h-[44px] px-3.5 rounded-full border text-xs font-semibold whitespace-nowrap ${
                    tagFilter === tg.id
                      ? 'bg-gold text-[#10241A] border-border-strong font-bold'
                      : 'bg-surface text-ink border-border'
                  }`}
                >
                  #{tg.name}
                </button>
              ))}
            </div>

            {dayGroups.length === 0 ? (
              <div className="px-4 mt-2">
                <div className="bg-surface border border-dashed border-border-strong rounded-[14px] p-5 text-center flex flex-col items-center gap-2">
                  <Search className="w-5 h-5 text-ink-muted" />
                  <strong className="text-sm font-bold text-ink">
                    Sin movimientos para estos filtros
                  </strong>
                  <span className="text-xs text-ink-muted">
                    Probá limpiar la búsqueda o cargar un nuevo movimiento.
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setTypeFilter('all');
                      setAccountFilter('');
                      setTagFilter('');
                    }}
                    className="min-h-[44px] px-4 rounded-xl border border-border-strong bg-surface text-xs font-bold text-ink"
                  >
                    Limpiar filtros
                  </button>
                </div>
              </div>
            ) : (
              <div className="px-4 flex flex-col gap-3">
                {dayGroups.map((group) => (
                  <div key={group.date}>
                    <div className="flex justify-between items-baseline text-xs font-bold text-ink-muted mb-1.5">
                      <span>{group.label}</span>
                      <span className="tabular">{formatARS(group.dayNetCents)}</span>
                    </div>
                    <div className="bg-surface border border-border rounded-[14px] divide-y divide-border overflow-hidden shadow-[var(--shadow-card)]">
                      {group.items.map((tx) => {
                        const cat = tx.categoryId ? categoryMap.get(tx.categoryId) : null;
                        const acc = accountMap.get(tx.accountId);
                        const dst = tx.transferAccountId
                          ? accountMap.get(tx.transferAccountId)
                          : null;
                        const tagNames = tx.tagIds
                          .map((tid) => tagMap.get(tid)?.name)
                          .filter(Boolean)
                          .map((n) => `#${n}`)
                          .join(' ');
                        return (
                          <div
                            key={tx.id}
                            className="px-3.5 py-2.5 flex items-center justify-between gap-2 min-h-[54px]"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className="w-8 h-8 rounded-lg bg-surface-subtle border border-border inline-flex items-center justify-center shrink-0">
                                <CategoryIcon
                                  name={
                                    tx.type === 'transfer' ? 'transfer' : cat?.icon ?? 'tag'
                                  }
                                  className="w-4 h-4"
                                />
                              </span>
                              <div className="min-w-0">
                                <div className="text-sm font-semibold text-ink truncate">
                                  {tx.type === 'transfer'
                                    ? `${acc?.name ?? 'Origen'} → ${dst?.name ?? 'Destino'}`
                                    : tx.note || cat?.name || 'Movimiento'}
                                </div>
                                <div className="text-xs text-ink-muted truncate">
                                  {acc?.name ?? 'Cuenta'}
                                  {cat ? ` · ${cat.name}` : ''}
                                  {tagNames ? ` · ${tagNames}` : ''}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <span
                                className={`tabular text-sm font-bold ${
                                  tx.type === 'income' ? 'text-positive' : 'text-ink'
                                }`}
                              >
                                {tx.type === 'income'
                                  ? formatARS(tx.amount, { signed: true })
                                  : tx.type === 'expense'
                                    ? formatARS(-tx.amount)
                                    : formatARS(tx.amount)}
                              </span>
                              <button
                                type="button"
                                onClick={() => void handleDeleteTransaction(tx.id)}
                                aria-label="Eliminar movimiento"
                                className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-ink-muted hover:text-crimson-ink"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : activeTab === 'reports' ? (
          <ReportsSection state={state} selectedMonth={selectedMonth} />
        ) : (
          <GoalsSection
            state={state}
            selectedMonth={selectedMonth}
            onRefresh={refreshState}
          />
        )}

        {/* Barra inferior fija (5 destinos) */}
        <nav
          aria-label="Navegación principal"
          className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[460px] h-[78px] pb-3 px-2 bg-surface border-t border-border grid grid-cols-5 items-center z-40"
        >
          {(
            [
              { id: 'home', label: 'Inicio', icon: Home },
              { id: 'movements', label: 'Movimientos', icon: List },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id && !selectedPlan;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSelectedPlanId(null);
                  setActiveTab(item.id);
                }}
                className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[11px] ${
                  active ? 'font-bold text-ink' : 'font-semibold text-ink-muted'
                }`}
              >
                <Icon className="w-5 h-5" strokeWidth={1.9} />
                <span>{item.label}</span>
                {active && <span className="w-4 h-0.5 rounded-full bg-gold mt-0.5" />}
              </button>
            );
          })}

          <div className="flex justify-center items-center">
            <button
              type="button"
              onClick={() => openEntry('expense')}
              aria-label="Cargar movimiento"
              className="w-[52px] h-[52px] rounded-full bg-crimson-btn text-white border-[3px] border-gold inline-flex items-center justify-center -mt-4 shadow-md"
            >
              <Plus className="w-6 h-6" strokeWidth={2.4} />
            </button>
          </div>

          {(
            [
              { id: 'reports', label: 'Reportes', icon: BarChart3 },
              { id: 'goals', label: 'Metas', icon: Target },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id && !selectedPlan;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSelectedPlanId(null);
                  setActiveTab(item.id);
                }}
                className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[11px] ${
                  active ? 'font-bold text-ink' : 'font-semibold text-ink-muted'
                }`}
              >
                <Icon className="w-5 h-5" strokeWidth={1.9} />
                <span>{item.label}</span>
                {active && <span className="w-4 h-0.5 rounded-full bg-gold mt-0.5" />}
              </button>
            );
          })}
        </nav>

        <EntrySheet
          open={entrySheetOpen}
          initialTab={entryInitialTab}
          accounts={state.accounts}
          categories={state.categories}
          tags={state.tags}
          onClose={() => setEntrySheetOpen(false)}
          onRefresh={refreshState}
          onOpenAccounts={() => setAccountsSheetOpen(true)}
        />

        <AccountsCategoriesSheet
          open={accountsSheetOpen}
          state={state}
          onClose={() => setAccountsSheetOpen(false)}
          onRefresh={refreshState}
        />
      </div>
    </div>
  );
}
