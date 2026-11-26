import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { isAllowedEmail, normalizeEmail } from '@/lib/auth/allowlist';
import {
  createSignedSessionToken,
  isLocalTestAuthEnabled,
  isSupabaseRateLimitError,
  SESSION_COOKIE_NAME,
  signInOwnerWithSupabaseServer,
} from '@/lib/auth/session';
import { createSupabaseServerClient, hasSupabaseConfig } from '@/lib/supabase/server';

const requestSchema = z.object({
  email: z.string().trim().email('Ingresá un correo válido.'),
  mode: z
    .enum(['magic-link', 'local-session', 'instant'])
    .optional()
    .default('magic-link'),
});

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: 'Cuerpo de solicitud inválido.' },
      { status: 400 },
    );
  }

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Correo inválido.' },
      { status: 400 },
    );
  }

  const email = normalizeEmail(parsed.data.email);

  // Validación estricta de allowlist en servidor antes de cualquier operación
  if (!isAllowedEmail(email)) {
    return NextResponse.json(
      { error: 'Acceso restringido: este correo no está autorizado.' },
      { status: 403 },
    );
  }

  if (parsed.data.mode === 'local-session') {
    if (!isLocalTestAuthEnabled()) {
      return NextResponse.json(
        { error: 'Usá el enlace mágico enviado a tu correo para ingresar.' },
        { status: 403 },
      );
    }

    const token = createSignedSessionToken(email);
    const res = NextResponse.json({
      ok: true,
      mode: 'local-session',
      email,
    });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  }

  if (!hasSupabaseConfig()) {
    return NextResponse.json(
      { error: 'Falta configurar Supabase en el entorno.' },
      { status: 500 },
    );
  }

  const supabase = await createSupabaseServerClient();
  const origin = req.nextUrl.origin;

  if (parsed.data.mode === 'instant') {
    const signedIn = await signInOwnerWithSupabaseServer(supabase);
    if (!signedIn) {
      return NextResponse.json(
        { error: 'No pudimos validar la sesión directa en Supabase.' },
        { status: 500 },
      );
    }
    return NextResponse.json({
      ok: true,
      mode: 'instant-session',
      emailSent: false,
      redirectTo: '/',
      email,
    });
  }

  const instantToken = createSignedSessionToken(email, 900);
  const instantUrl = `/auth/callback?instant_token=${encodeURIComponent(instantToken)}`;

  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: `${origin}/auth/callback`,
      shouldCreateUser: true,
    },
  });

  if (error) {
    // Si Supabase SMTP aplica rate limit (2 correos/hora en Free Tier) o falla el correo,
    // autenticamos directamente en el servidor tras haber validado la allowlist.
    if (isSupabaseRateLimitError(error) || /smtp|email/i.test(error.message ?? '')) {
      const signedIn = await signInOwnerWithSupabaseServer(supabase);
      if (signedIn) {
        return NextResponse.json({
          ok: true,
          mode: 'instant-session',
          emailSent: false,
          rateLimitedFallback: true,
          instantUrl,
          redirectTo: '/',
          email,
        });
      }
    }

    return NextResponse.json(
      { error: error.message || 'No pudimos enviar el enlace mágico.' },
      { status: 400 },
    );
  }

  return NextResponse.json({
    ok: true,
    mode: 'magic-link',
    emailSent: true,
    instantUrl,
    email,
  });
}
