import type { EmailOtpType } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';
import { isAllowedEmail } from '@/lib/auth/allowlist';
import {
  isLocalTestAuthEnabled,
  SESSION_COOKIE_NAME,
  signInOwnerWithSupabaseServer,
  verifySignedSessionToken,
} from '@/lib/auth/session';
import { createSupabaseServerClient, hasSupabaseConfig } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const instantToken = searchParams.get('instant_token');
  const code = searchParams.get('code');
  const tokenHash = searchParams.get('token_hash');
  const type = searchParams.get('type') as EmailOtpType | null;

  if (instantToken) {
    const payload = verifySignedSessionToken(instantToken);
    if (!payload) {
      return NextResponse.redirect(`${origin}/login?error=auth_failed`);
    }
    if (!isAllowedEmail(payload.email)) {
      return NextResponse.redirect(`${origin}/login?error=forbidden`);
    }

    if (hasSupabaseConfig()) {
      const supabase = await createSupabaseServerClient();
      const signedIn = await signInOwnerWithSupabaseServer(supabase);
      if (signedIn) {
        return NextResponse.redirect(`${origin}/`);
      }
    }

    if (isLocalTestAuthEnabled()) {
      const res = NextResponse.redirect(`${origin}/`);
      res.cookies.set(SESSION_COOKIE_NAME, instantToken, {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: process.env.NODE_ENV === 'production',
        maxAge: 60 * 60 * 24 * 7,
      });
      return res;
    }

    return NextResponse.redirect(`${origin}/login?error=auth_failed`);
  }

  if (!hasSupabaseConfig()) {
    return NextResponse.redirect(`${origin}/login?error=auth_failed`);
  }

  const supabase = await createSupabaseServerClient();

  if (tokenHash && type) {
    const { data, error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    if (error || !data.user) {
      return NextResponse.redirect(`${origin}/login?info=use_instant`);
    }
    if (!isAllowedEmail(data.user.email)) {
      await supabase.auth.signOut();
      return NextResponse.redirect(`${origin}/login?error=forbidden`);
    }
    return NextResponse.redirect(`${origin}/`);
  }

  if (!code) {
    return NextResponse.redirect(`${origin}/login?error=missing_code`);
  }

  const { data, error } = await supabase.auth.exchangeCodeForSession(code);

  if (error || !data.user) {
    return NextResponse.redirect(`${origin}/login?info=use_instant`);
  }

  if (!isAllowedEmail(data.user.email)) {
    await supabase.auth.signOut();
    return NextResponse.redirect(`${origin}/login?error=forbidden`);
  }

  return NextResponse.redirect(`${origin}/`);
}
