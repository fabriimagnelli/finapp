import { NextRequest, NextResponse } from 'next/server';
import { requireAuthorizedApi } from '@/lib/api/auth-guard';
import { accountUpdateSchema } from '@/lib/domain/accounts';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAuthorizedApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const body = await req.json().catch(() => null);
  const parsed = accountUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Datos inválidos.' },
      { status: 400 },
    );
  }

  const account = await auth.repo.updateAccount(auth.session.userId, id, parsed.data);
  if (!account) {
    return NextResponse.json({ error: 'Cuenta no encontrada.' }, { status: 404 });
  }
  return NextResponse.json({ account });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAuthorizedApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const res = await auth.repo.deleteAccount(auth.session.userId, id);
  if (!res.ok) {
    return NextResponse.json({ error: res.reason }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}
