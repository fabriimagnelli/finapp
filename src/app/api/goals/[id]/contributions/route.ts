import { NextRequest, NextResponse } from 'next/server';
import { requireAuthorizedApi } from '@/lib/api/auth-guard';
import { goalContributionInputSchema } from '@/lib/domain/goals';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAuthorizedApi();
  if (!auth.ok) return auth.response;

  const { id: goalId } = await context.params;
  const body = await req.json().catch(() => null);
  const parsed = goalContributionInputSchema.safeParse({
    ...(typeof body === 'object' && body !== null ? body : {}),
    goalId,
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Datos de aporte inválidos.' },
      { status: 400 },
    );
  }

  const contribution = await auth.repo.addGoalContribution(auth.session.userId, {
    goalId,
    accountId: parsed.data.accountId ?? null,
    amount: parsed.data.amount,
    date: parsed.data.date,
    note: parsed.data.note ?? '',
  });
  if (!contribution) {
    return NextResponse.json({ error: 'Meta no encontrada.' }, { status: 404 });
  }

  return NextResponse.json({ contribution }, { status: 201 });
}
