-- FinzApp MVP Schema (Hito 2)
-- Reglas:
-- 1. Montos en centavos enteros (bigint)
-- 2. RLS obligatorio y forzado por user_id + allowlist en todas las tablas
-- 3. Índices en todas las foreign keys y columnas de filtrado por usuario

-- Asegurar RLS en tablas preexistentes del proyecto para eliminar exposición pública
DO $$
DECLARE
  tbl text;
BEGIN
  FOREACH tbl IN ARRAY ARRAY['usuarios', 'cuentas', 'categorias', 'transacciones', 'metas', 'fondos_diarios']
  LOOP
    IF to_regclass('public.' || tbl) IS NOT NULL THEN
      EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', tbl);
      EXECUTE format('ALTER TABLE public.%I FORCE ROW LEVEL SECURITY', tbl);
      EXECUTE format('REVOKE ALL ON TABLE public.%I FROM anon, authenticated', tbl);
    END IF;
  END LOOP;
END $$;

-- Función allowlist en servidor / Postgres (email único permitido)
CREATE OR REPLACE FUNCTION public.is_allowed_user()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $$
  SELECT
    (SELECT auth.uid()) IS NOT NULL
    AND lower(coalesce((SELECT auth.jwt() ->> 'email'), '')) = 'lionelmagnelli@gmail.com';
$$;

-- 1. Cuentas
CREATE TABLE IF NOT EXISTS public.accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL CHECK (char_length(trim(name)) BETWEEN 1 AND 80),
  type text NOT NULL CHECK (type IN ('cash', 'bank', 'wallet')),
  initial_balance bigint NOT NULL DEFAULT 0,
  archived boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS accounts_user_id_idx ON public.accounts (user_id);

-- 2. Categorías
CREATE TABLE IF NOT EXISTS public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL CHECK (char_length(trim(name)) BETWEEN 1 AND 60),
  kind text NOT NULL CHECK (kind IN ('expense', 'income')),
  color text NOT NULL DEFAULT '#0E4D34',
  icon text NOT NULL DEFAULT 'tag',
  is_default boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS categories_user_id_idx ON public.categories (user_id);

-- 3. Etiquetas
CREATE TABLE IF NOT EXISTS public.tags (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL CHECK (char_length(trim(name)) BETWEEN 1 AND 40),
  color text NOT NULL DEFAULT '#E9B62A',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, name)
);

CREATE INDEX IF NOT EXISTS tags_user_id_idx ON public.tags (user_id);

-- 4. Transacciones
CREATE TABLE IF NOT EXISTS public.transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  account_id uuid NOT NULL REFERENCES public.accounts(id) ON DELETE RESTRICT,
  category_id uuid REFERENCES public.categories(id) ON DELETE SET NULL,
  type text NOT NULL CHECK (type IN ('income', 'expense', 'transfer')),
  amount bigint NOT NULL CHECK (amount > 0),
  date date NOT NULL,
  note text NOT NULL DEFAULT '',
  transfer_account_id uuid REFERENCES public.accounts(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (
    (type = 'transfer' AND transfer_account_id IS NOT NULL AND transfer_account_id <> account_id)
    OR (type IN ('income', 'expense') AND transfer_account_id IS NULL)
  )
);

CREATE INDEX IF NOT EXISTS transactions_user_id_date_idx ON public.transactions (user_id, date DESC);
CREATE INDEX IF NOT EXISTS transactions_account_id_idx ON public.transactions (account_id);
CREATE INDEX IF NOT EXISTS transactions_category_id_idx ON public.transactions (category_id);
CREATE INDEX IF NOT EXISTS transactions_transfer_account_id_idx ON public.transactions (transfer_account_id);

-- 5. Relación Transacciones ↔ Etiquetas
CREATE TABLE IF NOT EXISTS public.transaction_tags (
  transaction_id uuid NOT NULL REFERENCES public.transactions(id) ON DELETE CASCADE,
  tag_id uuid NOT NULL REFERENCES public.tags(id) ON DELETE CASCADE,
  PRIMARY KEY (transaction_id, tag_id)
);

CREATE INDEX IF NOT EXISTS transaction_tags_tag_id_idx ON public.transaction_tags (tag_id);

-- 6. Planes de compra en cuotas
CREATE TABLE IF NOT EXISTS public.installment_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  account_id uuid NOT NULL REFERENCES public.accounts(id) ON DELETE RESTRICT,
  category_id uuid REFERENCES public.categories(id) ON DELETE SET NULL,
  description text NOT NULL CHECK (char_length(trim(description)) BETWEEN 1 AND 120),
  purchase_date date NOT NULL,
  total_amount bigint NOT NULL CHECK (total_amount > 0),
  financed_amount bigint CHECK (financed_amount IS NULL OR financed_amount > 0),
  installments_count integer NOT NULL CHECK (installments_count BETWEEN 1 AND 120),
  first_due_date date NOT NULL,
  mode text NOT NULL CHECK (mode IN ('equal', 'financed_plus_installment')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS installment_plans_user_id_idx ON public.installment_plans (user_id);
CREATE INDEX IF NOT EXISTS installment_plans_account_id_idx ON public.installment_plans (account_id);
CREATE INDEX IF NOT EXISTS installment_plans_category_id_idx ON public.installment_plans (category_id);

-- 7. Cuotas individuales del cronograma
CREATE TABLE IF NOT EXISTS public.installments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id uuid NOT NULL REFERENCES public.installment_plans(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  number integer NOT NULL CHECK (number >= 1),
  due_date date NOT NULL,
  amount bigint NOT NULL CHECK (amount > 0),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid')),
  paid_transaction_id uuid REFERENCES public.transactions(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (plan_id, number)
);

CREATE INDEX IF NOT EXISTS installments_user_id_due_idx ON public.installments (user_id, due_date ASC);
CREATE INDEX IF NOT EXISTS installments_plan_id_idx ON public.installments (plan_id);
CREATE INDEX IF NOT EXISTS installments_paid_tx_idx ON public.installments (paid_transaction_id);

-- 8. Metas de ahorro
CREATE TABLE IF NOT EXISTS public.goals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL CHECK (char_length(trim(name)) BETWEEN 1 AND 100),
  target_amount bigint NOT NULL CHECK (target_amount > 0),
  target_date date NOT NULL,
  color text NOT NULL DEFAULT '#0E4D34',
  icon text NOT NULL DEFAULT 'target',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS goals_user_id_idx ON public.goals (user_id);

-- 9. Aportes a metas
CREATE TABLE IF NOT EXISTS public.goal_contributions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  goal_id uuid NOT NULL REFERENCES public.goals(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  account_id uuid REFERENCES public.accounts(id) ON DELETE SET NULL,
  amount bigint NOT NULL CHECK (amount > 0),
  date date NOT NULL,
  note text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS goal_contributions_user_id_idx ON public.goal_contributions (user_id);
CREATE INDEX IF NOT EXISTS goal_contributions_goal_id_idx ON public.goal_contributions (goal_id);
CREATE INDEX IF NOT EXISTS goal_contributions_account_id_idx ON public.goal_contributions (account_id);

-- Activar y forzar RLS + permisos mínimos en todas las tablas del MVP
DO $$
DECLARE
  tbl text;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'accounts', 'categories', 'tags', 'transactions',
    'installment_plans', 'installments', 'goals', 'goal_contributions'
  ]
  LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', tbl);
    EXECUTE format('ALTER TABLE public.%I FORCE ROW LEVEL SECURITY', tbl);
    EXECUTE format('REVOKE ALL ON TABLE public.%I FROM anon', tbl);
    EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.%I TO authenticated', tbl);

    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', tbl || '_select_own', tbl);
    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR SELECT TO authenticated USING ((SELECT auth.uid()) = user_id AND (SELECT public.is_allowed_user()))',
      tbl || '_select_own', tbl
    );

    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', tbl || '_insert_own', tbl);
    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR INSERT TO authenticated WITH CHECK ((SELECT auth.uid()) = user_id AND (SELECT public.is_allowed_user()))',
      tbl || '_insert_own', tbl
    );

    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', tbl || '_update_own', tbl);
    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR UPDATE TO authenticated USING ((SELECT auth.uid()) = user_id AND (SELECT public.is_allowed_user())) WITH CHECK ((SELECT auth.uid()) = user_id AND (SELECT public.is_allowed_user()))',
      tbl || '_update_own', tbl
    );

    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', tbl || '_delete_own', tbl);
    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR DELETE TO authenticated USING ((SELECT auth.uid()) = user_id AND (SELECT public.is_allowed_user()))',
      tbl || '_delete_own', tbl
    );
  END LOOP;
END $$;

-- Políticas para transaction_tags verificando propiedad de la transacción
ALTER TABLE public.transaction_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transaction_tags FORCE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.transaction_tags FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.transaction_tags TO authenticated;

DROP POLICY IF EXISTS transaction_tags_select_own ON public.transaction_tags;
CREATE POLICY transaction_tags_select_own ON public.transaction_tags
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.transactions t
      WHERE t.id = transaction_id
        AND t.user_id = (SELECT auth.uid())
        AND (SELECT public.is_allowed_user())
    )
  );

DROP POLICY IF EXISTS transaction_tags_insert_own ON public.transaction_tags;
CREATE POLICY transaction_tags_insert_own ON public.transaction_tags
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.transactions t
      WHERE t.id = transaction_id
        AND t.user_id = (SELECT auth.uid())
        AND (SELECT public.is_allowed_user())
    )
    AND EXISTS (
      SELECT 1 FROM public.tags tg
      WHERE tg.id = tag_id
        AND tg.user_id = (SELECT auth.uid())
    )
  );

DROP POLICY IF EXISTS transaction_tags_delete_own ON public.transaction_tags;
CREATE POLICY transaction_tags_delete_own ON public.transaction_tags
  FOR DELETE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.transactions t
      WHERE t.id = transaction_id
        AND t.user_id = (SELECT auth.uid())
        AND (SELECT public.is_allowed_user())
    )
  );
