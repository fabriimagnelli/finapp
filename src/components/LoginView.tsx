'use client';

import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Info, Lock, Mail } from 'lucide-react';
import { ThemeToggle } from './ThemeManager';

interface LoginViewProps {
  allowLocalDirect: boolean;
  initialError?: string;
  initialInfo?: string;
}

export function LoginView({
  allowLocalDirect,
  initialError,
  initialInfo,
}: LoginViewProps) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [instantUrl, setInstantUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(initialError ?? null);
  const [infoMsg, setInfoMsg] = useState<string | null>(initialInfo ?? null);

  async function handleSubmit(mode: 'magic-link' | 'local-session') {
    setErrorMsg(null);
    setInfoMsg(null);
    setSentTo(null);
    setInstantUrl(null);
    setLoading(true);
    try {
      const res = await fetch('/api/auth/magic-link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, mode }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        email?: string;
        mode?: string;
        instantUrl?: string;
        redirectTo?: string;
      };

      if (!res.ok) {
        setErrorMsg(data.error ?? 'No se pudo iniciar sesión.');
        return;
      }

      if (data.mode === 'local-session' || data.mode === 'instant-session') {
        window.location.assign(data.redirectTo ?? '/');
        return;
      }

      setSentTo(data.email ?? email);
      setInstantUrl(data.instantUrl ?? null);
    } catch {
      setErrorMsg('No pudimos conectarnos con el servidor. Intentá de nuevo.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-bg text-ink flex flex-col items-center">
      <div className="w-full max-w-[440px] min-h-screen bg-bg flex flex-col">
        <header className="hero-surface bg-hero-bg text-hero-ink px-5 pt-8 pb-6 border-b-4 border-gold">
          <div className="flex items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 font-display font-extrabold text-lg tracking-tight">
              <span className="w-7 h-7 rounded-lg bg-gold text-[#10241A] inline-flex items-center justify-center font-extrabold text-base">
                F
              </span>
              <span>FinzApp</span>
            </div>
            <ThemeToggle variant="hero" />
          </div>
          <h1 className="mt-4 font-display font-extrabold text-[28px] leading-tight tracking-tight">
            Ingresá con tu correo
          </h1>
          <p className="mt-1.5 text-sm text-hero-muted">
            Te enviamos un enlace mágico. Sin contraseñas ni pasos extra.
          </p>
        </header>

        <section className="p-5 flex flex-col gap-4 flex-1">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSubmit('magic-link');
            }}
            className="bg-surface border border-border rounded-[14px] p-4 shadow-[var(--shadow-card)] flex flex-col gap-3"
          >
            <label className="flex flex-col gap-1.5 text-xs font-bold text-ink-muted">
              Correo autorizado
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="lionelmagnelli@gmail.com"
                autoComplete="email"
                className="w-full min-h-[46px] px-3.5 py-2.5 rounded-[11px] border-[1.5px] border-border bg-surface text-ink text-[15px] font-medium placeholder:text-ink-muted"
              />
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-hero-bg text-hero-ink font-display font-bold text-[15.5px] inline-flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <Mail className="w-4 h-4" />
              <span>{loading ? 'Enviando...' : 'Enviar enlace mágico'}</span>
            </button>

            {allowLocalDirect && (
              <button
                type="button"
                disabled={loading}
                onClick={() => void handleSubmit('local-session')}
                className="w-full min-h-[44px] px-4 py-2 rounded-xl border border-border-strong bg-surface-subtle text-ink font-semibold text-sm inline-flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <span>Entrar directo (sesión local de prueba)</span>
              </button>
            )}
          </form>

          {infoMsg && (
            <div
              role="status"
              className="bg-gold-soft border border-gold-ink rounded-[14px] p-3.5 flex items-start gap-2.5"
            >
              <Info className="w-5 h-5 text-gold-ink shrink-0 mt-0.5" />
              <p className="text-[13px] text-ink font-medium">{infoMsg}</p>
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="bg-crimson-soft border border-crimson rounded-[14px] p-3.5 flex items-start gap-2.5"
            >
              <AlertTriangle className="w-5 h-5 text-crimson-ink shrink-0 mt-0.5" />
              <div>
                <strong className="block text-sm font-bold text-crimson-ink">
                  No se pudo autorizar el acceso
                </strong>
                <p className="text-[13px] text-ink mt-0.5">{errorMsg}</p>
              </div>
            </div>
          )}

          {sentTo && (
            <div
              role="status"
              className="bg-positive-soft border border-positive rounded-[14px] p-4 flex flex-col gap-3"
            >
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-positive shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-sm font-bold text-ink">
                    Te enviamos el enlace a tu correo
                  </strong>
                  <span className="block text-[13px] text-ink-muted mt-0.5">
                    Revisá {sentTo} o tocá el botón debajo para abrir la sesión en este dispositivo.
                  </span>
                </div>
              </div>
              {instantUrl && (
                <button
                  type="button"
                  onClick={() => window.location.assign(instantUrl)}
                  className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-hero-bg text-hero-ink font-display font-bold text-sm"
                >
                  Abrir enlace mágico ahora
                </button>
              )}
            </div>
          )}

          <div className="flex items-center gap-2 text-xs text-ink-muted px-1 mt-auto pb-4">
            <Lock className="w-4 h-4 shrink-0" />
            <span>
              Acceso restringido: el servidor valida el correo permitido antes de crear la sesión.
            </span>
          </div>
        </section>
      </div>
    </main>
  );
}
