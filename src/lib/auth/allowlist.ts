const DEFAULT_ALLOWED_EMAIL = 'lionelmagnelli@gmail.com';

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function getAllowedEmail(): string {
  const configured = process.env.ALLOWED_USER_EMAIL?.trim().toLowerCase();
  return configured && configured.length > 0 ? configured : DEFAULT_ALLOWED_EMAIL;
}

export function isAllowedEmail(email?: string | null): boolean {
  if (!email) return false;
  return normalizeEmail(email) === getAllowedEmail();
}
