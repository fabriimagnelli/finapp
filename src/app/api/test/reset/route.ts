import { NextResponse } from 'next/server';
import { requireAuthorizedApi } from '@/lib/api/auth-guard';
import { isLocalTestAuthEnabled } from '@/lib/auth/session';
import { localStore } from '@/lib/store/local-store';

export async function POST() {
  if (!isLocalTestAuthEnabled()) {
    return NextResponse.json({ error: 'No disponible en producción.' }, { status: 404 });
  }
  const auth = await requireAuthorizedApi();
  if (!auth.ok) return auth.response;
  if (auth.session.provider !== 'local-cookie') {
    return NextResponse.json({ error: 'Solo disponible en sesión local de prueba.' }, { status: 403 });
  }
  const state = await localStore.resetForTests(auth.session.userId);
  return NextResponse.json({ ok: true, state });
}
