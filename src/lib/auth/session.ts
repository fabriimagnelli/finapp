import crypto from 'node:crypto';
import type { SupabaseClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { getAllowedEmail, isAllowedEmail, normalizeEmail } from './allowlist';
import { createSupabaseServerClient, hasSupabaseConfig } from '../supabase/server';

export const SESSION_COOKIE_NAME = 'finzapp_session';
export const LOCAL_USER_ID = '00000000-0000-4000-8000-000000000001';

export interface AuthorizedSession {
  userId: string;
  email: string;
  provider: 'supabase' | 'local-cookie';
}

export type SessionCheckResult =
  | { ok: true; session: AuthorizedSession }
  | { ok: false; status: 401 | 403; error: string };

interface TokenPayload {
  email: string;
  userId: string;
  exp: number;
}

function getSessionSecret(): string {
  return (
    process.env.FINZAPP_SESSION_SECRET ||
    'finzapp-dev-session-secret-fallback-key'
  );
}

export function isLocalTestAuthEnabled(): boolean {
  return (
    process.env.NODE_ENV !== 'production' ||
    process.env.ENABLE_TEST_AUTH === '1'
  );
}

export function isSupabaseRateLimitError(
  err: { status?: number; message?: string; code?: string } | null | undefined,
): boolean {
  if (!err) return false;
  if (err.status === 429) return true;
  if (err.code === 'over_email_send_rate_limit') return true;
  const msg = err.message ?? '';
  return /rate limit|security purposes|too many|email_send_rate_limit/i.test(msg);
}

export async function signInOwnerWithSupabaseServer(
  supabase: SupabaseClient,
): Promise<boolean> {
  const ownerKey = process.env.SUPABASE_OWNER_AUTH_KEY?.trim();
  if (!ownerKey) return false;

  const { data, error } = await supabase.auth.signInWithPassword({
    email: getAllowedEmail(),
    password: ownerKey,
  });

  if (error || !data.user || !isAllowedEmail(data.user.email)) {
    return false;
  }

  return true;
}

export function createSignedSessionToken(
  email: string,
  ttlSeconds = 60 * 60 * 24 * 7,
): string {
  const normalized = normalizeEmail(email);
  if (!isAllowedEmail(normalized)) {
    throw new Error('Correo no autorizado para emitir sesión.');
  }

  const payload: TokenPayload = {
    email: normalized,
    userId: LOCAL_USER_ID,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };

  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString(
    'base64url',
  );
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');

  return `${encoded}.${sig}`;
}

export function verifySignedSessionToken(token?: string | null): TokenPayload | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8'),
    ) as TokenPayload;

    if (!parsed.email || !isAllowedEmail(parsed.email)) return null;
    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function getAuthorizedSession(): Promise<SessionCheckResult> {
  if (hasSupabaseConfig()) {
    try {
      const supabase = await createSupabaseServerClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        if (!isAllowedEmail(user.email)) {
          return {
            ok: false,
            status: 403,
            error: 'Acceso restringido: este correo no está autorizado.',
          };
        }
        return {
          ok: true,
          session: {
            userId: user.id,
            email: normalizeEmail(user.email!),
            provider: 'supabase',
          },
        };
      }
    } catch {
      // Continuar con validación de cookie local si corresponde
    }
  }

  const cookieStore = await cookies();
  const localToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (localToken && isLocalTestAuthEnabled()) {
    const payload = verifySignedSessionToken(localToken);
    if (payload) {
      return {
        ok: true,
        session: {
          userId: payload.userId,
          email: payload.email,
          provider: 'local-cookie',
        },
      };
    }
  }

  return {
    ok: false,
    status: 401,
    error: 'Tenés que iniciar sesión para continuar.',
  };
}
