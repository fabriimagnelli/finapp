# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack
Fijado por el brief del usuario: Next.js (App Router) + TypeScript + Tailwind + shadcn/ui · Recharts · Supabase (Postgres, Auth, RLS; supabase-js o Drizzle) + Zod · deploy en Vercel. PWA agregable a la pantalla de inicio del iPhone (sin APK).

## Users
Un único usuario, dueño de la cuenta permitida (lionelmagnelli@gmail.com), que lleva sus finanzas personales en Argentina. Carga los movimientos cuando puede y se acuerda: a veces en el momento desde el iPhone, a veces días después, cualquier día del mes.

## Product Purpose
Registro de finanzas personales que responde, en segundos: cuánto me queda este mes (lo que entró contra lo gastado), cuánto tengo comprometido en cuotas en los próximos meses, en qué se va la plata y cómo avanzan mis metas de ahorro. Éxito: abrir la app y saber si el mes cierra, contando las cuotas que vienen.

## Positioning
Las compras en cuotas son lo central, no un agregado: cada compra genera su cronograma mensual y cada cuota pendiente cuenta como gasto comprometido del mes en que cae. Hay dos formas de cargarlas: total ÷ N cuotas iguales, o monto financiado + valor de la cuota (el interés se deduce). Una planilla o una app genérica no muestran ese futuro comprometido.

## Operating Context
iPhone, Safari o PWA instalada, en la calle o en casa. Las cargas suelen ser diferidas, así que la fecha pasada tiene que ser fácil de poner. Moneda ARS con formato es-AR ($ 1.234.567,89). Cuentas de tipo efectivo, banco y billetera/app. Vocabulario: movimiento, gasto, ingreso, transferencia, cuenta, categoría, etiqueta, compra en cuotas, "cuota 3 de 12", pendiente o pagada, meta, aporte.

## Capabilities and Constraints
MVP: login por magic link solo para el email permitido (validado en el servidor); cuentas con saldo calculado; movimientos (ingreso, gasto, transferencia) con fecha, monto, nota, categoría y etiquetas; CRUD de categorías y etiquetas, con valores por defecto; compras en cuotas con cronograma (pendiente o pagada); reportes (gasto por categoría, flujo mensual, evolución del saldo, con filtros); metas de ahorro (objetivo, fecha límite, aportes, progreso); PWA (manifest, íconos, meta tags de iOS, offline básico); tema claro, oscuro y automático. Montos en centavos (enteros), RLS por user_id en todas las tablas. Fase 2, fuera de alcance: presupuestos, CSV, multimoneda, recurrentes y recibos.
Sin definir: el voseo en los textos de la interfaz (se infiere voseo rioplatense; confirmar).

## Brand Commitments
Nombre: FinzApp. Nada infantil ni gamificado (sin medallas, rachas ni confeti). No debe verse genérica ni como una plantilla. Todavía no hay logo ni assets de marca.

## Evidence on Hand
No hay datos reales, logo ni íconos. Los mockups usan datos sintéticos, rotulados como ejemplo. No inventar bancos, comercios con marca ni tasas reales.

## Product Principles
1. Primero el mes en curso, con el futuro comprometido a la vista.
2. Cargar un movimiento en pocos toques, también con fecha pasada.
3. Las cuotas son el centro del producto, no un anexo.
4. Números legibles, no una planilla: la jerarquía va antes que la densidad.
5. Seria sin ser fría.

## Accessibility & Inclusion
El hito 8 del brief exige accesibilidad. Objetivo asumido: WCAG 2.2 AA en ambos temas, objetivos táctiles de 44pt o más, respetar zoom y texto grande, y prefers-reduced-motion.
