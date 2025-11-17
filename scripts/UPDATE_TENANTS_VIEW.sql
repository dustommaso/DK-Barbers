-- Aggiorna la view dk_barbers_tenants per includere la colonna database_schema
DROP VIEW IF EXISTS public.dk_barbers_tenants CASCADE;

CREATE VIEW public.dk_barbers_tenants AS
SELECT 
  id,
  name,
  slug,
  email,
  phone,
  address,
  domain,
  subdomain,
  database_schema,
  logo_url,
  primary_color,
  secondary_color,
  is_active,
  settings,
  created_at,
  updated_at
FROM dk_barbers.tenants;

-- Permetti INSERT, UPDATE, DELETE sulla view
GRANT SELECT, INSERT, UPDATE, DELETE ON public.dk_barbers_tenants TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.dk_barbers_tenants TO anon;

COMMENT ON VIEW public.dk_barbers_tenants IS 'View per accedere ai tenant con supporto per schema separati';
