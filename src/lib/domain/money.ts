/**
 * Utilidades monetarias en centavos enteros para ARS (es-AR).
 * Nunca usar punto flotante para almacenar o sumar montos.
 */

const arsNoDecimalsFormatter = new Intl.NumberFormat('es-AR', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const arsWithDecimalsFormatter = new Intl.NumberFormat('es-AR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function centsToPesos(cents: number): number {
  return cents / 100;
}

/**
 * Convierte un texto o número ingresado por el usuario a centavos enteros.
 * Soporta formato argentino ("1.250.000,50" o "38.900") y formato decimal simple ("38900.50").
 */
export function parsePesosToCents(raw: string | number): number {
  if (typeof raw === 'number') {
    if (!Number.isFinite(raw)) {
      throw new Error('Monto inválido.');
    }
    return Math.round(raw * 100);
  }

  const trimmed = raw.trim().replace(/\$/g, '').replace(/\s+/g, '');
  if (!trimmed) {
    throw new Error('Ingresá un monto.');
  }

  let normalized = trimmed;
  const hasComma = normalized.includes(',');
  const dotCount = (normalized.match(/\./g) ?? []).length;

  if (hasComma) {
    // Formato es-AR: puntos son separadores de miles, coma es decimal
    normalized = normalized.replace(/\./g, '').replace(',', '.');
  } else if (dotCount > 1) {
    // Múltiples puntos sin coma => separadores de miles (ej. 1.250.000)
    normalized = normalized.replace(/\./g, '');
  } else if (dotCount === 1) {
    // Un solo punto sin coma: si tiene exactamente 3 dígitos después y >1 dígito total, suele ser miles ("38.900")
    const [, decPart = ''] = normalized.split('.');
    if (decPart.length === 3 && normalized.replace('-', '').length >= 5) {
      normalized = normalized.replace(/\./g, '');
    }
  }

  if (!/^-?\d+(\.\d{1,2})?$/.test(normalized)) {
    const parsed = Number(normalized);
    if (!Number.isFinite(parsed)) {
      throw new Error('Formato de monto inválido.');
    }
    return Math.round(parsed * 100);
  }

  const negative = normalized.startsWith('-');
  const unsigned = negative ? normalized.slice(1) : normalized;
  const [intPart, decPart = ''] = unsigned.split('.');
  const cents = Number(intPart) * 100 + Number(decPart.padEnd(2, '0'));
  return negative ? -cents : cents;
}

/**
 * Formatea centavos en pesos argentinos ($ 412.300 o − $ 38.900).
 * Muestra decimales únicamente cuando hay centavos distintos de cero o si forceDecimals es true.
 */
export function formatARS(
  cents: number,
  options?: { signed?: boolean; forceDecimals?: boolean },
): string {
  const safeCents = Math.round(cents);
  const absCents = Math.abs(safeCents);
  const hasRemainder = absCents % 100 !== 0;
  const formatted =
    options?.forceDecimals || hasRemainder
      ? arsWithDecimalsFormatter.format(absCents / 100)
      : arsNoDecimalsFormatter.format(absCents / 100);

  if (safeCents < 0) {
    return `− $ ${formatted}`;
  }
  if (options?.signed && safeCents > 0) {
    return `+ $ ${formatted}`;
  }
  return `$ ${formatted}`;
}

/**
 * Formato compacto para ejes y barras de cuotas futuras (ej: 265k, 187k, 40k).
 */
export function formatCompactARS(cents: number): string {
  const pesos = Math.round(cents / 100);
  const abs = Math.abs(pesos);
  if (abs === 0) return '$ 0';
  if (abs >= 1_000_000) {
    const m = pesos / 1_000_000;
    return `${m.toLocaleString('es-AR', { maximumFractionDigits: 1 })}M`;
  }
  if (abs >= 1_000) {
    const k = pesos / 1_000;
    return `${Math.round(k)}k`;
  }
  return `$ ${arsNoDecimalsFormatter.format(pesos)}`;
}
