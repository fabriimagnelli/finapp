import { NextRequest, NextResponse } from 'next/server';
import { requireAuthorizedApi } from '@/lib/api/auth-guard';
import { transactionInputSchema } from '@/lib/domain/transactions';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAuthorizedApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const body = await req.json().catch(() => null);
  const parsed = transactionInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Datos inválidos.' },
      { status: 400 },
    );
  }

  const tx = await auth.repo.updateTransaction(auth.session.userId, id, {
    accountId: parsed.data.accountId,
    categoryId: parsed.data.categoryId ?? null,
    type: parsed.data.type,
    amount: parsed.data.amount,
    date: parsed.data.date,
    note: parsed.data.note,
    transferAccountId: parsed.data.transferAccountId ?? null,
    tagIds: parsed.data.tagIds ?? [],
  });
  if (!tx) {
    return NextResponse.json({ error: 'Movimiento no encontrado.' }, { status: 404 });
  }
  return NextResponse.json({ transaction: tx });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAuthorizedApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const ok = await auth.repo.deleteTransaction(auth.session.userId, id);
  if (!ok) {
    return NextResponse.json({ error: 'Movimiento no encontrado.' }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
