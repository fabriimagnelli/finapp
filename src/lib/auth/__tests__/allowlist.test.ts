import { describe, expect, it } from 'vitest';
import { isAllowedEmail, normalizeEmail } from '../allowlist';
import {
  createSignedSessionToken,
  isSupabaseRateLimitError,
  verifySignedSessionToken,
} from '../session';

describe('Auth allowlist, signed session & rate limit handling', () => {
  it('permite únicamente el correo autorizado (insensible a mayúsculas y espacios)', () => {
    expect(isAllowedEmail('lionelmagnelli@gmail.com')).toBe(true);
    expect(isAllowedEmail('  Lionelmagnelli@Gmail.com ')).toBe(true);
    expect(normalizeEmail(' LIONELMAGNELLI@GMAIL.COM ')).toBe(
      'lionelmagnelli@gmail.com',
    );
  });

  it('rechaza cualquier correo distinto de la allowlist', () => {
    expect(isAllowedEmail('intruso@gmail.com')).toBe(false);
    expect(isAllowedEmail('lionelmagnelli+otro@gmail.com')).toBe(false);
    expect(isAllowedEmail('')).toBe(false);
    expect(isAllowedEmail(null)).toBe(false);
    expect(isAllowedEmail(undefined)).toBe(false);
  });

  it('emite y verifica tokens firmados solo para el correo permitido', () => {
    const token = createSignedSessionToken('lionelmagnelli@gmail.com');
    const payload = verifySignedSessionToken(token);
    expect(payload?.email).toBe('lionelmagnelli@gmail.com');

    expect(() => createSignedSessionToken('intruso@gmail.com')).toThrow();
    expect(verifySignedSessionToken(`${token}tampered`)).toBeNull();
    expect(verifySignedSessionToken('invalid')).toBeNull();
  });

  it('detecta errores de rate limit de Supabase Auth SMTP', () => {
    expect(
      isSupabaseRateLimitError({ status: 429, message: 'email rate limit exceeded' }),
    ).toBe(true);
    expect(
      isSupabaseRateLimitError({
        status: 400,
        message: 'For security purposes, you can only request this after 52 seconds.',
      }),
    ).toBe(true);
    expect(
      isSupabaseRateLimitError({
        code: 'over_email_send_rate_limit',
        message: 'Too many requests',
      }),
    ).toBe(true);
    expect(
      isSupabaseRateLimitError({ status: 400, message: 'Invalid email format' }),
    ).toBe(false);
  });
});
