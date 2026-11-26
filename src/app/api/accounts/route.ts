import { NextRequest, NextResponse } from 'next/server';
import { requireAuthorizedApi } from '@/lib/api/auth-guard';
import { accountSchema } from '@/lib/domain/accounts';

export async function GET() {
  const auth = await requireAuthorizedApi();
  if (!auth.ok) return auth.response;
  const state = await auth.repo.getState(auth.session.userId);
  return NextResponse.json({ accounts: state.accounts });
}

export async function POST(req: NextRequest) {
  const auth = await requireAuthorizedApi();
  if (!auth.ok) return auth.response;

  const body = await req.json().catch(() => null);
  const parsed = accountSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Datos de cuenta inválidos.' },
      { status: 400 },
    );
  }

  const account = await auth.repo.createAccount(auth.session.userId, parsed.data);
  return NextResponse.json({ account }, { status: 201 });
}
