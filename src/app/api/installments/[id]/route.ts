import { NextRequest, NextResponse } from 'next/server';
import { requireAuthorizedApi } from '@/lib/api/auth-guard';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAuthorizedApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const state = await auth.repo.getState(auth.session.userId);
  const plan = state.installmentPlans.find((p) => p.id === id);
  if (!plan) {
    return NextResponse.json({ error: 'Plan de cuotas no encontrado.' }, { status: 404 });
  }
  const installments = state.installments
    .filter((i) => i.planId === id)
    .sort((a, b) => a.number - b.number);
  return NextResponse.json({ plan, installments });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAuthorizedApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const ok = await auth.repo.deleteInstallmentPlan(auth.session.userId, id);
  if (!ok) {
    return NextResponse.json({ error: 'Plan de cuotas no encontrado.' }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
