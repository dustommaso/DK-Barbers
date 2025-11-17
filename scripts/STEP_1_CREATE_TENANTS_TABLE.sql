-- STEP 1: Multi-Tenancy Foundation
-- This script creates the tenants table and adds tenant_id to all dk_barbers tables
-- REVERSIBLE: You can drop the tenant_id columns and tenants table to revert

-- Create tenants table to manage multiple businesses
CREATE TABLE IF NOT EXISTS dk_barbers.tenants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Business information
  name TEXT NOT NULL, -- Business name (e.g., "DK Barbers", "Mario's Salon")
  slug TEXT UNIQUE NOT NULL, -- URL-friendly identifier (e.g., "dk-barbers", "marios-salon")
  domain TEXT UNIQUE, -- Custom domain (e.g., "dkbarbers.com")
  subdomain TEXT UNIQUE, -- Vercel subdomain (e.g., "dk-barbers.vercel.app")
  
  -- Branding
  logo_url TEXT,
  primary_color TEXT DEFAULT '#000000',
  secondary_color TEXT DEFAULT '#666666',
  
  -- Contact & Settings
  email TEXT,
  phone TEXT,
  address TEXT,
  
  -- Status
  is_active BOOLEAN DEFAULT TRUE,
  
  -- Metadata
  settings JSONB DEFAULT '{}'::jsonb
);

-- Add RLS to tenants table
ALTER TABLE dk_barbers.tenants ENABLE ROW LEVEL SECURITY;

-- Policy: Everyone can view active tenants
CREATE POLICY "Everyone can view active tenants"
  ON dk_barbers.tenants FOR SELECT
  USING (is_active = true);

-- Policy: Only super admins can manage tenants
CREATE POLICY "Super admins can manage tenants"
  ON dk_barbers.tenants FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM dk_barbers.profiles
      WHERE id = auth.uid() AND role = 'super_admin'
    )
  );

-- Add tenant_id to all dk_barbers tables
-- These columns are nullable initially to not break existing data
ALTER TABLE dk_barbers.profiles 
  ADD COLUMN IF NOT EXISTS tenant_id UUID REFERENCES dk_barbers.tenants(id) ON DELETE CASCADE;

ALTER TABLE dk_barbers.operators 
  ADD COLUMN IF NOT EXISTS tenant_id UUID REFERENCES dk_barbers.tenants(id) ON DELETE CASCADE;

ALTER TABLE dk_barbers.services 
  ADD COLUMN IF NOT EXISTS tenant_id UUID REFERENCES dk_barbers.tenants(id) ON DELETE CASCADE;

ALTER TABLE dk_barbers.appointments 
  ADD COLUMN IF NOT EXISTS tenant_id UUID REFERENCES dk_barbers.tenants(id) ON DELETE CASCADE;

ALTER TABLE dk_barbers.opening_hours 
  ADD COLUMN IF NOT EXISTS tenant_id UUID REFERENCES dk_barbers.tenants(id) ON DELETE CASCADE;

ALTER TABLE dk_barbers.special_closures 
  ADD COLUMN IF NOT EXISTS tenant_id UUID REFERENCES dk_barbers.tenants(id) ON DELETE CASCADE;

ALTER TABLE dk_barbers.whatsapp_settings 
  ADD COLUMN IF NOT EXISTS tenant_id UUID REFERENCES dk_barbers.tenants(id) ON DELETE CASCADE;

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_profiles_tenant_id ON dk_barbers.profiles(tenant_id);
CREATE INDEX IF NOT EXISTS idx_operators_tenant_id ON dk_barbers.operators(tenant_id);
CREATE INDEX IF NOT EXISTS idx_services_tenant_id ON dk_barbers.services(tenant_id);
CREATE INDEX IF NOT EXISTS idx_appointments_tenant_id ON dk_barbers.appointments(tenant_id);
CREATE INDEX IF NOT EXISTS idx_opening_hours_tenant_id ON dk_barbers.opening_hours(tenant_id);
CREATE INDEX IF NOT EXISTS idx_special_closures_tenant_id ON dk_barbers.special_closures(tenant_id);
CREATE INDEX IF NOT EXISTS idx_whatsapp_settings_tenant_id ON dk_barbers.whatsapp_settings(tenant_id);

-- Insert default tenant for existing data (DK Barbers)
INSERT INTO dk_barbers.tenants (
  name, 
  slug, 
  subdomain,
  email,
  is_active
) VALUES (
  'DK Barbers',
  'dk-barbers',
  'dk-barbers.vercel.app',
  'info@dkbarbers.com',
  true
) ON CONFLICT (slug) DO NOTHING
RETURNING id;

-- Note: After running this script, you need to update existing records
-- with the tenant_id. Run STEP_2 script next.

COMMENT ON TABLE dk_barbers.tenants IS 'Multi-tenant support: stores business/client information';
COMMENT ON COLUMN dk_barbers.profiles.tenant_id IS 'Multi-tenant: links profile to specific business';
