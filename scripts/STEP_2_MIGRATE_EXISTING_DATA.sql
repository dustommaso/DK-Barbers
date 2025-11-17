-- STEP 2: Migrate Existing Data to Default Tenant
-- This script updates all existing records to belong to the default tenant (DK Barbers)
-- REVERSIBLE: You can set tenant_id back to NULL to revert

-- Get the default tenant ID (DK Barbers)
DO $$
DECLARE
  default_tenant_id UUID;
BEGIN
  -- Get the DK Barbers tenant ID
  SELECT id INTO default_tenant_id
  FROM dk_barbers.tenants
  WHERE slug = 'dk-barbers'
  LIMIT 1;

  -- Update all existing records to belong to DK Barbers tenant
  IF default_tenant_id IS NOT NULL THEN
    UPDATE dk_barbers.profiles SET tenant_id = default_tenant_id WHERE tenant_id IS NULL;
    UPDATE dk_barbers.operators SET tenant_id = default_tenant_id WHERE tenant_id IS NULL;
    UPDATE dk_barbers.services SET tenant_id = default_tenant_id WHERE tenant_id IS NULL;
    UPDATE dk_barbers.appointments SET tenant_id = default_tenant_id WHERE tenant_id IS NULL;
    UPDATE dk_barbers.opening_hours SET tenant_id = default_tenant_id WHERE tenant_id IS NULL;
    UPDATE dk_barbers.special_closures SET tenant_id = default_tenant_id WHERE tenant_id IS NULL;
    UPDATE dk_barbers.whatsapp_settings SET tenant_id = default_tenant_id WHERE tenant_id IS NULL;
    
    RAISE NOTICE 'Successfully migrated existing data to tenant: %', default_tenant_id;
  ELSE
    RAISE EXCEPTION 'Default tenant not found. Please run STEP_1 first.';
  END IF;
END $$;

-- Now make tenant_id NOT NULL (after data migration)
-- Uncomment these after confirming data migration was successful:
-- ALTER TABLE dk_barbers.profiles ALTER COLUMN tenant_id SET NOT NULL;
-- ALTER TABLE dk_barbers.operators ALTER COLUMN tenant_id SET NOT NULL;
-- ALTER TABLE dk_barbers.services ALTER COLUMN tenant_id SET NOT NULL;
-- ALTER TABLE dk_barbers.appointments ALTER COLUMN tenant_id SET NOT NULL;
-- ALTER TABLE dk_barbers.opening_hours ALTER COLUMN tenant_id SET NOT NULL;
-- ALTER TABLE dk_barbers.special_closures ALTER COLUMN tenant_id SET NOT NULL;
-- ALTER TABLE dk_barbers.whatsapp_settings ALTER COLUMN tenant_id SET NOT NULL;
