import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'FinzApp — Finanzas personales',
    short_name: 'FinzApp',
    description:
      'Control mensual en ARS, cuotas comprometidas a futuro, reportes y metas de ahorro.',
    start_url: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#EEF3EA',
    theme_color: '#0E4D34',
    lang: 'es-AR',
    icons: [
      {
        src: '/icons/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
