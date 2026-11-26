import { redirect } from 'next/navigation';
import { getAuthorizedSession, isLocalTestAuthEnabled } from '@/lib/auth/session';
import { LoginView } from '@/components/LoginView';

export const dynamic = 'force-dynamic';

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; info?: string }>;
}) {
  const session = await getAuthorizedSession();
  if (session.ok) {
    redirect('/');
  }

  const params = await searchParams;
  const errorMap: Record<string, string> = {
    forbidden: 'Acceso restringido: ese correo no pertenece a la cuenta autorizada.',
    auth_failed: 'El enlace venció o ya fue usado. Pedí uno nuevo.',
    missing_code: 'Falta el código de verificación en el enlace.',
  };

  const infoMap: Record<string, string> = {
    use_instant:
      'El enlace se abrió desde otra app o ya venció. Ingresá tu correo acá mismo y tocá «Enviar enlace mágico».',
  };

  return (
    <LoginView
      allowLocalDirect={isLocalTestAuthEnabled()}
      initialError={params.error ? errorMap[params.error] : undefined}
      initialInfo={params.info ? infoMap[params.info] : undefined}
    />
  );
}
