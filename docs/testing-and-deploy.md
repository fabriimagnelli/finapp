# Testing, PWA y Deploy — FinzApp

## Pruebas automatizadas
1. **Unitarias (`npm run test` — Vitest):**
   - Conversión exacta pesos/centavos y formato `es-AR`.
   - Cálculo de saldos por cuenta incluyendo transferencias y archivado.
   - Validación de transacciones y filtros por fecha, categoría y etiqueta.
   - Cronogramas de cuotas en ambos modos (`equal` y `financed_plus_installment`), deducción de interés y pago de cuota.
   - Reportes (resumen mensual, horizonte 6 meses, categorías, flujo, evolución) y metas de ahorro.
2. **E2E (`npm run test:e2e` — Playwright):**
   - Emulación móvil iPhone (`390×844`).
   - Verificación de bloqueo en servidor (`403`) y UI para un correo fuera de allowlist (`intruso@gmail.com`).
   - Flujo completo: login (`lionelmagnelli@gmail.com`) → crear cuenta → registrar gasto → crear compra en cuotas → comprobar reporte y horizonte de cuotas.

## PWA (iOS Safari)
- `src/app/manifest.ts` define `display: "standalone"`, colores `#0E4D34` / `#EEF3EA` e íconos `192×192` y `512×512`.
- `src/app/layout.tsx` configura `appleWebApp` (`capable: true`, `statusBarStyle: "black-translucent"`) y `apple-touch-icon`.
- `public/sw.js` precachea la shell estática y habilita consulta básica offline.

## Deploy
- Base de datos: migración SQL aplicada en Supabase proyecto `msidppmyabjpvoxihool`.
- Hosting: Vercel conectado a `fabriimagnelli/finapp` con variables de entorno `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `ALLOWED_USER_EMAIL` y `FINZAPP_SESSION_SECRET`.
