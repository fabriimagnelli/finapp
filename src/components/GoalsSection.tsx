'use client';

import { useMemo, useState } from 'react';
import { AlertTriangle, Plus, Trash2 } from 'lucide-react';
import { evaluateTightMonthAlert, summarizeGoals } from '@/lib/domain/goals';
import { formatARS, parsePesosToCents } from '@/lib/domain/money';
import { computeInstallmentHorizon, computeMonthlySummary } from '@/lib/domain/reports';
import { getTodayIsoDate } from '@/lib/domain/transactions';
import type { FinzAppState } from '@/lib/domain/types';

export function GoalsSection({
  state,
  selectedMonth,
  onRefresh,
}: {
  state: FinzAppState;
  selectedMonth: string;
  onRefresh: () => Promise<void>;
}) {
  const [showNewGoal, setShowNewGoal] = useState(false);
  const [goalName, setGoalName] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalDue, setGoalDue] = useState('2027-06-30');

  const [contribGoalId, setContribGoalId] = useState<string | null>(null);
  const [contribAmount, setContribAmount] = useState('');
  const [contribAccountId, setContribAccountId] = useState(
    state.accounts.find((a) => !a.archived)?.id ?? '',
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const goals = useMemo(
    () => summarizeGoals(state.goals, state.goalContributions),
    [state.goals, state.goalContributions],
  );

  const alert = useMemo(() => {
    const horizon = computeInstallmentHorizon(state, selectedMonth, 6);
    const currentSummary = computeMonthlySummary(state, selectedMonth);
    return evaluateTightMonthAlert(
      horizon,
      currentSummary.incomeTotal,
      currentSummary.expensesNonInstallment,
    );
  }, [state, selectedMonth]);

  async function handleCreateGoal(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    let targetCents = 0;
    try {
      targetCents = parsePesosToCents(goalTarget);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Objetivo inválido.');
      return;
    }

    setBusy(true);
    try {
      const res = await fetch('/api/goals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: goalName.trim(),
          targetAmount: targetCents,
          targetDate: goalDue,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setErrorMsg(data.error ?? 'No pudimos crear la meta.');
        return;
      }
      setGoalName('');
      setGoalTarget('');
      setShowNewGoal(false);
      await onRefresh();
    } finally {
      setBusy(false);
    }
  }

  async function handleContribute(e: React.FormEvent) {
    e.preventDefault();
    if (!contribGoalId) return;
    setErrorMsg(null);
    let amountCents = 0;
    try {
      amountCents = parsePesosToCents(contribAmount);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Monto inválido.');
      return;
    }

    setBusy(true);
    try {
      const res = await fetch(`/api/goals/${contribGoalId}/contributions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accountId: contribAccountId || null,
          amount: amountCents,
          date: getTodayIsoDate(),
          note: 'Aporte a meta',
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setErrorMsg(data.error ?? 'No pudimos registrar el aporte.');
        return;
      }
      setContribAmount('');
      setContribGoalId(null);
      await onRefresh();
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteGoal(id: string) {
    await fetch(`/api/goals/${id}`, { method: 'DELETE' });
    await onRefresh();
  }

  const goalNameMap = new Map(state.goals.map((g) => [g.id, g.name]));
  const accNameMap = new Map(state.accounts.map((a) => [a.id, a.name]));

  return (
    <div className="flex flex-col gap-4 pb-6">
      <header className="px-4 pt-3 flex items-center justify-between gap-2">
        <h2 className="font-display font-extrabold text-2xl tracking-tight text-ink">
          Metas
        </h2>
        <button
          type="button"
          onClick={() => setShowNewGoal((v) => !v)}
          className="min-h-[44px] px-3.5 rounded-full border border-border bg-surface text-xs font-bold text-ink inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Nueva meta</span>
        </button>
      </header>

      <div className="px-4 flex flex-col gap-3.5">
        {alert && (
          <div
            role="alert"
            className="bg-crimson-soft border border-crimson rounded-[13px] p-3.5 flex items-start gap-2.5"
          >
            <AlertTriangle className="w-5 h-5 text-crimson-ink shrink-0 mt-0.5" />
            <div>
              <strong className="block text-sm font-bold text-crimson-ink">
                {alert.monthLabel} viene ajustado
              </strong>
              <p className="tabular text-xs text-ink mt-0.5 leading-relaxed">
                Con tus cuotas comprometidas ({formatARS(alert.installmentsAmount)}), el margen
                estimado baja a {formatARS(alert.estimatedMargin)}. Revisá antes de sumar un aporte
                extra.
              </p>
            </div>
          </div>
        )}

        {errorMsg && (
          <p role="alert" className="text-xs font-bold text-crimson-ink px-1">
            {errorMsg}
          </p>
        )}

        {showNewGoal && (
          <form
            onSubmit={handleCreateGoal}
            className="bg-surface border border-border rounded-[14px] p-4 shadow-[var(--shadow-card)] flex flex-col gap-2.5"
          >
            <h3 className="font-display font-extrabold text-sm text-ink">
              Crear meta de ahorro
            </h3>
            <input
              type="text"
              required
              value={goalName}
              onChange={(e) => setGoalName(e.target.value)}
              placeholder="Nombre (ej: Fondo de emergencia)"
              className="min-h-[44px] px-3 rounded-[10px] border border-border bg-surface-subtle text-sm text-ink placeholder:text-ink-muted"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                inputMode="decimal"
                required
                value={goalTarget}
                onChange={(e) => setGoalTarget(e.target.value)}
                placeholder="Objetivo ARS"
                className="tabular min-h-[44px] px-3 rounded-[10px] border border-border bg-surface-subtle text-sm text-ink placeholder:text-ink-muted"
              />
              <input
                type="date"
                required
                value={goalDue}
                onChange={(e) => setGoalDue(e.target.value)}
                aria-label="Fecha límite"
                className="tabular min-h-[44px] px-3 rounded-[10px] border border-border bg-surface-subtle text-sm text-ink"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="min-h-[46px] px-4 rounded-xl bg-hero-bg text-hero-ink font-display font-bold text-sm"
            >
              Guardar meta
            </button>
          </form>
        )}

        {goals.length === 0 ? (
          <div className="bg-surface border border-dashed border-border-strong rounded-[14px] p-5 text-center flex flex-col items-center gap-2">
            <strong className="text-sm font-bold text-ink">Todavía no creaste metas</strong>
            <span className="text-xs text-ink-muted">
              Definí un objetivo en ARS y fecha límite para seguir tu progreso.
            </span>
          </div>
        ) : (
          goals.map((goal) => (
            <article
              key={goal.id}
              className="bg-surface border border-border rounded-[14px] p-4 shadow-[var(--shadow-card)] flex flex-col gap-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-display font-extrabold text-base text-ink">{goal.name}</h3>
                  <div className="tabular text-xs text-ink-muted mt-0.5">
                    Fecha límite: {goal.targetDate}
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="tabular font-display font-extrabold text-base text-positive">
                    {goal.progressPct} %
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleDeleteGoal(goal.id)}
                    aria-label={`Eliminar meta ${goal.name}`}
                    className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-ink-muted hover:text-crimson-ink"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div
                className="h-2.5 rounded-full bg-surface-subtle border border-border overflow-hidden"
                role="progressbar"
                aria-valuenow={goal.progressPct}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className="h-full bg-hero-bg dark:bg-positive"
                  style={{ width: `${goal.progressPct}%` }}
                />
              </div>

              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="tabular text-ink">
                  <strong>{formatARS(goal.savedAmount)}</strong> de {formatARS(goal.targetAmount)}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setContribGoalId((prev) => (prev === goal.id ? null : goal.id))
                  }
                  className="min-h-[44px] px-3 rounded-[9px] border border-border-strong bg-surface text-xs font-bold text-ink"
                >
                  + Aportar
                </button>
              </div>

              {contribGoalId === goal.id && (
                <form
                  onSubmit={handleContribute}
                  className="pt-2 border-t border-border flex flex-col gap-2"
                >
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      inputMode="decimal"
                      required
                      value={contribAmount}
                      onChange={(e) => setContribAmount(e.target.value)}
                      placeholder="Monto aporte"
                      className="tabular min-h-[44px] px-3 rounded-[10px] border border-border bg-surface-subtle text-sm text-ink"
                    />
                    <select
                      value={contribAccountId}
                      onChange={(e) => setContribAccountId(e.target.value)}
                      aria-label="Cuenta origen del aporte"
                      className="min-h-[44px] px-3 rounded-[10px] border border-border bg-surface-subtle text-xs font-semibold text-ink"
                    >
                      <option value="">Sin descontar de cuenta</option>
                      {state.accounts
                        .filter((a) => !a.archived)
                        .map((acc) => (
                          <option key={acc.id} value={acc.id}>
                            {acc.name}
                          </option>
                        ))}
                    </select>
                  </div>
                  <button
                    type="submit"
                    disabled={busy}
                    className="min-h-[44px] px-4 rounded-xl bg-hero-bg text-hero-ink font-display font-bold text-xs"
                  >
                    Confirmar aporte
                  </button>
                </form>
              )}
            </article>
          ))
        )}

        {state.goalContributions.length > 0 && (
          <section className="flex flex-col gap-2 mt-1">
            <h3 className="font-display font-extrabold text-base text-ink">Últimos aportes</h3>
            <div className="bg-surface border border-border rounded-[14px] divide-y divide-border overflow-hidden">
              {state.goalContributions.slice(0, 6).map((c) => (
                <div
                  key={c.id}
                  className="px-3.5 py-2.5 flex items-center justify-between gap-2 min-h-[48px]"
                >
                  <div>
                    <div className="text-sm font-semibold text-ink">
                      {goalNameMap.get(c.goalId) ?? 'Meta'}
                    </div>
                    <div className="tabular text-xs text-ink-muted">
                      {c.date}
                      {c.accountId ? ` · Desde ${accNameMap.get(c.accountId) ?? 'Cuenta'}` : ''}
                    </div>
                  </div>
                  <div className="tabular text-sm font-bold text-positive">
                    {formatARS(c.amount, { signed: true })}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
