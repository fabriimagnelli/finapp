---
name: FinzApp
description: Finanzas personales mobile-first (iPhone 390×844, temas claro y oscuro) con identidad verde yerba y filete oro sobre estructura táctil iOS.
colors:
  hero-bg: "#0E4D34"
  hero-ink: "#F6EFD2"
  hero-muted: "#CBE0D2"
  hero-shadow: "#062A1C"
  positive: "#0D6B43"
  positive-soft: "#E1F3EA"
  positive-on: "#FFFFFF"
  gold: "#E9B62A"
  gold-soft: "#FDF4D7"
  gold-ink: "#7A5800"
  gold-graphic: "#9A6E00"
  gold-on: "#10241A"
  gold-stripe: "#F7DC88"
  crimson: "#C8322B"
  crimson-btn: "#C8322B"
  crimson-soft: "#FCEAE9"
  crimson-ink: "#A6211B"
  crimson-on: "#FFFFFF"
  crimson-shadow: "#B92B25"
  bg: "#EEF3EA"
  surface: "#FFFFFF"
  surface-subtle: "#F5F8F3"
  ink: "#10241A"
  ink-muted: "#3C5647"
  border: "#C8D5C5"
  border-strong: "#173526"
  scrim: "rgba(10, 26, 17, 0.56)"
  hero-bg-dark: "#0B3B28"
  hero-muted-dark: "#B9D5C3"
  hero-shadow-dark: "#041A11"
  positive-dark: "#52D69A"
  positive-soft-dark: "#123324"
  positive-on-dark: "#09140E"
  gold-dark: "#F0C446"
  gold-soft-dark: "#2B240E"
  gold-ink-dark: "#F5CE5E"
  gold-graphic-dark: "#F0C446"
  gold-on-dark: "#09140E"
  gold-stripe-dark: "#806417"
  crimson-dark: "#E8524A"
  crimson-soft-dark: "#2F1514"
  crimson-ink-dark: "#F37B75"
  crimson-shadow-dark: "#99221C"
  bg-dark: "#09140E"
  surface-dark: "#12231A"
  surface-subtle-dark: "#182E22"
  ink-dark: "#EEF4EE"
  ink-muted-dark: "#A4BFB0"
  border-dark: "#254333"
  border-strong-dark: "#46765C"
  scrim-dark: "rgba(3, 8, 5, 0.72)"
typography:
  display:
    fontFamily: "'Bricolage Grotesque', system-ui, -apple-system, sans-serif"
    fontSize: "50px"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.03em"
    fontFeature: "tabular-nums"
  headline:
    fontFamily: "'Bricolage Grotesque', system-ui, -apple-system, sans-serif"
    fontSize: "24px"
    fontWeight: 800
    lineHeight: 1.15
    letterSpacing: "-0.025em"
  title:
    fontFamily: "'Bricolage Grotesque', system-ui, -apple-system, sans-serif"
    fontSize: "16px"
    fontWeight: 800
    letterSpacing: "-0.01em"
  body:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.4
  label:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', system-ui, sans-serif"
    fontSize: "12.5px"
    fontWeight: 700
rounded:
  2xs: "2px"
  xs: "4px"
  sm: "9px"
  control: "11px"
  md: "12px"
  lg: "14px"
  sheet: "24px"
  pill: "999px"
  full: "50%"
spacing:
  3xs: "3px"
  2xs: "4px"
  xs: "6px"
  sm: "8px"
  md: "12px"
  surface: "14px"
  lg: "16px"
  screen-x: "18px"
  xl: "24px"
components:
  button-primary:
    backgroundColor: "{colors.hero-bg}"
    textColor: "{colors.hero-ink}"
    rounded: "{rounded.md}"
    padding: "11px 16px"
    height: "46px"
    width: "100%"
  button-primary-crimson:
    backgroundColor: "{colors.crimson-btn}"
    textColor: "{colors.crimson-on}"
    rounded: "{rounded.md}"
    padding: "11px 16px"
    height: "46px"
    width: "100%"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "9px 14px"
    height: "44px"
  button-inline:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "8px 13px"
    height: "44px"
  pill-button:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "8px 13px"
    height: "44px"
  tab-plus:
    backgroundColor: "{colors.crimson-btn}"
    textColor: "{colors.crimson-on}"
    rounded: "{rounded.full}"
    width: "52px"
    height: "52px"
  input-box:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    padding: "10px 13px"
    height: "46px"
    width: "100%"
  search-bar:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "0 12px"
    height: "44px"
  chip:
    backgroundColor: "{colors.surface-subtle}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "6px 12px"
    height: "44px"
  chip-active:
    backgroundColor: "{colors.gold}"
    textColor: "{colors.gold-on}"
    rounded: "{rounded.pill}"
    padding: "6px 12px"
    height: "44px"
  date-pill-active:
    backgroundColor: "{colors.hero-bg}"
    textColor: "{colors.hero-ink}"
    rounded: "{rounded.pill}"
    padding: "8px 11px"
    height: "44px"
  card-surface:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "14px"
  hero-panel:
    backgroundColor: "{colors.hero-bg}"
    textColor: "{colors.hero-ink}"
    padding: "2px 18px 14px"
  tab-bar:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink-muted}"
    padding: "6px 8px 18px"
    height: "80px"
---

# Design System: FinzApp

## Overview

**Creative North Star: "Fileteado y yerba sobre iOS táctil"**

FinzApp combina la cercanía visual de un envase de yerba mate y el fileteado porteño con la claridad estructural de iOS y Apple Wallet. Un panel superior verde yerba rematado por un doble filete dorado concentra en un único importe monumental cuánto queda disponible en el mes en curso (`Te quedan este mes`), mientras debajo despliega el horizonte de cuotas futuras, los saldos por cuenta y los últimos movimientos sobre papel mate cálido en tema claro (`:root`) o tinta nocturna de bosque en tema oscuro (`[data-theme="dark"]`).

La experiencia está pensada para operar con una sola mano en un viewport mobile-first (`390×844`) dentro de Safari o PWA instalada en iPhone, sin medallas, rachas ni estética genérica de plantilla bancaria. Cada cifra monetaria se alinea con numerales tabulares (`tabular-nums`) y formato argentino (`es-AR`), cada interacción principal garantiza un área táctil de `44px` o superior, y ningún estado financiero depende únicamente del color: siempre combina relleno, trazo de borde (sólido o punteado) y símbolo tipográfico o ícono SVG.

**Key Characteristics:**
- Jerarquía mensual en un solo número monumental (`50px`, `Bricolage Grotesque` `800`) dentro del panel verde yerba con doble filete oro.
- Paleta completa en tema claro (`:root`) y tema oscuro (`[data-theme="dark"]`) optimizada para lectura diurna y nocturna.
- Cinta temporal horizontal de 6 meses (`Cuotas que vienen`) estrictamente de izquierda a derecha, con distinción por relleno y borde entre confirmadas, proyectadas y críticas.
- Arquitectura táctil estilo iOS: listas agrupadas con divisores internos de `1px`, hojas modales emergentes con tirador (`sheet-grabber`) y barra inferior de 5 destinos con botón central circular punzó (`52px`).
- Codificación redundante de estados mediante forma, trazo y símbolo (`check`, `clock`, `alert`, prefijos `+` y `−`), nunca por color aislado.

## Colors

Sistema cromático de dos temas definido por variables CSS en `:root` (tema claro) y `[data-theme="dark"]` (tema oscuro), construido alrededor del verde yerba estructural, el oro filete para compromisos y foco, y el rojo punzó para captura y alertas críticas.

### Primary
- **Yerba Hero (`hero-bg`)** (`#0E4D34` claro / `hero-bg-dark` `#0B3B28` oscuro): Fondo del panel de saldo mensual en Inicio, cabecera de Login y respaldo superior de hojas modales; también actúa como relleno activo en `.date-pill.is-active`, barra de progreso `.goal-progress-fill` en tema claro, barra de categoría y botón primario `.btn-primary`.
- **Marfil Filete (`hero-ink`)** (`#F6EFD2` invariante en ambos temas): Texto principal, marca y cifra monumental sobre `--hero-bg`.
- **Menta Suave Hero (`hero-muted`)** (`#CBE0D2` claro / `hero-muted-dark` `#B9D5C3` oscuro): Subtítulos y etiquetas secundarias sobre el fondo verde yerba (`.hero-subline`, `.hero-stat span`, `.sheet-peek`, `.login-hero p`).
- **Sombra Yerba Profunda (`hero-shadow`)** (`#062A1C` claro / `hero-shadow-dark` `#041A11` oscuro): Segundo plano de profundidad en la sombra tipográfica fileteada de `.hero-amount`.
- **Verde Positivo (`positive`)** (`#0D6B43` claro / `positive-dark` `#52D69A` oscuro): Ingresos (`+ $ ...`), estado pagado en cuotas (`.status-badge--paid`, `.plan-seg.is-paid`), barras de ingresos en reportes y porcentajes/barras de metas (en tema oscuro rellena `.goal-progress-fill`).
- **Verde Positivo Suave y Texto (`positive-soft`, `positive-on`)** (`#E1F3EA` / `#FFFFFF` claro; `positive-soft-dark` `#123324` / `positive-on-dark` `#09140E` oscuro): Fondo suave de confirmación en `.sent-box` y `.status-badge--paid`, más contraste sobre rellenos positivos.

### Secondary
- **Oro Filete (`gold`)** (`#E9B62A` claro / `gold-dark` `#F0C446` oscuro): Doble línea fileteada bajo `.hero-panel`, filete de `.login-hero` y `.sheet-card`, borde de `.tab-plus` (`3px`), badge de marca `.brand-badge`, barras confirmadas en `.ribbon-bar`, chip activo (`.chip.is-active`), indicador activo de `.tab-bar`, foco sobre superficies hero y fondo de `::selection`.
- **Oro Suave (`gold-soft`)** (`#FDF4D7` claro / `gold-soft-dark` `#2B240E` oscuro): Fondo de barras proyectadas (`.ribbon-bar--projected`), bloques pendientes (`.plan-seg`), badges pendientes (`.status-badge--pending`) y tarjeta de cálculo de cuotas (`.calc-summary`).
- **Oro Tinta (`gold-ink`)** (`#7A5800` claro / `gold-ink-dark` `#F5CE5E` oscuro): Texto y borde discontinuo de elementos proyectados o pendientes con contraste legible sobre `--gold-soft`.
- **Oro Gráfico (`gold-graphic`)** (`#9A6E00` claro / `gold-graphic-dark` `#F0C446` oscuro): Trazos gráficos y anillo global de enfoque `:focus-visible` y `.search-bar:focus-within`.
- **Texto sobre Oro (`gold-on`)** (`#10241A` claro / `gold-on-dark` `#09140E` oscuro): Color de texto sobre `.chip.is-active` (`.brand-badge` y `::selection` usan `#10241A`).
- **Oro Rayado Reservado (`gold-stripe`)** (`#F7DC88` claro / `gold-stripe-dark` `#806417` oscuro): Token declarado en `:root` y `[data-theme="dark"]` para tramas doradas, actualmente sin uso directo en selectores de `styles.css`.

### Tertiary
- **Punzó (`crimson`)** (`#C8322B` claro / `crimson-dark` `#E8524A` oscuro): Barra de mes crítico (`.ribbon-bar--alert`), borde de `.alert-banner` y `.interest-pill`, barras de egresos en reportes, punto final de evolución del saldo y `caret-color` de entradas de texto.
- **Punzó Botón (`crimson-btn`)** (`#C8322B` invariante en ambos temas): Relleno del botón flotante central `.tab-plus` y del botón primario de registro de gasto (`.btn-primary--crimson`).
- **Punzó Tinta y Texto (`crimson-ink`, `crimson-on`)** (`#A6211B` / `#FFFFFF` claro; `crimson-ink-dark` `#F37B75` / `#FFFFFF` invariante oscuro): Texto de alerta crítica (`.alert-banner strong`, `.interest-pill`, `.text-link-btn` "Cancelar", etiquetas críticas en `.ribbon-col`) y texto blanco sobre `--crimson-btn`.
- **Punzó Suave y Sombra (`crimson-soft`, `crimson-shadow`)** (`#FCEAE9` / `#B92B25` claro; `crimson-soft-dark` `#2F1514` / `crimson-shadow-dark` `#99221C` oscuro): Fondo de `.alert-banner`, `.interest-pill` y `.status-badge--alert`, más la primera capa de `text-shadow` en `.hero-amount`.

### Neutral
- **Papel Mate / Tinta Nocturna (`bg`)** (`#EEF3EA` claro / `bg-dark` `#09140E` oscuro): Fondo general del viewport dentro de `.phone-frame` y fondo base de `.sheet-card`.
- **Superficie Elevada (`surface`)** (`#FFFFFF` claro / `surface-dark` `#12231A` oscuro): Tarjetas `.surface-box`, `.goal-card`, `.account-tile`, `.grouped-list`, `.tab-bar`, `.input-box`, `.search-bar`, `.amount-entry`, `.btn-secondary`, `.btn-inline`, `.pill-btn`, `.seg-btn.is-active` y `.empty-state`.
- **Superficie Sutil (`surface-subtle`)** (`#F5F8F3` claro / `surface-subtle-dark` `#182E22` oscuro): Fondo de pistas de progreso (`.bar-track`, `.goal-progress-track`), contenedor `.segmented`, chips en reposo (`.chip`) y contenedores `.cat-icon`.
- **Tinta Principal (`ink`)** (`#10241A` claro / `ink-dark` `#EEF4EE` oscuro): Títulos, montos generales (incluidos gastos negativos `.amount-neg`), valores de formulario y texto activo en navegación.
- **Tinta Atenuada (`ink-muted`)** (`#3C5647` claro / `ink-muted-dark` `#A4BFB0` oscuro): Metadatos, subtítulos de fila, etiquetas de campo, meses no críticos e ítems de barra inferior en reposo.
- **Borde y Borde Fuerte (`border`, `border-strong`)** (`#C8D5C5` / `#173526` claro; `border-dark` `#254333` / `border-strong-dark` `#46765C` oscuro): Contornos de `1px`–`1.5px` y divisores internos en listas agrupadas; `--border-strong` refuerza barras confirmadas, chips activos, `.btn-inline` y el borde discontinuo de `.empty-state`.
- **Velo Modal (`scrim`)** (`rgba(10, 26, 17, 0.56)` claro / `scrim-dark` `rgba(3, 8, 5, 0.72)` oscuro): Token declarado en `:root` y `[data-theme="dark"]` para superposiciones oscurecidas (las pantallas modales actuales apoyan sobre `.sheet-backdrop` con `--hero-bg`).

*(Nota de soporte de revisión: el tablero comparativo de mockups define además `--board-bg: #E3EAE0`, `--board-surface: #F7FAF5`, `--board-ink: #10241A`, `--board-muted: #3A5445` y `--board-border: #C2D0BE`, exclusivos del lienzo externo y ajenos a la app).*

### Named Rules
**The Un-Misted Yerba Anchor Rule.** El verde yerba (`--hero-bg`) ancla únicamente el encabezado de saldo mensual, el acceso y el fondo de hojas modales; las tarjetas de contenido permanecen sobre `--surface` para sostener contraste y separación tonal.

**The Punzó Restraint Rule.** El rojo punzó (`--crimson` / `--crimson-btn`) queda reservado para disparadores de captura (`+` y guardar gasto), meses de cuota críticos, banners de alerta y píldoras de interés deducido; los egresos cotidianos en listas usan `--ink` con signo `−`.

## Typography

**Display Font:** `'Bricolage Grotesque'`, autohospedada en WOFF2 (`bricolage-latin.woff2` y `bricolage-latin-ext.woff2`, pesos variables `400 800`, `font-display: swap`), con respaldo `system-ui, -apple-system, sans-serif`.
**Body Font:** `-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', system-ui, sans-serif` (`--font-ui`).
**Tabular Figures:** Clase utilitaria `.tabular` (`font-variant-numeric: tabular-nums`) obligatoria en montos, fechas, porcentajes, horas y conteos de cuotas.

**Character:** `Bricolage Grotesque` aporta expresividad porteña y peso gráfico en titulares y cifras clave, mientras la sans nativa de iOS asegura lectura instantánea en listas densas de movimientos y controles compactos.

### Hierarchy
- **Display** (`800`, `50px`, line-height `1`, tracking `-0.03em`, `Bricolage Grotesque`): Cifra principal del mes en `.hero-amount` (signo `$` reducido en `<small>` a `26px`). En hojas de carga, `.amount-entry strong` escala a `34px` (`800`, tracking `-0.03em`).
- **Headline** (`800`, `24px`, line-height `1.15`, tracking `-0.025em`, `Bricolage Grotesque`): Encabezado de pantalla en `.page-head h2` (`21px` en detalle de cuotas; `28px`, line-height `1.1` en `.login-hero h2`; `22px` en `.sheet-head h2`).
- **Title** (`800`/`700`, `16px`, tracking `-0.01em`, `Bricolage Grotesque`): Títulos de sección `.sec-title`, junto con `.hero-heading` (`18px`, `700`, color `--gold`), `.brand-lockup` (`17px`, `800`, `-0.02em`), `.goal-head h3` (`16.5px`, `800`) y `.btn-primary` (`15.5px`, `700`).
- **Body** (`400`–`700`, `14px`–`15px`, line-height `1.4`, `--font-ui`): Texto base (`15px`), `.input-box` (`15px`, `500`), filas `.row-title` (`14px`, `600`), importes `.row-amount` (`14px`, `700`), valores `.form-row-v` (`14px`, `700`) y totales `.hero-stat strong` / `.calc-line strong` (`14.5px`, `700`).
- **Label** (`600`–`700`, `11px`–`13.5px`, `--font-ui`): Etiquetas secundarias (`13px`–`13.5px` en `.hero-subline`, `.form-row-k`, `.btn-secondary`), controles (`12.5px` en `.sec-meta`, `.field-label`, `.pill-btn`, `.seg-btn`, `.chip`, `.btn-inline`, `.day-label`), microtextos (`12px` en `.date-pill`, `.account-top`, `.row-sub`, `.goal-due`), indicadores (`11.5px` en `.status-badge`, `.interest-pill`, `.ribbon-val`, `.ribbon-mo` en mayúsculas, `.ribbon-legend`) y pestañas `.tab-item` (`11px`, `600` en reposo y `700` activo).

### Named Rules
**The Tabular Money Rule.** Todo peso (`$ 412.300`), porcentaje (`+12,1 %`, `63 %`), fecha numérica y contador de cuotas debe usar `font-variant-numeric: tabular-nums` (`.tabular`) con separador de miles por punto y decimal por coma (`es-AR`).

**The One-Hero Shadow Rule.** La sombra tipográfica doble desplazada (`2px 2px 0 var(--crimson-shadow), 4px 4px 0 var(--hero-shadow)`) se aplica exclusivamente sobre `.hero-amount` y nunca sobre títulos secundarios, botones ni contenedores.

## Layout

La arquitectura está calibrada para un lienzo móvil de `390px × 844px` (`.phone-frame`, adaptable con `width: 100%; max-width: 390px` por debajo de `900px`). Cada pantalla se organiza en una barra de estado discreta (`.ios-status`, `min-height: 44px`, padding `12px 22px 10px`), una cabecera superior (`.app-topbar` o `.page-head`, padding horizontal `18px`), un cuerpo desplazable (`.phone-body`) con `92px` de margen inferior para despejar la barra de navegación fija (`.tab-bar` de `80px` + botón flotante `.tab-plus` elevado `-18px`), o `24px` en pantallas sin barra inferior (`.phone-body--no-tab`).

El contenido apilado (`.stack`) usa un padding de `14px 16px 0` y un ritmo vertical de `12px` (`16px` en `.login-wrap`). Los bloques internos emplean grillas fijas según función: `3` columnas iguales en `.hero-breakdown` y `.accounts-grid` (`gap: 8px`), `6` columnas en `.ribbon-chart` (`gap: 5px`, altura de pista `58px`), `12` columnas en `.plan-segments` (`gap: 4px`), `4` columnas en `.segmented` y `2` columnas en `.segmented--two` (`gap: 3px`, padding `3px`). Debajo de `899px`, `.account-bal` ajusta su cuerpo de `13.5px` a `12.5px` para evitar cortes en tres columnas.

### Named Rules
**The 44px Touch Floor Rule.** Todos los controles interactivos del sistema garantizan una altura táctil mínima igual o superior a `44px`: `.tab-plus` (`52px × 52px`), `.list-row` (`48px`), `.btn-primary` e `.input-box` (`46px`), y `.tab-item`, `.pill-btn`, `.btn-secondary`, `.btn-inline`, `.text-link-btn`, `.seg-btn`, `.date-pill`, `.chip` y `.search-bar` (`44px`).

**The Left-to-Right Installment Horizon Rule.** La cinta de cuotas futuras (`Cuotas que vienen`) se lee siempre en orden cronológico estricto de izquierda a derecha sobre 6 meses visibles desde el primer viewport de Inicio.

## Elevation & Depth

El sistema utiliza una profundidad híbrida de bajo relieve: las superficies se separan del fondo mediante cambio tonal (`--surface` sobre `--bg`), borde perimetral continuo de `1px` (`--border`) y una sombra ambiente sutil (`--shadow-card`), mientras la jerarquía arquitectónica entre zonas se marca con filetes horizontales dorados (`2px`–`4px`) y superposición física de hojas modales (`sheet-card` emergiendo sobre `--hero-bg`).

### Shadow Vocabulary
- **Card Ambient (`--shadow-card`):** `box-shadow: 0 2px 8px rgba(16, 36, 26, 0.06)` en `:root` y `0 2px 10px rgba(0, 0, 0, 0.24)` en `[data-theme="dark"]`. Aplicada a `.surface-box`, `.account-tile`, `.grouped-list` y `.goal-card`.
- **Floating Capture CTA (`.tab-plus`):** `box-shadow: 0 4px 12px rgba(0, 0, 0, 0.22)` acompañada de elevación negativa (`margin-top: -18px`) y aro dorado de `3px solid var(--gold)`.
- **Active Segment Pill (`.seg-btn.is-active`):** `box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12)` sobre la pista `.segmented`.
- **Hero Filete Lettering (`.hero-amount`):** `text-shadow: 2px 2px 0 var(--crimson-shadow), 4px 4px 0 var(--hero-shadow)`. Único acento desplazado sin desenfoque del sistema, restringido a la cifra balance principal.

### Named Rules
**The Soft-Surface / Hard-Lettering Rule.** Las tarjetas y controles usan exclusivamente sombras difusas suaves (`--shadow-card`, `.tab-plus`, `.seg-btn.is-active`) y bordes de `1px`–`1.5px`; las sombras duras desplazadas pertenecen únicamente a la tipografía monumental `.hero-amount`, y la separación estructural del hero usa filetes horizontales en oro (`4px` inferior más `2px` en `::after` a `-9px`).

## Shapes

Las formas combinan esquinas suavizadas de escuela iOS con reglas semánticas de contorno para estados:
- **Contenedores y hojas:** `.sheet-card` redondea sus esquinas superiores en `24px 24px 0 0` con tirador pill (`.sheet-grabber`, `38px × 4.5px`, radio `99px`). Las tarjetas principales (`.surface-box`, `.grouped-list`, `.goal-card`, `.sent-box`, `.amount-entry`, `.empty-state`) usan `14px`; `.calc-summary` y `.alert-banner` usan `13px`; `.account-tile`, `.btn-primary` y `.search-bar` usan `12px`.
- **Controles e íconos:** `.input-box`, `.btn-secondary` y `.segmented` usan `11px`; `.cat-icon` y `.btn-inline` usan `9px`; `.seg-btn` usa `8px`; `.brand-badge` usa `7px`.
- **Píldoras, barras y círculos:** `.pill-btn`, `.chip`, `.date-pill`, `.status-badge` e `.interest-pill` usan `999px` (pistas de progreso y scrollbars `99px`); `.tab-plus` es circular (`50%`); las barras verticales de `.ribbon-bar` redondean solo la cima (`4px 4px 0 0`), los bloques `.plan-seg` usan `3px` y las muestras `.swatch-box` e indicador activo `.tab-item.is-active::after` usan `2px`.

### Named Rules
**The Forma + Símbolo State Rule.** Todo estado financiero o de progreso combina color con trazo y símbolo: los estados confirmados o pagados emplean relleno sólido y borde continuo (`1px solid var(--positive)` o `1.5px solid var(--border-strong)`) más tilde `check`; los estados pendientes o proyectados emplean relleno suave (`--gold-soft`) con borde discontinuo (`1px–2px dashed var(--gold-ink)`) más ícono `clock`; y los estados críticos emplean borde y relleno punzó con ícono `alert` o etiqueta numérica explícita.

## Components

### Buttons
- **Primary (`btn-primary` & `btn-primary--crimson`):** Ancho completo (`100%`), altura mínima `46px`, padding `11px 16px`, radio `12px`, `Bricolage Grotesque` `15.5px` `700`. Por defecto usa `--hero-bg` / `--hero-ink`; la variante de registro de gasto (`--crimson-btn` / `--crimson-on`) señala acción de débito inmediata.
- **Floating Tab Action (`tab-plus`):** Botón circular `52px × 52px` (`border-radius: 50%`) centrado en la barra inferior con relleno `--crimson-btn`, ícono `+` blanco de trazo `2.4`, borde `3px solid var(--gold)`, `margin-top: -18px` y sombra `0 4px 12px rgba(0, 0, 0, 0.22)`.
- **Secondary & Inline (`btn-secondary`, `btn-inline`):** Altura mínima `44px`, fondo `--surface`, texto `--ink`. `btn-secondary` usa `9px 14px`, radio `11px` y borde `1px solid var(--border)` (`13.5px` `600`); `btn-inline` usa `8px 13px`, radio `9px` y borde `1px solid var(--border-strong)` (`12.5px` `700`).
- **Pill Action (`pill-btn`, `pill-btn--hero`):** Altura mínima `44px`, padding `8px 13px`, radio `999px`, `12.5px` `600`. Sobre `--hero-bg` cambia a `rgba(255, 255, 255, 0.11)`, borde `rgba(233, 182, 42, 0.45)` y texto `--hero-ink`.
- **Text Link (`text-link-btn`):** Fondo transparente, sin borde, `min-height: 44px`, padding `0 4px`, texto `--crimson-ink` `14px` `700` (usado en `Cancelar` de hojas modales).
- **Focus & Motion:** Todo control interactivo hereda `:focus-visible` (`outline: 2px solid var(--gold-graphic); outline-offset: 2px;`, conmutado a `var(--gold)` sobre `.hero-panel` y `.app-topbar--hero`) y respeta `@media (prefers-reduced-motion: reduce)`.

### Chips
- **Tag / Filter Chip (`chip`):** Altura mínima `44px`, padding `6px 12px`, radio `999px`, `12.5px` `600`, borde `1px solid var(--border)`, fondo `--surface-subtle`. Estado `.is-active` cambia a fondo `--gold`, texto `--gold-on`, borde `--border-strong` y peso `700`.
- **Date Quick-Pick Pill (`date-pill`):** Altura mínima `44px`, padding `8px 11px`, radio `999px`, `12px` `600`, fondo `--surface`, borde `1px solid var(--border)`. Estado `.is-active` invierte a `--hero-bg` y `--hero-ink`.
- **Status Badges (`status-badge`):** Píldoras compactas no interactivas (`padding: 3px 8px`, radio `999px`, `11.5px` `700`, `gap: 4px`, SVG `12px × 12px`):
  - `--paid`: `--positive-soft`, `--positive`, borde sólido `1px solid var(--positive)` + ícono `check`.
  - `--pending`: `--gold-soft`, `--gold-ink`, borde **punteado** `1px dashed var(--gold-ink)` + ícono `clock`.
  - `--alert` (declarado en CSS): `--crimson-soft`, `--crimson-ink`, borde sólido `1px solid var(--crimson)`.
- **Interest Pill (`interest-pill`):** Píldora `2px 8px`, radio `999px`, `11.5px` `700`, `--crimson-soft`, `--crimson-ink` y borde `1px solid var(--crimson)`.

### Cards / Containers
- **Hero Balance Panel (`hero-panel`):** Bloque superior completo en `--hero-bg` con doble filete inferior en `--gold` (`4px` + `::after` de `2px`), título `--gold` (`18px`), cifra monumental `.hero-amount` (`50px`) y desglose en 3 columnas separado por `1px solid rgba(233, 182, 42, 0.35)`.
- **Surface & Goal Cards (`surface-box`, `goal-card`, `account-tile`):** Fondo `--surface`, borde `1px solid var(--border)`, `--shadow-card`. `surface-box` y `goal-card` usan radio `14px` y padding `14px`; `account-tile` usa radio `12px` y padding `10px`.
- **iOS Grouped List (`grouped-list`):** Radio `14px`, `--surface`, borde `1px solid var(--border)`, `--shadow-card`, `overflow: hidden`. Filas `.list-row` (`min-height: 48px`, `padding: 11px 13px`) y `.form-row` (`padding: 11px 13px`) separadas por `1px solid var(--border)` sin divisor en la última fila.
- **Modal Sheet (`sheet-backdrop` + `sheet-card`):** Fondo `--hero-bg` con resumen superior `.sheet-peek`, sobre el cual emerge `.sheet-card` (`--bg`, radio `24px 24px 0 0`, `border-top: 2px solid var(--gold)`, `.sheet-grabber`, padding `10px 16px 18px`).
- **Status Containers (`alert-banner`, `sent-box`, `empty-state`):** `.alert-banner` (`--crimson-soft`, `1px solid var(--crimson)`, radio `13px`, SVG `alert` `20px`); `.sent-box` (`--positive-soft`, `1px solid var(--positive)`, radio `14px`, SVG `check-circle` `22px`); `.empty-state` (`--surface`, borde `1px dashed var(--border-strong)`, radio `14px`, centrado vertical con acción de recuperación `.btn-inline`).

### Inputs / Fields
- **Text & Email Input (`input-box`):** Ancho `100%`, `min-height: 46px`, padding `10px 13px`, radio `11px`, borde `1.5px solid var(--border)`, `--surface`, `15px` `500`, `caret-color: var(--crimson)`.
- **Search Bar (`search-bar`):** `min-height: 44px`, padding `0 12px`, radio `12px`, borde `1px solid var(--border)`, `--surface`, con `:focus-within` de `2px solid var(--gold-graphic)` (`outline-offset: 2px`).
- **Amount Entry (`amount-entry`):** Caja destacada (`--surface`, borde `1.5px solid var(--border)`, radio `14px`, padding `10px 14px`) que empareja etiqueta `13px` con cifra display `34px` `Bricolage Grotesque` `800`.
- **Segmented Control (`segmented`, `segmented--two`):** Contenedor `--surface-subtle` con borde `1px solid var(--border)`, radio `11px`, padding `3px`, botones `.seg-btn` de `min-height: 44px` y radio `8px`.

### Navigation
- **App Topbar (`app-topbar`, `app-topbar--hero`) & Page Head (`page-head`):** Padding `6px 18px 10px` (`12px` inferior en hero); combina `.brand-lockup` (`.brand-badge` `26px × 26px`, radio `7px`, fondo `--gold`, letra `F` en `#10241A`) con `.topbar-actions` (`.pill-btn`), o título `.page-head h2` (`24px`) con acciones contextuales.
- **Bottom Tab Bar (`tab-bar`):** Barra fija inferior de `80px` (`padding: 6px 8px 18px`), `--surface`, `border-top: 1px solid var(--border)`, 5 columnas (`Inicio`, `Movimientos`, `[+]`, `Reportes`, `Metas`). `.tab-item` (`min-height: 44px`, `11px`, SVG `21px × 21px`) marca `.is-active` con texto `--ink` `700` y guion inferior dorado (`16px × 2.5px`, `::after`).
- **iOS Status Bar (`ios-status`, `ios-status--hero`):** Franja superior discreta (`min-height: 44px`, `12px 22px 10px`, `13px` `700` `.tabular`).

### Signature Components
- **Cinta de Cuotas Futuras (`ribbon-chart`):** Grilla de 6 columnas (pista `58px`) con barras `4px 4px 0 0`: confirmadas (`--gold`, `1.5px solid var(--border-strong)`), proyectadas (`--gold-soft`, `2px dashed var(--gold-ink)`) y mes crítico (`--crimson`, `--crimson-ink`, etiquetas en `--crimson-ink`), acompañadas de `.ribbon-legend` de 3 muestras.
- **Resumen con Interés Deducido (`calc-summary`):** Bloque `--gold-soft` con borde `1.5px solid var(--gold)`, radio `13px`, padding `11px 13px`, donde conviven el total del plan y `.interest-pill` cuando el modo `Financiado + cuota` deduce interés implícito.
- **Progreso Segmentado de Plan (`plan-segments`):** Grilla de `12` bloques (`height: 11px`, radio `3px`, `gap: 4px`): cuotas pagadas (`.is-paid` en `--positive` sólido) frente a cuotas pendientes (`--gold-soft` con borde `1.5px dashed var(--gold-ink)`).
- **Reportes y Metas (`bar-track`, `chart-svg`, `goal-progress-track`):** Barras horizontales de categoría (`9px`, radio `99px`), gráfico SVG de barras duales (`--positive` ingresos vs `--crimson` egresos) y polilínea de saldo (`--gold-graphic` con nodo final `--crimson`), más barra de meta (`11px`, radio `99px`, relleno `--hero-bg` en claro y `--positive` en oscuro).
- **Iconografía Inline SVG:** Sistema unificado de íconos vectoriales inline (`viewBox="0 0 24 24"`, `fill="none"`, `stroke="currentColor"`, `stroke-width` `1.9`–`2.4`, `stroke-linecap="round"`, `stroke-linejoin="round"`), sin fuentes de íconos ni emojis.

## Do's and Don'ts

### Do:
- **Do** mantener los 27 tokens semánticos sincronizados entre `:root` (tema claro) y `[data-theme="dark"]` (tema oscuro), usando `--hero-bg` (`#0E4D34` / `#0B3B28`) como único campo verde profundo de marca.
- **Do** aplicar la clase `.tabular` (`font-variant-numeric: tabular-nums`) y formato `es-AR` en cada monto, fecha numérica, porcentaje y contador de cuotas.
- **Do** garantizar alturas táctiles de al menos `44px` en botones, chips, píldoras, buscador, segmentos y pestañas (`46px` en `.btn-primary` e `.input-box`, `48px` en `.list-row`, `52px` en `.tab-plus`).
- **Do** distinguir todo estado mediante forma, estilo de borde y símbolo además de color: sólido + `check` para pagado/confirmado, punteado (`dashed`) + `clock` para pendiente/proyectado, y punzó + `alert` o etiqueta explícita para crítico.
- **Do** dibujar íconos exclusivamente con SVG de trazo uniforme (`stroke="currentColor"`, `1.9`–`2.4`, `viewBox="0 0 24 24"`) y estilizar superficies del navegador (`::selection`, `caret-color`, `:focus-visible`, scrollbars y `prefers-reduced-motion`).

### Don't:
- **Don't** aplicar la sombra desplazada dura (`2px 2px 0 ..., 4px 4px 0 ...`) sobre tarjetas, botones, titulares secundarios o bloques de lista: es exclusiva de `.hero-amount`.
- **Don't** usar `--crimson` ni `--crimson-ink` para colorear egresos comunes en listas de movimientos; los gastos ordinarios usan `--ink` con el prefijo explícito `−`.
- **Don't** comunicar estados pagados, pendientes o críticos únicamente por color sin su borde diferencial (sólido vs `dashed`) o su ícono/prefijo asociado.
- **Don't** invertir la lectura temporal de `Cuotas que vienen` ni desplazar el botón punzó `+` fuera de su posición central en la barra de 5 destinos.
- **Don't** introducir gamificación (medallas, rachas, confeti), fuentes display del sistema sin `Bricolage Grotesque`, ni íconos basados en emojis o glifos Unicode.
