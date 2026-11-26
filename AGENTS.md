# AGENTS.md — FinzApp

Guía operativa para agentes y colaboradores que trabajan en `fabriimagnelli/finapp`.

## Contexto del producto
FinzApp es una PWA web mobile-first de finanzas personales para un único usuario autorizado (`lionelmagnelli@gmail.com`), en **español rioplatense con voseo** y moneda **ARS** con formato **`es-AR`** (`$ 412.300`).

El foco del producto es responder en segundos:
1. Cuánto queda este mes (`ingresos - gastos - cuotas pendientes/pagadas del mes`).
2. Cuánto está comprometido en cuotas para los próximos meses.
3. En qué se va el dinero (categorías, etiquetas, flujo mensual y evolución de saldo).
4. Cómo avanzan las metas de ahorro.

## Comandos principales
- `npm run dev` — servidor de desarrollo Next.js
- `npm run lint` — validación ESLint (`next/core-web-vitals`, `next/typescript`)
- `npm run typecheck` — chequeo estricto de TypeScript (`tsc --noEmit`)
- `npm run test` — tests unitarios y de dominio con Vitest
- `npm run build` — build de producción Next.js
- `npm run test:e2e` — suite E2E con Playwright en viewport iPhone (`390×844`)

## Reglas innegociables de ingeniería
1. **Montos en centavos enteros:** todos los importes monetarios se almacenan y operan en **centavos enteros** (`number` seguro en JS / `bigint` en Postgres), nunca en `float`. Solo se formatean con `Intl.NumberFormat('es-AR')` en la capa de presentación.
2. **Allowlist validada en servidor y RLS:** `lionelmagnelli@gmail.com` es el único correo autorizado. La validación debe ocurrir en el servidor (`src/lib/auth/allowlist.ts`), en los route handlers `/api/*` y en Postgres mediante RLS (`public.is_allowed_user()`). Nunca confiar únicamente en validaciones del cliente.
3. **Sin secretos en código ni git:** jamás commitear `.env.local`, `service_role`, tokens de Supabase/Vercel ni claves privadas.
4. **Sistema de diseño (`DESIGN.md`):**
   - Dirección visual **Fileteado y yerba** + pulcritud táctil de **Apple Wallet / iOS nativo**.
   - Fuentes: `'Bricolage Grotesque'` (local en `public/fonts/`) para display/títulos/cifras y stack de sistema iOS para controles y cuerpo. Todo importe y fecha lleva `tabular-nums`.
   - Temas: **Claro**, **Oscuro** y **Automático** mediante CSS custom properties (`:root` y `[data-theme="dark"]`).
   - Prohibido: kickers/eyebrows encima de encabezados, `border-left`/`border-right` coloreados > `1px`, emojis como íconos de UI, tarjetas anidadas, texto con gradiente o elementos de gamificación (medallas, rachas, confeti).
   - Piso táctil mínimo `>= 44px` en todos los controles interactivos y redundancia de **forma + símbolo + color** en estados.
5. **Integridad documental:** antes de cambiar el esquema SQL o lógica financiera de cuotas, revisar `docs/data-model.md` y mantenerlo sincronizado.
