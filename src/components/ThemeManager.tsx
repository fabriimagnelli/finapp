'use client';

import { useEffect, useState } from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';

export type ThemePreference = 'auto' | 'light' | 'dark';

function applyThemePreference(pref: ThemePreference) {
  const prefersDark =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;
  const resolved = pref === 'auto' ? (prefersDark ? 'dark' : 'light') : pref;
  document.documentElement.setAttribute('data-theme', resolved);
}

export function ThemeToggle({ variant = 'hero' }: { variant?: 'hero' | 'surface' }) {
  const [pref, setPref] = useState<ThemePreference>('auto');

  useEffect(() => {
    const saved = (localStorage.getItem('finzapp-theme') as ThemePreference | null) || 'auto';
    setPref(saved);
    applyThemePreference(saved);

    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => {
      const current = (localStorage.getItem('finzapp-theme') as ThemePreference | null) || 'auto';
      if (current === 'auto') applyThemePreference('auto');
    };
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  const cycle = () => {
    const next: ThemePreference =
      pref === 'auto' ? 'light' : pref === 'light' ? 'dark' : 'auto';
    setPref(next);
    localStorage.setItem('finzapp-theme', next);
    applyThemePreference(next);
  };

  const label = pref === 'auto' ? 'Auto' : pref === 'light' ? 'Claro' : 'Oscuro';
  const Icon = pref === 'auto' ? Monitor : pref === 'light' ? Sun : Moon;

  return (
    <button
      type="button"
      onClick={cycle}
      aria-label={`Cambiar tema (actual: ${label})`}
      className={
        variant === 'hero'
          ? 'min-h-[44px] px-3 rounded-full border border-gold/45 bg-white/10 text-hero-ink text-xs font-semibold inline-flex items-center gap-1.5 transition hover:bg-white/15'
          : 'min-h-[44px] px-3 rounded-full border border-border bg-surface text-ink text-xs font-semibold inline-flex items-center gap-1.5'
      }
    >
      <Icon className="w-4 h-4" strokeWidth={2} />
      <span>{label}</span>
    </button>
  );
}
