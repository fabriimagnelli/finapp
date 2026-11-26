-- Asegura que el usuario único autorizado en allowlist quede confirmado en auth.users
-- La clave de servidor SUPABASE_OWNER_AUTH_KEY se sincroniza vía entorno y no se almacena en git.
UPDATE auth.users
SET email_confirmed_at = COALESCE(email_confirmed_at, now()),
    updated_at = now()
WHERE lower(email) = 'lionelmagnelli@gmail.com';
