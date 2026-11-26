import { redirect } from 'next/navigation';
import { getAuthorizedSession } from '@/lib/auth/session';
import { getRepositoryForSession } from '@/lib/store/repository';
import { DashboardClient } from '@/components/DashboardClient';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const check = await getAuthorizedSession();
  if (!check.ok) {
    redirect('/login');
  }

  const repo = getRepositoryForSession(check.session);
  const initialState = await repo.getState(check.session.userId);

  return (
    <DashboardClient
      userEmail={check.session.email}
      initialState={initialState}
    />
  );
}
