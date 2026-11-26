import { NextRequest, NextResponse } from 'next/server';
import { requireAuthorizedApi } from '@/lib/api/auth-guard';
import { goalInputSchema } from '@/lib/domain/goals';

export async function GET() {
  const auth = await requireAuthorizedApi();
  if (!auth.ok) return auth.response;

  const state = await auth.repo.getState(auth.session.userId);
  return NextResponse.json({
    goals: state.goals,
    goalContributions: state.goalContributions,
  });
}

export async function POST(req: NextRequest) {
  const auth = await requireAuthorizedApi();
  if (!auth.ok) return auth.response;

  const body = await req.json().catch(() => null);
  const parsed = goalInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Datos de meta inválidos.' },
      { status: 400 },
    );
  }

  const goal = await auth.repo.createGoal(auth.session.userId, parsed.data);
  return NextResponse.json({ goal }, { status: 201 });
}
