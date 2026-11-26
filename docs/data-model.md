# Modelo de datos y reglas financieras — FinzApp

## Regla monetaria
Todos los montos se expresan y persisten en **centavos enteros** (`bigint` en Postgres, entero seguro en TypeScript).
Ejemplo: `$ 412.300,50` → `41230050`.

## Tablas (esquema `public`)
- **`accounts`**: `id, user_id, name, type ('cash' | 'bank' | 'wallet'), initial_balance, archived, created_at`
- **`categories`**: `id, user_id, name, kind ('expense' | 'income'), color, icon, is_default, created_at`
- **`tags`**: `id, user_id, name, color, created_at`
- **`transactions`**: `id, user_id, account_id, category_id, type ('income' | 'expense' | 'transfer'), amount, date, note, transfer_account_id, created_at`
- **`transaction_tags`**: `transaction_id, tag_id`
- **`installment_plans`**: `id, user_id, account_id, category_id, description, purchase_date, total_amount, financed_amount, installments_count, first_due_date, mode ('equal' | 'financed_plus_installment'), created_at`
- **`installments`**: `id, plan_id, user_id, number, due_date, amount, status ('pending' | 'paid'), paid_transaction_id, created_at`
- **`goals`**: `id, user_id, name, target_amount, target_date, color, icon, created_at`
- **`goal_contributions`**: `id, goal_id, user_id, account_id, amount, date, note, created_at`

## Fórmulas clave
1. **Saldo calculado de una cuenta:**
   `saldo = initial_balance + sum(income en cuenta) - sum(expense en cuenta) - sum(transfer salientes) + sum(transfer entrantes) - sum(aportes a metas desde cuenta si generan egreso o registrados como movimiento)`
   *(Nota: al aportar a una meta desde una cuenta se descuenta de su disponibilidad o se vincula explícitamente si reduce saldo).*
2. **Compras en cuotas:**
   - **Modo `equal` (`Total ÷ N cuotas`):**
     `base = floor(total_amount / N)`, `resto = total_amount % N`. Las primeras `resto` cuotas reciben `base + 1` centavo para que `sum(cuotas) === total_amount`.
   - **Modo `financed_plus_installment` (`Financiado + valor de cuota`):**
     `total_amount = installment_amount * N`.
     `interest_amount = total_amount - financed_amount`.
     `interest_rate_pct = financed_amount > 0 ? (interest_amount / financed_amount) * 100 : 0`.
3. **Marcar cuota pagada:**
   Crea una transacción de tipo `expense` por `installment.amount` en la cuenta y categoría del plan con nota `"<descripción> (<number>/<N>)"` y guarda `paid_transaction_id` en la cuota.
4. **Resumen mensual (`Inicio`):**
   - `entradas_mes`: suma de `income` del mes seleccionado.
   - `gastos_mes`: suma de `expense` del mes (excluyendo o distinguiendo cuotas ya pagadas para no duplicar con cuotas pendientes del mes).
   - `cuotas_mes`: suma de cuotas del plan (`pending` + `paid` del mes, o `cuotas_pendientes_mes` junto con las pagadas en su rubro para mostrar siempre lo comprometido sin doble conteo).
   - `te_quedan`: `entradas_mes - gastos_no_cuota_mes - total_cuotas_mes`.

## Seguridad (RLS)
Todas las tablas tienen `ENABLE` + `FORCE ROW LEVEL SECURITY`, acceso revocado para `anon`, y políticas por operación para `authenticated` que exigen `auth.uid() = user_id` y `public.is_allowed_user()`.
