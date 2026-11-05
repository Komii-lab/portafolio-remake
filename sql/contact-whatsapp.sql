-- ============================================================================
-- contact-whatsapp.sql
-- Agrega WhatsApp/celular obligatorio al formulario de contacto.
-- El correo pasa a ser opcional.
--
-- Ejecutar completo en: Supabase Dashboard > SQL Editor.
-- Es idempotente: se puede volver a ejecutar.
-- ============================================================================

ALTER TABLE public.portfolio_contact
  ADD COLUMN IF NOT EXISTS phone TEXT;

ALTER TABLE public.portfolio_contact
  ADD COLUMN IF NOT EXISTS subject TEXT;

ALTER TABLE public.portfolio_contact
  ALTER COLUMN email DROP NOT NULL;
