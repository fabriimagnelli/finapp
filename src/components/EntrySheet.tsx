'use client';

import { useMemo, useState } from 'react';
import { Calendar, Plus } from 'lucide-react';
import { formatARS, parsePesosToCents } from '@/lib/domain/money';
import {
  addMonthsKeepingDay,
  calculateInstallmentPlan,
} from '@/lib/domain/installments';
import {
  getQuickDateShortcuts,
  getTodayIsoDate,
} from '@/lib/domain/transactions';
import type {
  Account,
  Category,
  InstallmentMode,
  Tag,
  TransactionType,
} from '@/lib/domain/types';

type EntryTab = TransactionType | 'installment';

interface EntrySheetProps {
  open: boolean;
  initialTab?: EntryTab;
  accounts: Account[];
  categories: Category[];
  tags: Tag[];
  onClose: () => void;
  onRefresh: () => Promise<void>;
  onOpenAccounts: () => void;
}

export function EntrySheet({
  open,
  initialTab = 'expense',
  accounts,
  categories,
  tags,
  onClose,
  onRefresh,
  onOpenAccounts,
}: EntrySheetProps) {
  const activeAccounts = useMemo(
    () => accounts.filter((a) => !a.archived),
    [accounts],
  );
  const todayIso = useMemo(() => getTodayIsoDate(), []);
  const dateShortcuts = useMemo(() => getQuickDateShortcuts(todayIso), [todayIso]);

  const [tab, setTab] = useState<EntryTab>(initialTab);
  const [amountInput, setAmountInput] = useState('');
  const [date, setDate] = useState(todayIso);
  const [accountId, setAccountId] = useState(activeAccounts[0]?.id ?? '');
  const [transferAccountId, setTransferAccountId] = useState(
    activeAccounts[1]?.id ?? '',
  );
  const [categoryId, setCategoryId] = useState('');
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);
  const [newTagInput, setNewTagInput] = useState('');
  const [note, setNote] = useState('');

  // Campos exclusivos de compra en cuotas
  const [instMode, setInstMode] = useState<InstallmentMode>('equal');
  const [instDescription, setInstDescription] = useState('');
  const [instCount, setInstCount] = useState('6');
  const [instTotalInput, setInstTotalInput] = useState('');
  const [instFinancedInput, setInstFinancedInput] = useState('');
  const [instPerQuotaInput, setInstPerQuotaInput] = useState('');
  const [firstDueDate, setFirstDueDate] = useState(() =>
    addMonthsKeepingDay(todayIso, 1),
  );

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const resolvedAccountId =
    accountId && activeAccounts.some((a) => a.id === accountId)
      ? accountId
      : activeAccounts[0]?.id ?? '';

  const filteredCategories = useMemo(() => {
    const targetKind = tab === 'income' ? 'income' : 'expense';
    return categories.filter((c) => c.kind === targetKind);
  }, [categories, tab]);

  const resolvedCategoryId =
    categoryId && filteredCategories.some((c) => c.id === categoryId)
      ? categoryId
      : filteredCategories[0]?.id ?? '';

  const installmentPreview = useMemo(() => {
    if (tab !== 'installment') return null;
    const count = Number(instCount);
    if (!Number.isInteger(count) || count < 1 || count > 120) return null;

    try {
      if (instMode === 'equal') {
        const total = parsePesosToCents(instTotalInput);
        if (total <= 0) return null;
        return calculateInstallmentPlan({
          accountId: resolvedAccountId || 'temp',
          categoryId: resolvedCategoryId || null,
          description: instDescription || 'Compra',
          purchaseDate: date,
          firstDueDate,
          installmentsCount: count,
          mode: 'equal',
          totalAmount: total,
        });
      }

      const financed = parsePesosToCents(instFinancedInput);
      const quota = parsePesosToCents(instPerQuotaInput);
      if (financed <= 0 || quota <= 0) return null;
      return calculateInstallmentPlan({
        accountId: resolvedAccountId || 'temp',
        categoryId: resolvedCategoryId || null,
        description: instDescription || 'Compra',
        purchaseDate: date,
        firstDueDate,
        installmentsCount: count,
        mode: 'financed_plus_installment',
        financedAmount: financed,
        installmentAmount: quota,
      });
    } catch {
      return null;
    }
  }, [
    tab,
    instCount,
    instMode,
    instTotalInput,
    instFinancedInput,
    instPerQuotaInput,
    resolvedAccountId,
    resolvedCategoryId,
    instDescription,
    date,
    firstDueDate,
  ]);

  if (!open) return null;

  async function handleQuickTagAdd() {
    const clean = newTagInput.trim().toLowerCase().replace(/^#/, '');
    if (!clean) return;
    const res = await fetch('/api/tags', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: clean, color: '#E9B62A' }),
    });
    if (res.ok) {
      const data = (await res.json()) as { tag: Tag };
      setSelectedTagIds((prev) =>
        prev.includes(data.tag.id) ? prev : [...prev, data.tag.id],
      );
      setNewTagInput('');
      await onRefresh();
    }
  }

  async function handleSaveTransaction(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    if (!resolvedAccountId) {
      setErrorMsg('Creá primero una cuenta para registrar movimientos.');
      return;
    }

    let amountCents = 0;
    try {
      amountCents = parsePesosToCents(amountInput);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Monto inválido.');
      return;
    }

    if (amountCents <= 0) {
      setErrorMsg('El monto debe ser mayor a cero.');
      return;
    }

    setSaving(true);
    try {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accountId: resolvedAccountId,
          categoryId: tab === 'transfer' ? null : resolvedCategoryId || null,
          type: tab,
          amount: amountCents,
          date,
          note: note.trim(),
          transferAccountId:
            tab === 'transfer'
              ? transferAccountId || activeAccounts.find((a) => a.id !== resolvedAccountId)?.id || null
              : null,
          tagIds: selectedTagIds,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setErrorMsg(data.error ?? 'No pudimos guardar el movimiento.');
        return;
      }
      setAmountInput('');
      setNote('');
      setSelectedTagIds([]);
      await onRefresh();
      onClose();
    } catch {
      setErrorMsg('Error de red al guardar.');
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveInstallments(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    if (!resolvedAccountId) {
      setErrorMsg('Creá primero una cuenta para registrar cuotas.');
      return;
    }

    const count = Number(instCount);
    if (!Number.isInteger(count) || count < 1 || count > 120) {
      setErrorMsg('Ingresá entre 1 y 120 cuotas.');
      return;
    }

    let payload: Record<string, unknown>;
    try {
      if (instMode === 'equal') {
        payload = {
          accountId: resolvedAccountId,
          categoryId: resolvedCategoryId || null,
          description: instDescription.trim(),
          purchaseDate: date,
          firstDueDate,
          installmentsCount: count,
          mode: 'equal',
          totalAmount: parsePesosToCents(instTotalInput),
        };
      } else {
        payload = {
          accountId: resolvedAccountId,
          categoryId: resolvedCategoryId || null,
          description: instDescription.trim(),
          purchaseDate: date,
          firstDueDate,
          installmentsCount: count,
          mode: 'financed_plus_installment',
          financedAmount: parsePesosToCents(instFinancedInput),
          installmentAmount: parsePesosToCents(instPerQuotaInput),
        };
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Revisá los montos.');
      return;
    }

    setSaving(true);
    try {
      const res = await fetch('/api/installments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setErrorMsg(data.error ?? 'No pudimos crear el plan de cuotas.');
        return;
      }
      setInstDescription('');
      setInstTotalInput('');
      setInstFinancedInput('');
      setInstPerQuotaInput('');
      await onRefresh();
      onClose();
    } catch {
      setErrorMsg('Error de red al guardar el plan.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[var(--scrim)]"
      role="dialog"
      aria-modal="true"
      aria-label={tab === 'installment' ? 'Compra en cuotas' : 'Nuevo movimiento'}
    >
      <div className="w-full max-w-[440px] max-h-[92vh] bg-bg rounded-t-[24px] sm:rounded-[24px] border-t-2 border-gold overflow-y-auto p-4 pb-6 flex flex-col gap-3.5">
        <div className="w-10 h-1 rounded-full bg-border mx-auto" />
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display font-extrabold text-[22px] text-ink">
            {tab === 'installment' ? 'Compra en cuotas' : 'Nuevo movimiento'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-2 text-sm font-bold text-crimson-ink"
          >
            Cancelar
          </button>
        </div>

        <div
          className="grid grid-cols-4 gap-1 bg-surface-subtle border border-border p-1 rounded-[11px]"
          role="tablist"
          aria-label="Tipo de operación"
        >
          {(
            [
              { id: 'expense', label: 'Gasto' },
              { id: 'income', label: 'Ingreso' },
              { id: 'transfer', label: 'Transf.' },
              { id: 'installment', label: 'Cuotas' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => {
                setErrorMsg(null);
                setTab(item.id);
              }}
              className={`min-h-[44px] rounded-lg text-xs font-bold transition ${
                tab === item.id
                  ? 'bg-surface text-ink shadow-sm'
                  : 'text-ink-muted'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {activeAccounts.length === 0 ? (
          <div className="bg-surface border border-border rounded-[14px] p-4 flex flex-col gap-3 text-center">
            <p className="text-sm text-ink-muted">
              Primero necesitás al menos una cuenta (Efectivo, Banco o Billetera).
            </p>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenAccounts();
              }}
              className="min-h-[46px] px-4 rounded-xl bg-hero-bg text-hero-ink font-display font-bold text-sm"
            >
              Crear mi primera cuenta
            </button>
          </div>
        ) : tab === 'installment' ? (
          <form onSubmit={handleSaveInstallments} className="flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-1 bg-surface-subtle border border-border p-1 rounded-[11px]">
              <button
                type="button"
                onClick={() => setInstMode('equal')}
                className={`min-h-[44px] rounded-lg text-xs font-bold ${
                  instMode === 'equal' ? 'bg-surface text-ink shadow-sm' : 'text-ink-muted'
                }`}
              >
                Total ÷ N cuotas
              </button>
              <button
                type="button"
                onClick={() => setInstMode('financed_plus_installment')}
                className={`min-h-[44px] rounded-lg text-xs font-bold ${
                  instMode === 'financed_plus_installment'
                    ? 'bg-surface text-ink shadow-sm'
                    : 'text-ink-muted'
                }`}
              >
                Financiado + cuota
              </button>
            </div>

            <div className="bg-surface border border-border rounded-[14px] divide-y divide-border overflow-hidden">
              <label className="flex items-center justify-between gap-2 px-3.5 py-2.5 min-h-[46px]">
                <span className="text-xs font-semibold text-ink-muted shrink-0">Descripción</span>
                <input
                  type="text"
                  required
                  value={instDescription}
                  onChange={(e) => setInstDescription(e.target.value)}
                  placeholder="Ej: Silla ergonómica"
                  className="text-right bg-transparent text-sm font-bold text-ink w-full outline-none"
                />
              </label>

              {instMode === 'equal' ? (
                <label className="flex items-center justify-between gap-2 px-3.5 py-2.5 min-h-[46px]">
                  <span className="text-xs font-semibold text-ink-muted shrink-0">
                    Total de la compra (ARS)
                  </span>
                  <input
                    type="text"
                    inputMode="decimal"
                    required
                    value={instTotalInput}
                    onChange={(e) => setInstTotalInput(e.target.value)}
                    placeholder="420.000"
                    className="tabular text-right bg-transparent text-sm font-bold text-ink w-36 outline-none"
                  />
                </label>
              ) : (
                <>
                  <label className="flex items-center justify-between gap-2 px-3.5 py-2.5 min-h-[46px]">
                    <span className="text-xs font-semibold text-ink-muted shrink-0">
                      Monto financiado (contado)
                    </span>
                    <input
                      type="text"
                      inputMode="decimal"
                      required
                      value={instFinancedInput}
                      onChange={(e) => setInstFinancedInput(e.target.value)}
                      placeholder="420.000"
                      className="tabular text-right bg-transparent text-sm font-bold text-ink w-36 outline-none"
                    />
                  </label>
                  <label className="flex items-center justify-between gap-2 px-3.5 py-2.5 min-h-[46px]">
                    <span className="text-xs font-semibold text-ink-muted shrink-0">
                      Valor de cada cuota
                    </span>
                    <input
                      type="text"
                      inputMode="decimal"
                      required
                      value={instPerQuotaInput}
                      onChange={(e) => setInstPerQuotaInput(e.target.value)}
                      placeholder="78.500"
                      className="tabular text-right bg-transparent text-sm font-bold text-ink w-36 outline-none"
                    />
                  </label>
                </>
              )}

              <label className="flex items-center justify-between gap-2 px-3.5 py-2.5 min-h-[46px]">
                <span className="text-xs font-semibold text-ink-muted shrink-0">Cantidad de cuotas</span>
                <input
                  type="number"
                  min={1}
                  max={120}
                  required
                  value={instCount}
                  onChange={(e) => setInstCount(e.target.value)}
                  className="tabular text-right bg-transparent text-sm font-bold text-ink w-24 outline-none"
                />
              </label>

              <label className="flex items-center justify-between gap-2 px-3.5 py-2.5 min-h-[46px]">
                <span className="text-xs font-semibold text-ink-muted shrink-0">Cuenta</span>
                <select
                  value={resolvedAccountId}
                  onChange={(e) => setAccountId(e.target.value)}
                  className="bg-transparent text-sm font-bold text-ink text-right outline-none"
                >
                  {activeAccounts.map((acc) => (
                    <option key={acc.id} value={acc.id} className="bg-surface text-ink">
                      {acc.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex items-center justify-between gap-2 px-3.5 py-2.5 min-h-[46px]">
                <span className="text-xs font-semibold text-ink-muted shrink-0">Categoría</span>
                <select
                  value={resolvedCategoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="bg-transparent text-sm font-bold text-ink text-right outline-none"
                >
                  {filteredCategories.map((cat) => (
                    <option key={cat.id} value={cat.id} className="bg-surface text-ink">
                      {cat.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex items-center justify-between gap-2 px-3.5 py-2.5 min-h-[46px]">
                <span className="text-xs font-semibold text-ink-muted shrink-0">Fecha compra</span>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="tabular bg-transparent text-sm font-bold text-ink outline-none"
                />
              </label>

              <label className="flex items-center justify-between gap-2 px-3.5 py-2.5 min-h-[46px]">
                <span className="text-xs font-semibold text-ink-muted shrink-0">1.er vencimiento</span>
                <input
                  type="date"
                  value={firstDueDate}
                  onChange={(e) => setFirstDueDate(e.target.value)}
                  className="tabular bg-transparent text-sm font-bold text-ink outline-none"
                />
              </label>
            </div>

            {installmentPreview && (
              <div className="flex flex-col gap-2">
                <div className="bg-gold-soft border border-gold rounded-[13px] px-3.5 py-2.5 flex flex-col gap-1.5">
                  <div className="flex items-baseline justify-between text-xs">
                    <span className="text-ink font-semibold">Total a pagar en cuotas</span>
                    <strong className="tabular text-sm font-extrabold text-ink">
                      {formatARS(installmentPreview.totalAmount)}
                    </strong>
                  </div>
                  {instMode === 'financed_plus_installment' && (
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-ink font-semibold">Interés deducido</span>
                      <span className="tabular px-2 py-0.5 rounded-full bg-crimson-soft text-crimson-ink border border-crimson text-[11.5px] font-bold">
                        {formatARS(installmentPreview.interestAmount)} (
                        {installmentPreview.interestRatePct >= 0 ? '+' : ''}
                        {installmentPreview.interestRatePct.toLocaleString('es-AR')} %)
                      </span>
                    </div>
                  )}
                </div>

                <div>
                  <div className="flex items-baseline justify-between mb-1.5">
                    <h3 className="font-display font-extrabold text-sm text-ink">
                      Vista previa del cronograma
                    </h3>
                    <span className="tabular text-xs font-semibold text-ink-muted">
                      {installmentPreview.schedule.length} cuotas mensuales
                    </span>
                  </div>
                  <div className="bg-surface border border-border rounded-[12px] divide-y divide-border overflow-hidden">
                    {installmentPreview.schedule.slice(0, 3).map((row) => (
                      <div
                        key={row.number}
                        className="flex items-center justify-between px-3 py-2 text-xs"
                      >
                        <span className="tabular font-semibold text-ink">
                          Cuota {row.number} de {installmentPreview.schedule.length} · {row.dueDate}
                        </span>
                        <span className="tabular font-bold text-ink">
                          {formatARS(row.amount)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {errorMsg && (
              <p role="alert" className="text-xs font-bold text-crimson-ink px-1">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={saving}
              className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-hero-bg text-hero-ink font-display font-bold text-[15.5px] disabled:opacity-60"
            >
              {saving ? 'Guardando...' : `Crear plan de ${instCount || 1} cuotas`}
            </button>
          </form>
        ) : (
          <form onSubmit={handleSaveTransaction} className="flex flex-col gap-3">
            <label className="bg-surface border-[1.5px] border-border rounded-[14px] px-3.5 py-2.5 flex items-baseline justify-between gap-3">
              <span className="text-xs font-bold text-ink-muted shrink-0">Monto (ARS)</span>
              <input
                type="text"
                inputMode="decimal"
                required
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                placeholder="$ 24.500"
                className="tabular text-right font-display font-extrabold text-[32px] tracking-tight bg-transparent text-ink w-full outline-none"
              />
            </label>

            <div>
              <span className="block text-xs font-bold text-ink-muted mb-1.5">
                Fecha del movimiento
              </span>
              <div className="flex flex-wrap gap-1.5 items-center">
                {dateShortcuts.map((sc) => (
                  <button
                    key={sc.key}
                    type="button"
                    onClick={() => setDate(sc.date)}
                    className={`min-h-[44px] px-3 rounded-full border text-xs font-semibold ${
                      date === sc.date
                        ? 'bg-hero-bg text-hero-ink border-hero-bg'
                        : 'bg-surface text-ink border-border'
                    }`}
                  >
                    {sc.label}
                  </button>
                ))}
                <label className="min-h-[44px] px-3 rounded-full border border-border bg-surface text-ink text-xs font-semibold inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-ink-muted" />
                  <input
                    type="date"
                    aria-label="Elegir fecha"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="tabular bg-transparent text-xs font-semibold text-ink outline-none"
                  />
                </label>
              </div>
            </div>

            <div className="bg-surface border border-border rounded-[14px] divide-y divide-border overflow-hidden">
              <label className="flex items-center justify-between gap-2 px-3.5 py-2.5 min-h-[46px]">
                <span className="text-xs font-semibold text-ink-muted">
                  {tab === 'transfer' ? 'Cuenta origen' : 'Cuenta'}
                </span>
                <select
                  value={resolvedAccountId}
                  onChange={(e) => setAccountId(e.target.value)}
                  className="bg-transparent text-sm font-bold text-ink text-right outline-none"
                >
                  {activeAccounts.map((acc) => (
                    <option key={acc.id} value={acc.id} className="bg-surface text-ink">
                      {acc.name}
                    </option>
                  ))}
                </select>
              </label>

              {tab === 'transfer' ? (
                <label className="flex items-center justify-between gap-2 px-3.5 py-2.5 min-h-[46px]">
                  <span className="text-xs font-semibold text-ink-muted">Cuenta destino</span>
                  <select
                    value={
                      transferAccountId && transferAccountId !== resolvedAccountId
                        ? transferAccountId
                        : activeAccounts.find((a) => a.id !== resolvedAccountId)?.id ?? ''
                    }
                    onChange={(e) => setTransferAccountId(e.target.value)}
                    className="bg-transparent text-sm font-bold text-ink text-right outline-none"
                  >
                    {activeAccounts
                      .filter((a) => a.id !== resolvedAccountId)
                      .map((acc) => (
                        <option key={acc.id} value={acc.id} className="bg-surface text-ink">
                          {acc.name}
                        </option>
                      ))}
                  </select>
                </label>
              ) : (
                <label className="flex items-center justify-between gap-2 px-3.5 py-2.5 min-h-[46px]">
                  <span className="text-xs font-semibold text-ink-muted">Categoría</span>
                  <select
                    value={resolvedCategoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="bg-transparent text-sm font-bold text-ink text-right outline-none"
                  >
                    {filteredCategories.map((cat) => (
                      <option key={cat.id} value={cat.id} className="bg-surface text-ink">
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </label>
              )}

              <div className="px-3.5 py-2.5 flex flex-col gap-2">
                <span className="text-xs font-semibold text-ink-muted">Etiquetas</span>
                <div className="flex flex-wrap gap-1.5">
                  {tags.map((tag) => {
                    const active = selectedTagIds.includes(tag.id);
                    return (
                      <button
                        key={tag.id}
                        type="button"
                        onClick={() =>
                          setSelectedTagIds((prev) =>
                            active ? prev.filter((id) => id !== tag.id) : [...prev, tag.id],
                          )
                        }
                        className={`min-h-[44px] px-3 rounded-full border text-xs font-semibold ${
                          active
                            ? 'bg-gold text-[#10241A] border-border-strong font-bold'
                            : 'bg-surface-subtle text-ink border-border'
                        }`}
                      >
                        #{tag.name}
                      </button>
                    );
                  })}
                </div>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={newTagInput}
                    onChange={(e) => setNewTagInput(e.target.value)}
                    placeholder="Nueva etiqueta..."
                    aria-label="Nueva etiqueta"
                    className="flex-1 min-h-[44px] px-3 rounded-[10px] border border-border bg-surface-subtle text-xs text-ink placeholder:text-ink-muted"
                  />
                  <button
                    type="button"
                    onClick={() => void handleQuickTagAdd()}
                    aria-label="Agregar etiqueta"
                    className="min-h-[44px] px-3 rounded-[10px] border border-border-strong bg-surface text-ink text-xs font-bold inline-flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Sumar</span>
                  </button>
                </div>
              </div>

              <label className="px-3.5 py-2.5 flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-ink-muted">Nota</span>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Ej: Verdulería y almacén"
                  className="w-full min-h-[44px] px-3 rounded-[10px] border border-border bg-surface-subtle text-sm text-ink placeholder:text-ink-muted"
                />
              </label>
            </div>

            {errorMsg && (
              <p role="alert" className="text-xs font-bold text-crimson-ink px-1">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={saving}
              className={`w-full min-h-[46px] px-4 py-2.5 rounded-xl font-display font-bold text-[15.5px] disabled:opacity-60 ${
                tab === 'expense'
                  ? 'bg-crimson-btn text-white'
                  : 'bg-hero-bg text-hero-ink'
              }`}
            >
              {saving
                ? 'Guardando...'
                : tab === 'expense'
                  ? 'Guardar gasto'
                  : tab === 'income'
                    ? 'Guardar ingreso'
                    : 'Guardar transferencia'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
