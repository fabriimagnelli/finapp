import { NextRequest, NextResponse } from 'next/server';
import { getAuthorizedSession, SESSION_COOKIE_NAME } from '@/lib/auth/session';
import { createSupabaseServerClient, hasSupabaseConfig } from '@/lib/supabase/server';

export async function GET() {
  const result = await getAuthorizedSession();
  if (!result.ok) {
    return NextResponse.json({ authenticated: false, error: result.error }, { status: result.status });
  }
  return NextResponse.json({
    authenticated: true,
    email: result.session.email,
    provider: result.session.provider,
  });
}

export async function DELETE(req: NextRequest) {
  if (hasSupabaseConfig()) {
    try {
      const supabase = await createSupabaseServerClient();
      await supabase.auth.signOut();
    } catch {
      // Ignorar si no había sesión Supabase
    }
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.delete(SESSION_COOKIE_NAME);

  // Limpiar explícitamente cualquier cookie de sesión Supabase residual
  for (const cookie of req.cookies.getAll()) {
    if (cookie.name.startsWith('sb-')) {
      res.cookies.set(cookie.name, '', {
        path: '/',
        maxAge: 0,
      });
    }
  }

  return res;
}
