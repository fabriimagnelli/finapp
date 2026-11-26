'use client';

import { useState } from 'react';
import { Archive, ArchiveRestore, Plus, Trash2 } from 'lucide-react';
import {
  ACCOUNT_TYPE_LABELS,
  attachAccountBalances,
} from '@/lib/domain/accounts';
import { formatARS, parsePesosToCents } from '@/lib/domain/money';
import type { Account, AccountType, Category, CategoryKind, FinzAppState } from '@/lib/domain/types';
import { CategoryIcon } from './CategoryIcon';

interface AccountsCategoriesSheetProps {
  open: boolean;
  state: FinzAppState;
  onClose: () => void;
  onRefresh: () => Promise<void>;
}

export function AccountsCategoriesSheet({
  open,
  state,
  onClose,
  onRefresh,
}: AccountsCategoriesSheetProps) {
  const [section, setSection] = useState<'accounts' | 'categories' | 'tags'>('accounts');
  const [accName, setAccName] = useState('');
  const [accType, setAccType] = useState<AccountType>('bank');
  const [accInitial, setAccInitial] = useState('0');

  const [catName, setCatName] = useState('');
  const [catKind, setCatKind] = useState<CategoryKind>('expense');
  const [catColor, setCatColor] = useState('#0E4D34');

  const [tagName, setTagName] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (!open) return null;

  const accountsWithBalances = attachAccountBalances(
    state.accounts,
    state.transactions,
    state.goalContributions,
  );

  async function handleCreateAccount(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    let cents = 0;
    try {
      cents = accInitial.trim() === '' ? 0 : parsePesosToCents(accInitial);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Saldo inicial inválido.');
      return;
    }

    setBusy(true);
    try {
      const res = await fetch('/api/accounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: accName.trim(),
          type: accType,
          initialBalance: cents,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setErrorMsg(data.error ?? 'No se pudo crear la cuenta.');
        return;
      }
      setAccName('');
      setAccInitial('0');
      await onRefresh();
    } finally {
      setBusy(false);
    }
  }

  async function toggleArchive(acc: Account) {
    setErrorMsg(null);
    await fetch(`/api/accounts/${acc.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ archived: !acc.archived }),
    });
    await onRefresh();
  }

  async function handleDeleteAccount(id: string) {
    setErrorMsg(null);
    const res = await fetch(`/api/accounts/${id}`, { method: 'DELETE' });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setErrorMsg(data.error ?? 'No se pudo eliminar.');
      return;
    }
    await onRefresh();
  }

  async function handleCreateCategory(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setBusy(true);
    try {
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: catName.trim(),
          kind: catKind,
          color: catColor,
          icon: catKind === 'income' ? 'cash' : 'tag',
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setErrorMsg(data.error ?? 'No se pudo crear la categoría.');
        return;
      }
      setCatName('');
      await onRefresh();
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteCategory(cat: Category) {
    await fetch(`/api/categories/${cat.id}`, { method: 'DELETE' });
    await onRefresh();
  }

  async function handleCreateTag(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setBusy(true);
    try {
      const res = await fetch('/api/tags', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: tagName, color: '#E9B62A' }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setErrorMsg(data.error ?? 'No se pudo crear la etiqueta.');
        return;
      }
      setTagName('');
      await onRefresh();
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteTag(id: string) {
    await fetch(`/api/tags/${id}`, { method: 'DELETE' });
    await onRefresh();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[var(--scrim)]"
      role="dialog"
      aria-modal="true"
      aria-label="Cuentas, categorías y etiquetas"
    >
      <div className="w-full max-w-[440px] max-h-[92vh] bg-bg rounded-t-[24px] sm:rounded-[24px] border-t-2 border-gold overflow-y-auto p-4 pb-6 flex flex-col gap-3.5">
        <div className="w-10 h-1 rounded-full bg-border mx-auto" />
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display font-extrabold text-[22px] text-ink">
            Configuración financiera
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-2 text-sm font-bold text-crimson-ink"
          >
            Listo
          </button>
        </div>

        <div className="grid grid-cols-3 gap-1 bg-surface-subtle border border-border p-1 rounded-[11px]">
          {(
            [
              { id: 'accounts', label: 'Cuentas' },
              { id: 'categories', label: 'Categorías' },
              { id: 'tags', label: 'Etiquetas' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setErrorMsg(null);
                setSection(t.id);
              }}
              className={`min-h-[44px] rounded-lg text-xs font-bold ${
                section === t.id ? 'bg-surface text-ink shadow-sm' : 'text-ink-muted'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {errorMsg && (
          <p role="alert" className="text-xs font-bold text-crimson-ink px-1">
            {errorMsg}
          </p>
        )}

        {section === 'accounts' && (
          <div className="flex flex-col gap-3">
            <form
              onSubmit={handleCreateAccount}
              className="bg-surface border border-border rounded-[14px] p-3.5 flex flex-col gap-2.5"
            >
              <h3 className="font-display font-extrabold text-sm text-ink">Nueva cuenta</h3>
              <input
                type="text"
                required
                value={accName}
                onChange={(e) => setAccName(e.target.value)}
                placeholder="Nombre (ej: Banco Nación, Efectivo, Billetera)"
                aria-label="Nombre de cuenta"
                className="min-h-[44px] px-3 rounded-[10px] border border-border bg-surface-subtle text-sm text-ink placeholder:text-ink-muted"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={accType}
                  onChange={(e) => setAccType(e.target.value as AccountType)}
                  aria-label="Tipo de cuenta"
                  className="min-h-[44px] px-3 rounded-[10px] border border-border bg-surface-subtle text-sm font-semibold text-ink"
                >
                  <option value="bank">Banco</option>
                  <option value="cash">Efectivo</option>
                  <option value="wallet">Billetera / App</option>
                </select>
                <input
                  type="text"
                  inputMode="decimal"
                  value={accInitial}
                  onChange={(e) => setAccInitial(e.target.value)}
                  placeholder="Saldo inicial"
                  aria-label="Saldo inicial en pesos"
                  className="tabular min-h-[44px] px-3 rounded-[10px] border border-border bg-surface-subtle text-sm font-semibold text-ink placeholder:text-ink-muted"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="min-h-[46px] px-4 rounded-xl bg-hero-bg text-hero-ink font-display font-bold text-sm inline-flex items-center justify-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Agregar cuenta</span>
              </button>
            </form>

            <div className="bg-surface border border-border rounded-[14px] divide-y divide-border overflow-hidden">
              {accountsWithBalances.length === 0 ? (
                <p className="p-4 text-sm text-ink-muted text-center">
                  Todavía no creaste cuentas.
                </p>
              ) : (
                accountsWithBalances.map((acc) => (
                  <div
                    key={acc.id}
                    className="px-3.5 py-2.5 flex items-center justify-between gap-2 min-h-[54px]"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-8 h-8 rounded-lg bg-surface-subtle border border-border inline-flex items-center justify-center shrink-0">
                        <CategoryIcon name={acc.type} className="w-4 h-4" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-ink truncate">
                          {acc.name}{' '}
                          {acc.archived && (
                            <span className="text-[11px] font-semibold text-ink-muted">
                              (Archivada)
                            </span>
                          )}
                        </div>
                        <div className="tabular text-xs text-ink-muted">
                          {ACCOUNT_TYPE_LABELS[acc.type]} · Saldo {formatARS(acc.currentBalance)}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => void toggleArchive(acc)}
                        aria-label={acc.archived ? `Reactivar ${acc.name}` : `Archivar ${acc.name}`}
                        className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg border border-border bg-surface-subtle text-ink"
                      >
                        {acc.archived ? (
                          <ArchiveRestore className="w-4 h-4" />
                        ) : (
                          <Archive className="w-4 h-4" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteAccount(acc.id)}
                        aria-label={`Eliminar ${acc.name}`}
                        className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg border border-border bg-surface-subtle text-crimson-ink"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {section === 'categories' && (
          <div className="flex flex-col gap-3">
            <form
              onSubmit={handleCreateCategory}
              className="bg-surface border border-border rounded-[14px] p-3.5 flex flex-col gap-2.5"
            >
              <h3 className="font-display font-extrabold text-sm text-ink">Nueva categoría</h3>
              <input
                type="text"
                required
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                placeholder="Ej: Educación"
                className="min-h-[44px] px-3 rounded-[10px] border border-border bg-surface-subtle text-sm text-ink placeholder:text-ink-muted"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={catKind}
                  onChange={(e) => setCatKind(e.target.value as CategoryKind)}
                  className="min-h-[44px] px-3 rounded-[10px] border border-border bg-surface-subtle text-sm font-semibold text-ink"
                >
                  <option value="expense">Gasto</option>
                  <option value="income">Ingreso</option>
                </select>
                <input
                  type="color"
                  value={catColor}
                  onChange={(e) => setCatColor(e.target.value)}
                  aria-label="Color de categoría"
                  className="min-h-[44px] w-full rounded-[10px] border border-border bg-surface-subtle p-1"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="min-h-[46px] px-4 rounded-xl bg-hero-bg text-hero-ink font-display font-bold text-sm"
              >
                Agregar categoría
              </button>
            </form>

            <div className="bg-surface border border-border rounded-[14px] divide-y divide-border overflow-hidden">
              {state.categories.map((cat) => (
                <div
                  key={cat.id}
                  className="px-3.5 py-2 flex items-center justify-between gap-2 min-h-[48px]"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-7 h-7 rounded-lg border border-border inline-flex items-center justify-center text-white"
                      style={{ backgroundColor: cat.color }}
                    >
                      <CategoryIcon name={cat.icon} className="w-3.5 h-3.5" />
                    </span>
                    <div>
                      <div className="text-sm font-bold text-ink">{cat.name}</div>
                      <div className="text-xs text-ink-muted">
                        {cat.kind === 'expense' ? 'Gasto' : 'Ingreso'}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleDeleteCategory(cat)}
                    aria-label={`Eliminar ${cat.name}`}
                    className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-crimson-ink"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {section === 'tags' && (
          <div className="flex flex-col gap-3">
            <form
              onSubmit={handleCreateTag}
              className="bg-surface border border-border rounded-[14px] p-3.5 flex gap-2"
            >
              <input
                type="text"
                required
                value={tagName}
                onChange={(e) => setTagName(e.target.value)}
                placeholder="Nueva etiqueta (ej: viaje)"
                className="flex-1 min-h-[44px] px-3 rounded-[10px] border border-border bg-surface-subtle text-sm text-ink placeholder:text-ink-muted"
              />
              <button
                type="submit"
                disabled={busy}
                className="min-h-[44px] px-4 rounded-xl bg-hero-bg text-hero-ink font-display font-bold text-sm"
              >
                Crear
              </button>
            </form>

            <div className="bg-surface border border-border rounded-[14px] divide-y divide-border overflow-hidden">
              {state.tags.map((tag) => (
                <div
                  key={tag.id}
                  className="px-3.5 py-2 flex items-center justify-between min-h-[48px]"
                >
                  <span className="text-sm font-bold text-ink">#{tag.name}</span>
                  <button
                    type="button"
                    onClick={() => void handleDeleteTag(tag.id)}
                    aria-label={`Eliminar etiqueta ${tag.name}`}
                    className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-crimson-ink"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
