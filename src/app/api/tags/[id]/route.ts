import { NextRequest, NextResponse } from 'next/server';
import { requireAuthorizedApi } from '@/lib/api/auth-guard';

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAuthorizedApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const ok = await auth.repo.deleteTag(auth.session.userId, id);
  if (!ok) {
    return NextResponse.json({ error: 'Etiqueta no encontrada.' }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
