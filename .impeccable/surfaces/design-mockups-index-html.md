---
version: 1
slug: "design-mockups-index-html"
primary_target: "design/mockups/index.html"
related_targets: []
---

# Surface Brief — Tablero de mockups FinzApp (iPhone claro y oscuro)

## Scope & Visitor Mode
- **Surface:** `design/mockups/index.html` (tablero de 8 pantallas mobile-first 390×844 en temas claro y oscuro lado a lado).
- **Mode:** `Operate`. El usuario abre FinzApp en su iPhone (Safari o PWA instalada) para saber si el mes cierra contando sus cuotas futuras y para cargar un gasto o compra en cuotas en pocos toques, incluso días después.

## Audience, Job & Craft Reference
- **Audience:** Usuario único en Argentina (`lionelmagnelli@gmail.com`), moneda ARS (`es-AR`), español rioplatense con voseo.
- **Vara de oficio confirmada:** La pulcritud táctil, jerarquía espacial, hojas modales y fluidez de **Apple Wallet / iOS nativo**, vestidas con el mundo elegido (**Fileteado y yerba**).
- **Restricciones:** Cero gamificación (sin medallas, rachas ni confeti); cero apariencia genérica de plantilla fintech; montos siempre legibles y tabulares; estado pagado/pendiente/vencido distinguible por forma y símbolo además de color.

## Direction contract

- **THESIS:** La plata cotidiana en Argentina no vive en una tarjeta bancaria fría: vive en un panel verde yerba mate con filete de oro que responde al instante cuánto te queda este mes, y debajo despliega la cinta temporal de las cuotas que siguen mordiendo los próximos meses, todo con la precisión y limpieza táctil de Apple Wallet.
- **OWN-WORLD:** Paleta de dos temas derivada de envases de yerba mate y fileteado porteño: en tema claro, campo verde yerba profundo (`#0E4D34`) para el panel de balance mensual, papel mate cálido (`#EEF3EA`) como fondo general, tarjetas blancas nítidas (`#FFFFFF`), oro filete (`#E9B62A`) para el horizonte de cuotas y punzó (`#C8322B`) para alertas/botón de carga; en tema oscuro, tinta nocturna (`#09140E`) con superficie elevada (`#12231A`), panel hero verde selva (`#0B3B28`), oro filete luminoso (`#F0C446`) y punzó legible (`#E8524A`). Tipografía display `Bricolage Grotesque` (800/700) con numerales monumentales y sombra dura desplazada controlada en la cifra principal únicamente, combinada con sans limpia de interfaz (`-apple-system`, `SF Pro Text`, sistema) y `tabular-nums` en cada peso y porcentaje. Los estados nunca dependen solo del color: lleno/rayado/doble borde y marcas impresas consistentes (tilde, reloj/guion, exclamación).
- **STORY:** Al abrir Inicio el usuario ve en un segundo si el mes cierra ("Te quedan este mes"), mira la cinta horizontal de cuotas de los próximos 6 meses (con indicador visual de mes crítico cuando supera el margen), revisa de reojo sus cuentas (Efectivo, Banco, Billetera) y sus últimos movimientos, y toca el botón punzó central para cargar un movimiento en pocos toques (con atajos de fecha pasada) o abrir una compra en cuotas con deducción automática de interés.
- **FIRST VIEWPORT:** Cabecera verde yerba `#0E4D34` con barra superior (`FinzApp` + selector de mes), título/etiqueta `Te quedan este mes`, cifra monumental `$ 412.300` en blanco marfil `#F6EFD2` con doble filete inferior oro `#E9B62A` y desglose en 3 columnas (`Entró` / `Gastaste` / `Cuotas`). Debajo, sobre fondo `#EEF3EA`, la firma visual: cinta de "Cuotas que vienen" de 6 meses de izquierda a derecha (dic–may) con barras rellenas para compromisos confirmados y rayadas diagonales para meses posteriores; seguida de 3 tarjetas de cuentas en fila (`Efectivo`, `Banco`, `Billetera`) y los últimos movimientos, cerrando en una barra inferior fija de 5 destinos (`Inicio · Movimientos · [+] · Reportes · Metas`).
- **FORM:** Dirección elegida en ronda de decisión: **Fileteado y yerba** (candidato 7 de la lista fundamentada, asignado por el dado y elegido por el usuario sobre el boceto `.impeccable/mocks/decision/assigned.html`, fusionado con la pulcritud de Apple Wallet / iOS nativo). Raises incorporados: una sola cifra manda el primer viewport (`challenger-saville`); el tiempo de cuotas corre estrictamente de izquierda a derecha (`challenger-labanotation`); los estados combinan color con relleno/trama/doble borde (`challenger-emission`) y marcas tipográficas consistentes (`challenger-rw-rail`). `seed:03c810d7ef2cd5cc`
- **FINISH:** unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
