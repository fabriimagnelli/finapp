import { NextResponse } from 'next/server';
import { getAuthorizedSession, type AuthorizedSession } from '@/lib/auth/session';
import { getRepositoryForSession } from '@/lib/store/repository';

export async function requireAuthorizedApi(): Promise<
  | { ok: true; session: AuthorizedSession; repo: ReturnType<typeof getRepositoryForSession> }
  | { ok: false; response: NextResponse }
> {
  const check = await getAuthorizedSession();
  if (!check.ok) {
    return {
      ok: false,
      response: NextResponse.json({ error: check.error }, { status: check.status }),
    };
  }
  return {
    ok: true,
    session: check.session,
    repo: getRepositoryForSession(check.session),
  };
}
