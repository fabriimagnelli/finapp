import { expect, test, type Page } from '@playwright/test';

const ALLOWED_EMAIL = 'lionelmagnelli@gmail.com';
const IS_REMOTE = Boolean(process.env.PLAYWRIGHT_BASE_URL);

async function loginWithMagicLinkButton(page: Page) {
  await page.goto('/login');
  await expect(
    page.getByRole('heading', { name: 'Ingresá con tu correo' }),
  ).toBeVisible();

  await page.getByLabel('Correo autorizado').fill(ALLOWED_EMAIL);
  await page.getByRole('button', { name: 'Enviar enlace mágico' }).click();

  const openNowBtn = page.getByRole('button', {
    name: 'Abrir enlace mágico ahora',
  });
  const homeHeading = page.getByRole('heading', { name: 'Te quedan este mes' });

  await expect(openNowBtn.or(homeHeading)).toBeVisible({ timeout: 15_000 });
  if (await openNowBtn.isVisible()) {
    await openNowBtn.click();
  }

  await page.waitForURL('/');
  await expect(homeHeading).toBeVisible({ timeout: 15_000 });
}

test.describe('FinzApp MVP E2E (iPhone 390x844)', () => {
  test('usuario no permitido no puede autenticarse ni leer o escribir datos (401/403)', async ({
    page,
    request,
  }) => {
    const unauthGet = await request.get('/api/state');
    expect(unauthGet.status()).toBe(401);

    const forbiddenMagic = await request.post('/api/auth/magic-link', {
      data: { email: 'intruso@gmail.com', mode: 'magic-link' },
    });
    expect(forbiddenMagic.status()).toBe(403);

    const forbiddenLocal = await request.post('/api/auth/magic-link', {
      data: { email: 'intruso@gmail.com', mode: 'local-session' },
    });
    expect(forbiddenLocal.status()).toBe(403);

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

  test('permite iniciar sesión, cerrar sesión y volver a ingresar 3 veces seguidas sin rate-limit', async ({
    page,
  }) => {
    for (let attempt = 1; attempt <= 3; attempt++) {
      await loginWithMagicLinkButton(page);

      const sessionRes = await page.request.get('/api/auth/session');
      expect(sessionRes.status()).toBe(200);
      const sessionJson = (await sessionRes.json()) as {
        authenticated: boolean;
        email: string;
      };
      expect(sessionJson.authenticated).toBe(true);
      expect(sessionJson.email).toBe(ALLOWED_EMAIL);

      await page
        .getByRole('button', { name: `Cerrar sesión de ${ALLOWED_EMAIL}` })
        .click();
      await page.waitForURL('/login');
      await expect(
        page.getByRole('heading', { name: 'Ingresá con tu correo' }),
      ).toBeVisible();

      const afterLogout = await page.request.get('/api/auth/session');
      expect(afterLogout.status()).toBe(401);
    }
  });

  test('flujo completo: login → cuenta → gasto → compra en cuotas → pago de cuota → reporte → persistencia tras re-login', async ({
    page,
  }) => {
    if (IS_REMOTE) {
      await loginWithMagicLinkButton(page);
    } else {
      await page.goto('/login');
      await page.getByLabel('Correo autorizado').fill(ALLOWED_EMAIL);
      await page
        .getByRole('button', { name: 'Entrar directo (sesión local de prueba)' })
        .click();
      await page.waitForURL('/');
      const resetRes = await page.request.post('/api/test/reset');
      expect(resetRes.status()).toBe(200);
      await page.reload();
    }

    const createdIds: {
      accountId?: string;
      txIds: string[];
      planId?: string;
      goalId?: string;
    } = { txIds: [] };

    try {
      // 1. Crear cuenta (Banco Galicia con $ 500.000)
      const createAccBtn = page.getByRole('button', { name: 'Crear cuenta' });
      if (await createAccBtn.isVisible()) {
        await createAccBtn.click();
      } else {
        await page
          .getByRole('button', { name: 'Administrar cuentas y categorías' })
          .click();
      }
      await page.getByLabel('Nombre de cuenta').fill('Banco E2E');
      await page.getByLabel('Saldo inicial en pesos').fill('500000');
      const accPromise = page.waitForResponse(
        (r) => r.url().includes('/api/accounts') && r.request().method() === 'POST',
      );
      await page.getByRole('button', { name: 'Agregar cuenta' }).click();
      const accResp = await accPromise;
      expect(accResp.status()).toBe(201);
      createdIds.accountId = ((await accResp.json()) as { account: { id: string } }).account.id;
      await expect(
        page.getByRole('dialog').getByText('Banco E2E'),
      ).toBeVisible();
      await page.getByRole('button', { name: 'Listo' }).click();

      await expect(page.getByText('$ 500.000').first()).toBeVisible();

      // 2. Registrar gasto ($ 45.000)
      await page.getByRole('button', { name: 'Cargar movimiento' }).click();
      await page.getByPlaceholder('$ 24.500').fill('45000');
      await page.getByPlaceholder('Ej: Verdulería y almacén').fill('Compra semana E2E');
      const txPromise = page.waitForResponse(
        (r) =>
          r.url().endsWith('/api/transactions') && r.request().method() === 'POST',
      );
      await page.getByRole('button', { name: 'Guardar gasto' }).click();
      const txResp = await txPromise;
      expect(txResp.status()).toBe(201);
      createdIds.txIds.push(
        ((await txResp.json()) as { transaction: { id: string } }).transaction.id,
      );
      await expect(page.getByText('Compra semana E2E')).toBeVisible();

      // 3. Registrar compra en cuotas (Financiado + cuota con interés deducido)
      await page.getByRole('button', { name: 'Cargar movimiento' }).click();
      await page.getByRole('tab', { name: 'Cuotas' }).click();
      await page.getByRole('button', { name: 'Financiado + cuota' }).click();
      await page.getByPlaceholder('Ej: Silla ergonómica').fill('Silla estudio E2E');
      await page.getByLabel('Monto financiado (contado)').fill('420000');
      await page.getByLabel('Valor de cada cuota').fill('78500');
      await expect(page.getByText('Interés deducido')).toBeVisible();
      await expect(page.getByText('$ 51.000')).toBeVisible();
      const planPromise = page.waitForResponse(
        (r) =>
          r.url().endsWith('/api/installments') && r.request().method() === 'POST',
      );
      await page.getByRole('button', { name: /Crear plan de/i }).click();
      const planResp = await planPromise;
      expect(planResp.status()).toBe(201);
      createdIds.planId = ((await planResp.json()) as { plan: { id: string } }).plan.id;

      await expect(page.getByText('Silla estudio E2E')).toBeVisible();
      await expect(
        page.getByLabel('Horizonte de cuotas próximos 6 meses'),
      ).toBeVisible();

      // 4. Abrir detalle del plan y marcar cuota 1 como pagada
      await page.getByRole('button', { name: /Silla estudio E2E/i }).click();
      await expect(
        page.getByRole('heading', { name: 'Detalle del plan' }),
      ).toBeVisible();
      const payPromise = page.waitForResponse(
        (r) => r.url().includes('/pay') && r.request().method() === 'POST',
      );
      await page.getByRole('button', { name: 'Marcar pagada' }).first().click();
      const payResp = await payPromise;
      expect(payResp.status()).toBe(200);
      createdIds.txIds.push(
        ((await payResp.json()) as { transaction: { id: string } }).transaction.id,
      );
      await expect(page.getByText('Pagada').first()).toBeVisible();
      await page.getByRole('button', { name: 'Volver' }).click();

      // 5. Verificar reportes
      await page.getByRole('button', { name: 'Reportes' }).click();
      await expect(
        page.getByRole('heading', { name: 'Gasto por categoría' }),
      ).toBeVisible();
      await expect(page.getByText('Supermercado').first()).toBeVisible();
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
        .fill('Reserva viaje E2E');
      await page.getByPlaceholder('Objetivo ARS').fill('200000');
      const goalPromise = page.waitForResponse(
        (r) => r.url().endsWith('/api/goals') && r.request().method() === 'POST',
      );
      await page.getByRole('button', { name: 'Guardar meta' }).click();
      const goalResp = await goalPromise;
      expect(goalResp.status()).toBe(201);
      createdIds.goalId = ((await goalResp.json()) as { goal: { id: string } }).goal.id;
      await expect(page.getByText('Reserva viaje E2E')).toBeVisible();

      // 7. Verificar persistencia tras cerrar sesión y volver a iniciar sesión
      await page.getByRole('button', { name: 'Inicio' }).click();
      await page
        .getByRole('button', { name: `Cerrar sesión de ${ALLOWED_EMAIL}` })
        .click();
      await page.waitForURL('/login');

      if (IS_REMOTE) {
        await loginWithMagicLinkButton(page);
      } else {
        await page.getByLabel('Correo autorizado').fill(ALLOWED_EMAIL);
        await page
          .getByRole('button', { name: 'Entrar directo (sesión local de prueba)' })
          .click();
        await page.waitForURL('/');
      }

      await expect(page.getByText('Banco E2E').first()).toBeVisible();
      await expect(page.getByText('Silla estudio E2E').first()).toBeVisible();

      // 8. Verificar manifest PWA
      const manifestRes = await page.request.get('/manifest.webmanifest');
      expect(manifestRes.status()).toBe(200);
      const manifestJson = await manifestRes.json();
      expect(manifestJson.short_name).toBe('FinzApp');
    } finally {
      // Si corrió en producción real, limpiar datos creados por este test
      if (IS_REMOTE) {
        if (createdIds.goalId) {
          await page.request.delete(`/api/goals/${createdIds.goalId}`);
        }
        if (createdIds.planId) {
          await page.request.delete(`/api/installments/${createdIds.planId}`);
        }
        for (const txId of createdIds.txIds) {
          await page.request.delete(`/api/transactions/${txId}`);
        }
        if (createdIds.accountId) {
          await page.request.delete(`/api/accounts/${createdIds.accountId}`);
        }
      }
    }
  });
});
