'use client';

import { useState } from 'react';
import { Check, ChevronLeft, Clock, Trash2 } from 'lucide-react';
import { summarizeInstallmentPlan } from '@/lib/domain/installments';
import { formatARS } from '@/lib/domain/money';
import { getTodayIsoDate } from '@/lib/domain/transactions';
import type { FinzAppState, InstallmentPlan } from '@/lib/domain/types';

export function InstallmentDetailView({
  plan,
  state,
  onBack,
  onRefresh,
}: {
  plan: InstallmentPlan;
  state: FinzAppState;
  onBack: () => void;
  onRefresh: () => Promise<void>;
}) {
  const [payingId, setPayingId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const installments = state.installments
    .filter((i) => i.planId === plan.id)
    .sort((a, b) => a.number - b.number);
  const summary = summarizeInstallmentPlan(plan, installments);

  const accountName =
    state.accounts.find((a) => a.id === plan.accountId)?.name ?? 'Cuenta';
  const categoryName =
    state.categories.find((c) => c.id === plan.categoryId)?.name ?? 'General';

  async function handlePayInstallment(installmentId: string) {
    setPayingId(installmentId);
    try {
      await fetch(`/api/installments/${installmentId}/pay`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentDate: getTodayIsoDate() }),
      });
      await onRefresh();
    } finally {
      setPayingId(null);
    }
  }

  async function handleDeletePlan() {
    setDeleting(true);
    try {
      await fetch(`/api/installments/${plan.id}`, { method: 'DELETE' });
      await onRefresh();
      onBack();
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="flex flex-col gap-4 pb-6">
      <header className="px-4 pt-3 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] px-3 rounded-full border border-border bg-surface text-xs font-bold text-ink inline-flex items-center gap-1"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Volver</span>
        </button>
        <h2 className="font-display font-extrabold text-[21px] text-ink">
          Detalle del plan
        </h2>
        <button
          type="button"
          disabled={deleting}
          onClick={() => void handleDeletePlan()}
          aria-label="Eliminar plan de cuotas"
          className="min-h-[44px] px-3 rounded-full border border-border bg-surface text-xs font-bold text-crimson-ink inline-flex items-center gap-1"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Borrar</span>
        </button>
      </header>

      <div className="px-4 flex flex-col gap-4">
        <section className="bg-surface border border-border rounded-[14px] p-4 shadow-[var(--shadow-card)]">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="font-display font-extrabold text-base text-ink">
              {plan.description}
            </h3>
            <span className="tabular inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gold-soft text-gold-ink border border-dashed border-gold-ink text-xs font-bold">
              <Clock className="w-3 h-3" />
              {summary.paidCount} / {plan.installmentsCount}
            </span>
          </div>
          <p className="text-xs text-ink-muted mt-1">
            {accountName} · {categoryName} · Compra {plan.purchaseDate} ·{' '}
            {plan.mode === 'equal' ? `Total ÷ ${plan.installmentsCount}` : 'Financiado + cuota'}
          </p>

          <div
            className="grid gap-1 mt-3"
            style={{
              gridTemplateColumns: `repeat(${Math.min(plan.installmentsCount, 12)}, minmax(0, 1fr))`,
            }}
            aria-label={`${summary.paidCount} de ${plan.installmentsCount} cuotas pagadas`}
          >
            {installments.map((inst) => (
              <div
                key={inst.id}
                className={`h-2.5 rounded-[3px] ${
                  inst.status === 'paid'
                    ? 'bg-positive border border-positive'
                    : 'bg-gold-soft border-[1.5px] border-dashed border-gold-ink'
                }`}
              />
            ))}
          </div>

          <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-border">
            <div>
              <span className="block text-[11.5px] text-ink-muted">Pagado</span>
              <strong className="tabular block text-sm font-bold text-positive mt-0.5">
                {formatARS(summary.paidAmount)}
              </strong>
            </div>
            <div>
              <span className="block text-[11.5px] text-ink-muted">Falta</span>
              <strong className="tabular block text-sm font-bold text-ink mt-0.5">
                {formatARS(summary.remainingAmount)}
              </strong>
            </div>
            <div>
              <span className="block text-[11.5px] text-ink-muted">Total plan</span>
              <strong className="tabular block text-sm font-bold text-ink mt-0.5">
                {formatARS(plan.totalAmount)}
              </strong>
            </div>
          </div>

          {summary.interestAmount > 0 && (
            <div className="mt-2.5 pt-2 border-t border-border flex items-center justify-between text-xs">
              <span className="text-ink-muted">Interés deducido</span>
              <span className="tabular font-bold text-crimson-ink">
                {formatARS(summary.interestAmount)} (+
                {summary.interestRatePct.toLocaleString('es-AR')} %)
              </span>
            </div>
          )}
        </section>

        <section className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between">
            <h3 className="font-display font-extrabold text-base text-ink">
              Cronograma mensual
            </h3>
            <span className="tabular text-xs font-semibold text-ink-muted">
              {summary.pendingCount} pendientes
            </span>
          </div>

          <div className="bg-surface border border-border rounded-[14px] divide-y divide-border overflow-hidden">
            {installments.map((inst) => (
              <div
                key={inst.id}
                className="px-3.5 py-2.5 flex items-center justify-between gap-2 min-h-[54px]"
              >
                <div>
                  <div className="tabular text-sm font-semibold text-ink">
                    Cuota {inst.number} de {plan.installmentsCount} · {inst.dueDate}
                  </div>
                  <div className="tabular text-xs text-ink-muted">
                    {formatARS(inst.amount)}
                    {inst.status === 'paid' ? ` · Vinculada a ${accountName}` : ''}
                  </div>
                </div>

                {inst.status === 'paid' ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-positive-soft text-positive border border-positive text-xs font-bold shrink-0">
                    <Check className="w-3 h-3" />
                    Pagada
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={payingId === inst.id}
                    onClick={() => void handlePayInstallment(inst.id)}
                    className="min-h-[44px] px-3 rounded-[9px] border border-border-strong bg-surface text-xs font-bold text-ink shrink-0 disabled:opacity-60"
                  >
                    {payingId === inst.id ? 'Pagando...' : 'Marcar pagada'}
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
