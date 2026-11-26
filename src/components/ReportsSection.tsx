'use client';

import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatARS, formatCompactARS } from '@/lib/domain/money';
import {
  computeBalanceEvolution,
  computeCategoryBreakdown,
  computeMonthlyFlow,
  getMonthLabelLong,
} from '@/lib/domain/reports';
import type { FinzAppState } from '@/lib/domain/types';

export function ReportsSection({
  state,
  selectedMonth,
}: {
  state: FinzAppState;
  selectedMonth: string;
}) {
  const [accountFilter, setAccountFilter] = useState<string>('all');
  const [monthsSpan, setMonthsSpan] = useState<number>(5);

  const accountId = accountFilter === 'all' ? undefined : accountFilter;

  const breakdown = useMemo(
    () => computeCategoryBreakdown(state, selectedMonth, accountId),
    [state, selectedMonth, accountId],
  );

  const flow = useMemo(
    () => computeMonthlyFlow(state, selectedMonth, monthsSpan, accountId),
    [state, selectedMonth, monthsSpan, accountId],
  );

  const evolution = useMemo(
    () => computeBalanceEvolution(state, selectedMonth, monthsSpan, accountId),
    [state, selectedMonth, monthsSpan, accountId],
  );

  const flowChartData = flow.map((p) => ({
    mes: p.labelShort,
    Ingresos: Math.round(p.income / 100),
    Egresos: Math.round(p.outflow / 100),
  }));

  const evolutionChartData = evolution.map((p) => ({
    mes: p.labelShort,
    Saldo: Math.round(p.balance / 100),
  }));

  const latestBalance = evolution[evolution.length - 1]?.balance ?? 0;

  return (
    <div className="flex flex-col gap-4 pb-6">
      <header className="px-4 pt-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display font-extrabold text-2xl tracking-tight text-ink">
          Reportes
        </h2>
        <div className="flex items-center gap-2">
          <select
            aria-label="Filtrar período"
            value={monthsSpan}
            onChange={(e) => setMonthsSpan(Number(e.target.value))}
            className="min-h-[44px] px-3 rounded-full border border-border bg-surface text-xs font-bold text-ink"
          >
            <option value={3}>Últ. 3 meses</option>
            <option value={5}>Últ. 5 meses</option>
            <option value={6}>Últ. 6 meses</option>
          </select>
          <select
            aria-label="Filtrar cuenta"
            value={accountFilter}
            onChange={(e) => setAccountFilter(e.target.value)}
            className="min-h-[44px] px-3 rounded-full border border-border bg-surface text-xs font-bold text-ink"
          >
            <option value="all">Todas</option>
            {state.accounts
              .filter((a) => !a.archived)
              .map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.name}
                </option>
              ))}
          </select>
        </div>
      </header>

      <div className="px-4 flex flex-col gap-4">
        <section className="bg-surface border border-border rounded-[14px] p-4 shadow-[var(--shadow-card)]">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="font-display font-extrabold text-base text-ink">
              Gasto por categoría
            </h3>
            <span className="tabular text-xs font-bold text-ink-muted">
              {getMonthLabelLong(selectedMonth)} · {formatARS(breakdown.totalOutflow)}
            </span>
          </div>

          {breakdown.items.length === 0 ? (
            <p className="mt-3 text-sm text-ink-muted">
              No hay gastos ni cuotas registradas en este período.
            </p>
          ) : (
            <div className="mt-3 flex flex-col gap-3">
              {breakdown.items.map((item) => (
                <div key={item.id} className="flex flex-col gap-1">
                  <div className="flex justify-between text-xs font-semibold text-ink">
                    <span>{item.name}</span>
                    <span className="tabular">
                      {formatARS(item.amount)} ({item.percentage} %)
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-surface-subtle border border-border overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.max(item.percentage, 3)}%`,
                        backgroundColor: item.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="bg-surface border border-border rounded-[14px] p-4 shadow-[var(--shadow-card)]">
          <div className="flex items-baseline justify-between gap-2 mb-2">
            <h3 className="font-display font-extrabold text-base text-ink">
              Flujo mensual
            </h3>
            <span className="tabular text-xs font-semibold text-ink-muted">
              Últimos {monthsSpan} meses
            </span>
          </div>

          <div className="w-full h-44">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={flowChartData} margin={{ top: 8, right: 6, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis
                  dataKey="mes"
                  tick={{ fill: 'var(--ink-muted)', fontSize: 11, fontWeight: 700 }}
                  axisLine={{ stroke: 'var(--border)' }}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v: number) => formatCompactARS(v * 100)}
                  tick={{ fill: 'var(--ink-muted)', fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value: number | string) => formatARS(Number(value) * 100)}
                  contentStyle={{
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--border)',
                    borderRadius: 10,
                    color: 'var(--ink)',
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="Ingresos" fill="var(--positive)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Egresos" fill="var(--crimson)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="flex gap-4 mt-2 text-xs font-semibold text-ink-muted">
            <span className="inline-flex items-center gap-1.5">
              <i className="w-2.5 h-2.5 rounded-sm bg-positive inline-block" />
              Ingresos
            </span>
            <span className="inline-flex items-center gap-1.5">
              <i className="w-2.5 h-2.5 rounded-sm bg-crimson inline-block" />
              Gastos + cuotas
            </span>
          </div>
        </section>

        <section className="bg-surface border border-border rounded-[14px] p-4 shadow-[var(--shadow-card)]">
          <div className="flex items-baseline justify-between gap-2 mb-2">
            <h3 className="font-display font-extrabold text-base text-ink">
              Evolución del saldo
            </h3>
            <span className="tabular text-xs font-bold text-positive">
              {formatARS(latestBalance)} cierre
            </span>
          </div>

          <div className="w-full h-36">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={evolutionChartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis
                  dataKey="mes"
                  tick={{ fill: 'var(--ink-muted)', fontSize: 11, fontWeight: 700 }}
                  axisLine={{ stroke: 'var(--border)' }}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v: number) => formatCompactARS(v * 100)}
                  tick={{ fill: 'var(--ink-muted)', fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value: number | string) => formatARS(Number(value) * 100)}
                  contentStyle={{
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--border)',
                    borderRadius: 10,
                    color: 'var(--ink)',
                    fontSize: 12,
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="Saldo"
                  stroke="var(--gold-graphic)"
                  strokeWidth={3}
                  dot={{ r: 4, fill: 'var(--surface)', stroke: 'var(--gold-graphic)', strokeWidth: 2 }}
                  activeDot={{ r: 5, fill: 'var(--crimson)', stroke: 'var(--gold-graphic)', strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </div>
  );
}
