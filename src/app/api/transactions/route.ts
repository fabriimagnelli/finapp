import { NextRequest, NextResponse } from 'next/server';
import { requireAuthorizedApi } from '@/lib/api/auth-guard';
import { transactionInputSchema } from '@/lib/domain/transactions';

export async function GET() {
  const auth = await requireAuthorizedApi();
  if (!auth.ok) return auth.response;
  const state = await auth.repo.getState(auth.session.userId);
  return NextResponse.json({ transactions: state.transactions });
}

export async function POST(req: NextRequest) {
  const auth = await requireAuthorizedApi();
  if (!auth.ok) return auth.response;

  const body = await req.json().catch(() => null);
  const parsed = transactionInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Movimiento inválido.' },
      { status: 400 },
    );
  }

  const tx = await auth.repo.createTransaction(auth.session.userId, {
    accountId: parsed.data.accountId,
    categoryId: parsed.data.categoryId ?? null,
    type: parsed.data.type,
    amount: parsed.data.amount,
    date: parsed.data.date,
    note: parsed.data.note,
    transferAccountId: parsed.data.transferAccountId ?? null,
    tagIds: parsed.data.tagIds ?? [],
  });
  return NextResponse.json({ transaction: tx }, { status: 201 });
}
