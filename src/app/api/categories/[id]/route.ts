import { NextRequest, NextResponse } from 'next/server';
import { requireAuthorizedApi } from '@/lib/api/auth-guard';
import { categorySchema } from '@/lib/domain/accounts';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAuthorizedApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const body = await req.json().catch(() => null);
  const parsed = categorySchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Datos inválidos.' },
      { status: 400 },
    );
  }

  const category = await auth.repo.updateCategory(auth.session.userId, id, parsed.data);
  if (!category) {
    return NextResponse.json({ error: 'Categoría no encontrada.' }, { status: 404 });
  }
  return NextResponse.json({ category });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAuthorizedApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const ok = await auth.repo.deleteCategory(auth.session.userId, id);
  if (!ok) {
    return NextResponse.json({ error: 'Categoría no encontrada.' }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
