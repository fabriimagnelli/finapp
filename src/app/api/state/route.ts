import { NextResponse } from 'next/server';
import { requireAuthorizedApi } from '@/lib/api/auth-guard';

export async function GET() {
  const auth = await requireAuthorizedApi();
  if (!auth.ok) return auth.response;

  const state = await auth.repo.getState(auth.session.userId);
  return NextResponse.json({
    user: { email: auth.session.email, provider: auth.session.provider },
    state,
  });
}
