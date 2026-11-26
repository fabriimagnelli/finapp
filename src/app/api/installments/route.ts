import { NextRequest, NextResponse } from 'next/server';
import { requireAuthorizedApi } from '@/lib/api/auth-guard';
import { installmentPlanInputSchema } from '@/lib/domain/installments';

export async function GET() {
  const auth = await requireAuthorizedApi();
  if (!auth.ok) return auth.response;

  const state = await auth.repo.getState(auth.session.userId);
  return NextResponse.json({
    installmentPlans: state.installmentPlans,
    installments: state.installments,
  });
}

export async function POST(req: NextRequest) {
  const auth = await requireAuthorizedApi();
  if (!auth.ok) return auth.response;

  const body = await req.json().catch(() => null);
  const parsed = installmentPlanInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Datos del plan de cuotas inválidos.' },
      { status: 400 },
    );
  }

  const created = await auth.repo.createInstallmentPlan(auth.session.userId, parsed.data);
  return NextResponse.json(created, { status: 201 });
}
