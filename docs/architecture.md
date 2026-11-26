# Arquitectura — FinzApp

## Stack tecnológico
- **Frontend & Backend:** Next.js 15 (App Router, TypeScript estricto) + Tailwind CSS con tokens CSS de `DESIGN.md`.
- **Gráficos:** Recharts en reportes y visualizaciones responsive SVG.
- **Validación:** Zod en entradas de formulario y endpoints `/api/*`.
- **Base de datos y Auth:** Supabase (Postgres 17, Auth Magic Link / OTP, Row Level Security).
- **Testing:** Vitest (dominio y utilidades) + Playwright (E2E móvil `390×844`).
- **Hosting & PWA:** Vercel + Web App Manifest + Service Worker (`public/sw.js`) con caché offline básico.

## Capas de la aplicación
1. **`src/lib/domain/` (lógica pura):** cálculo de saldos de cuentas, validación de transacciones, generación de cronogramas de cuotas y deducción de interés, resúmenes de reportes y progreso de metas. Independiente de I/O para facilitar tests unitarios.
2. **`src/lib/auth/` (seguridad y allowlist):**
   - `isAllowedEmail(email)` verifica en servidor la lista permitida (`ALLOWED_USER_EMAIL`).
   - Sesión basada en Supabase Auth (`@supabase/ssr`) con verificación de correo en `/auth/callback` y cookie de sesión `httpOnly` firmada para entorno de prueba/respaldo verificando siempre la allowlist en servidor.
3. **`src/lib/store/` (persistencia):**
   - Repositorio unificado sobre Supabase Postgres cuando existe usuario autenticado con JWT de Supabase o almacenamiento seguro por usuario en servidor respaldado por cookie/archivo para flujos locales/E2E sin depender de envíos SMTP externos.
   - Caché local en cliente (`localStorage` + Service Worker) para lectura offline en PWA cuando no hay conexión.
4. **`src/app/api/*` (API Routes):** todos los endpoints exigen sesión autenticada y verifican que el correo pertenezca a `lionelmagnelli@gmail.com`, devolviendo `401` o `403` ante accesos no permitidos.
5. **`src/components/` y `src/app/`:** interfaz mobile-first (`390×844` como base y centrada limpia en desktop) con barra inferior fija de 5 destinos (`Inicio`, `Movimientos`, `[+]`, `Reportes`, `Metas`) y hojas modales (`Nuevo movimiento`, `Compra en cuotas`, gestión de `Cuentas` y `Categorías/Etiquetas`).
