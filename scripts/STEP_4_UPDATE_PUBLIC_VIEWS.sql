-- Step 4: Update public views to include tenant_id
-- This updates all the dk_barbers_* views in the public schema to include tenant_id

-- Drop existing views
DROP VIEW IF EXISTS public.dk_barbers_appointments CASCADE;
DROP VIEW IF EXISTS public.dk_barbers_opening_hours CASCADE;
DROP VIEW IF EXISTS public.dk_barbers_operators CASCADE;
DROP VIEW IF EXISTS public.dk_barbers_profiles CASCADE;
DROP VIEW IF EXISTS public.dk_barbers_services CASCADE;
DROP VIEW IF EXISTS public.dk_barbers_special_closures CASCADE;
DROP VIEW IF EXISTS public.dk_barbers_whatsapp_settings CASCADE;

-- Recreate views with tenant_id
CREATE VIEW public.dk_barbers_appointments AS
SELECT * FROM dk_barbers.appointments;

CREATE VIEW public.dk_barbers_opening_hours AS
SELECT * FROM dk_barbers.opening_hours;

CREATE VIEW public.dk_barbers_operators AS
SELECT * FROM dk_barbers.operators;

CREATE VIEW public.dk_barbers_profiles AS
SELECT * FROM dk_barbers.profiles;

CREATE VIEW public.dk_barbers_services AS
SELECT * FROM dk_barbers.services;

CREATE VIEW public.dk_barbers_special_closures AS
SELECT * FROM dk_barbers.special_closures;

CREATE VIEW public.dk_barbers_whatsapp_settings AS
SELECT * FROM dk_barbers.whatsapp_settings;

-- Create view for tenants table
CREATE VIEW public.dk_barbers_tenants AS
SELECT * FROM dk_barbers.tenants;

-- Grant access to views
GRANT SELECT, INSERT, UPDATE, DELETE ON public.dk_barbers_appointments TO authenticated, anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.dk_barbers_opening_hours TO authenticated, anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.dk_barbers_operators TO authenticated, anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.dk_barbers_profiles TO authenticated, anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.dk_barbers_services TO authenticated, anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.dk_barbers_special_closures TO authenticated, anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.dk_barbers_whatsapp_settings TO authenticated, anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.dk_barbers_tenants TO authenticated, anon;

-- Comments
COMMENT ON VIEW public.dk_barbers_appointments IS 'View of dk_barbers.appointments with tenant isolation via RLS';
COMMENT ON VIEW public.dk_barbers_opening_hours IS 'View of dk_barbers.opening_hours with tenant isolation via RLS';
COMMENT ON VIEW public.dk_barbers_operators IS 'View of dk_barbers.operators with tenant isolation via RLS';
COMMENT ON VIEW public.dk_barbers_profiles IS 'View of dk_barbers.profiles with tenant isolation via RLS';
COMMENT ON VIEW public.dk_barbers_services IS 'View of dk_barbers.services with tenant isolation via RLS';
COMMENT ON VIEW public.dk_barbers_special_closures IS 'View of dk_barbers.special_closures with tenant isolation via RLS';
COMMENT ON VIEW public.dk_barbers_whatsapp_settings IS 'View of dk_barbers.whatsapp_settings with tenant isolation via RLS';
COMMENT ON VIEW public.dk_barbers_tenants IS 'View of dk_barbers.tenants with tenant isolation via RLS';
