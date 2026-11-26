import { describe, expect, it } from 'vitest';
import { isAllowedEmail, normalizeEmail } from '../allowlist';
import { createSignedSessionToken, verifySignedSessionToken } from '../session';

describe('Auth allowlist & signed session', () => {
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
});
