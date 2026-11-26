import type { AuthorizedSession } from '@/lib/auth/session';
import { localStore } from './local-store';
import { supabaseStore } from './supabase-store';

export function getRepositoryForSession(session: AuthorizedSession) {
  return session.provider === 'supabase' ? supabaseStore : localStore;
}
