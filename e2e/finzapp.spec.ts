import { expect, test } from '@playwright/test';

test.describe('FinzApp MVP E2E (iPhone 390x844)', () => {
  test('usuario no permitido no puede autenticarse ni leer o escribir datos (401/403)', async ({
    page,
    request,
  }) => {
    const unauthGet = await request.get('/api/state');
    expect(unauthGet.status()).toBe(401);

    const forbiddenLogin = await request.post('/api/auth/magic-link', {
      data: { email: 'intruso@gmail.com', mode: 'local-session' },
    });
    expect(forbiddenLogin.status()).toBe(403);

    const unauthPost = await request.post('/api/accounts', {
      data: { name: 'Intruso', type: 'cash', initialBalance: 10000 },
    });
    expect(unauthPost.status()).toBe(401);

    await page.goto('/login');
    await page.getByLabel('Correo autorizado').fill('intruso@gmail.com');
    await page.getByRole('button', { name: 'Enviar enlace mágico' }).click();
    await expect(
      page.getByText('Acceso restringido: este correo no está autorizado.'),
    ).toBeVisible();
  });

  test('flujo completo: login → cuenta → gasto → compra en cuotas → pago de cuota → reporte', async ({
    page,
  }) => {
    await page.goto('/login');
    await expect(
      page.getByRole('heading', { name: 'Ingresá con tu correo' }),
    ).toBeVisible();

    await page.getByLabel('Correo autorizado').fill('lionelmagnelli@gmail.com');
    await page
      .getByRole('button', { name: 'Entrar directo (sesión local de prueba)' })
      .click();

    await page.waitForURL('/');
    await expect(
      page.getByRole('heading', { name: 'Te quedan este mes' }),
    ).toBeVisible();

    // Limpiar datos previos de pruebas locales dentro de la sesión autorizada
    const resetRes = await page.request.post('/api/test/reset');
    expect(resetRes.status()).toBe(200);
    await page.reload();

    // 1. Crear cuenta (Banco Galicia con $ 500.000)
    await page.getByRole('button', { name: 'Crear cuenta' }).click();
    await page.getByLabel('Nombre de cuenta').fill('Banco Galicia');
    await page.getByLabel('Saldo inicial en pesos').fill('500000');
    await page.getByRole('button', { name: 'Agregar cuenta' }).click();
    await expect(
      page.getByRole('dialog').getByText('Banco Galicia'),
    ).toBeVisible();
    await page.getByRole('button', { name: 'Listo' }).click();

    await expect(page.getByText('$ 500.000').first()).toBeVisible();

    // 2. Registrar gasto ($ 45.000)
    await page.getByRole('button', { name: 'Cargar movimiento' }).click();
    await page.getByPlaceholder('$ 24.500').fill('45000');
    await page.getByPlaceholder('Ej: Verdulería y almacén').fill('Compra semana');
    await page.getByRole('button', { name: 'Guardar gasto' }).click();
    await expect(page.getByText('Compra semana')).toBeVisible();
    await expect(page.getByText('− $ 45.000').first()).toBeVisible();

    // 3. Registrar compra en cuotas (Financiado + cuota con interés deducido)
    await page.getByRole('button', { name: 'Cargar movimiento' }).click();
    await page.getByRole('tab', { name: 'Cuotas' }).click();
    await page.getByRole('button', { name: 'Financiado + cuota' }).click();
    await page.getByPlaceholder('Ej: Silla ergonómica').fill('Silla estudio');
    await page.getByLabel('Monto financiado (contado)').fill('420000');
    await page.getByLabel('Valor de cada cuota').fill('78500');
    await expect(page.getByText('Interés deducido')).toBeVisible();
    await expect(page.getByText('$ 51.000')).toBeVisible();
    await page.getByRole('button', { name: /Crear plan de/i }).click();

    await expect(page.getByText('Silla estudio')).toBeVisible();
    await expect(
      page.getByLabel('Horizonte de cuotas próximos 6 meses'),
    ).toBeVisible();

    // 4. Abrir detalle del plan y marcar cuota 1 como pagada
    await page.getByRole('button', { name: /Silla estudio/i }).click();
    await expect(
      page.getByRole('heading', { name: 'Detalle del plan' }),
    ).toBeVisible();
    await page.getByRole('button', { name: 'Marcar pagada' }).first().click();
    await expect(page.getByText('Pagada').first()).toBeVisible();
    await page.getByRole('button', { name: 'Volver' }).click();

    // 5. Verificar reportes
    await page.getByRole('button', { name: 'Reportes' }).click();
    await expect(
      page.getByRole('heading', { name: 'Gasto por categoría' }),
    ).toBeVisible();
    await expect(page.getByText('Supermercado').first()).toBeVisible();
    await expect(page.getByText('$ 45.000').first()).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Flujo mensual' }),
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Evolución del saldo' }),
    ).toBeVisible();

    // 6. Verificar Metas y aporte
    await page.getByRole('button', { name: 'Metas' }).click();
    await page.getByRole('button', { name: 'Nueva meta' }).click();
    await page
      .getByPlaceholder('Nombre (ej: Fondo de emergencia)')
      .fill('Reserva viaje');
    await page.getByPlaceholder('Objetivo ARS').fill('200000');
    await page.getByRole('button', { name: 'Guardar meta' }).click();
    await expect(page.getByText('Reserva viaje')).toBeVisible();
    await page.getByRole('button', { name: '+ Aportar' }).click();
    await page.getByPlaceholder('Monto aporte').fill('50000');
    await page.getByRole('button', { name: 'Confirmar aporte' }).click();
    await expect(page.getByText('25 %')).toBeVisible();

    // 7. Verificar conmutador de tema Claro / Oscuro
    await page.getByRole('button', { name: 'Inicio' }).click();
    await page.getByRole('button', { name: /Cambiar tema/i }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await page.getByRole('button', { name: /Cambiar tema/i }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

    // 7. Verificar manifest PWA accesible
    const manifestRes = await page.request.get('/manifest.webmanifest');
    expect(manifestRes.status()).toBe(200);
    const manifestJson = await manifestRes.json();
    expect(manifestJson.short_name).toBe('FinzApp');
  });
});
