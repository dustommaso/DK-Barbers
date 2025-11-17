-- STEP 3: Update RLS Policies for Multi-Tenancy
-- This script updates all RLS policies to filter by tenant_id
-- REVERSIBLE: You can restore the old policies from backup

-- Helper function to get current user's tenant_id
CREATE OR REPLACE FUNCTION dk_barbers.get_user_tenant_id()
RETURNS UUID AS $$
BEGIN
  RETURN (
    SELECT tenant_id
    FROM dk_barbers.profiles
    WHERE id = auth.uid()
    LIMIT 1
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- PROFILES: Update policies to filter by tenant
DROP POLICY IF EXISTS "Users can view all profiles" ON dk_barbers.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON dk_barbers.profiles;

CREATE POLICY "Users can view profiles in same tenant"
  ON dk_barbers.profiles FOR SELECT
  USING (tenant_id = dk_barbers.get_user_tenant_id());

CREATE POLICY "Users can update own profile in same tenant"
  ON dk_barbers.profiles FOR UPDATE
  USING (id = auth.uid() AND tenant_id = dk_barbers.get_user_tenant_id());

-- OPERATORS: Update policies to filter by tenant
DROP POLICY IF EXISTS "Everyone can view active operators" ON dk_barbers.operators;
DROP POLICY IF EXISTS "Admins can manage operators" ON dk_barbers.operators;

CREATE POLICY "Users can view operators in same tenant"
  ON dk_barbers.operators FOR SELECT
  USING (tenant_id = dk_barbers.get_user_tenant_id() AND is_active = true);

CREATE POLICY "Admins can manage operators in same tenant"
  ON dk_barbers.operators FOR ALL
  USING (
    tenant_id = dk_barbers.get_user_tenant_id() AND
    EXISTS (
      SELECT 1 FROM dk_barbers.profiles
      WHERE id = auth.uid() AND role IN ('admin', 'super_admin')
    )
  );

-- SERVICES: Update policies to filter by tenant
DROP POLICY IF EXISTS "Everyone can view active services" ON dk_barbers.services;
DROP POLICY IF EXISTS "Admins can manage services" ON dk_barbers.services;

CREATE POLICY "Users can view services in same tenant"
  ON dk_barbers.services FOR SELECT
  USING (tenant_id = dk_barbers.get_user_tenant_id() AND is_active = true);

CREATE POLICY "Admins can manage services in same tenant"
  ON dk_barbers.services FOR ALL
  USING (
    tenant_id = dk_barbers.get_user_tenant_id() AND
    EXISTS (
      SELECT 1 FROM dk_barbers.profiles
      WHERE id = auth.uid() AND role IN ('admin', 'super_admin')
    )
  );

-- APPOINTMENTS: Update policies to filter by tenant
DROP POLICY IF EXISTS "Everyone can view appointments" ON dk_barbers.appointments;
DROP POLICY IF EXISTS "Users can create appointments" ON dk_barbers.appointments;
DROP POLICY IF EXISTS "Users can update own appointments" ON dk_barbers.appointments;
DROP POLICY IF EXISTS "Users can delete own appointments" ON dk_barbers.appointments;

CREATE POLICY "Users can view appointments in same tenant"
  ON dk_barbers.appointments FOR SELECT
  USING (tenant_id = dk_barbers.get_user_tenant_id());

CREATE POLICY "Users can create appointments in same tenant"
  ON dk_barbers.appointments FOR INSERT
  WITH CHECK (tenant_id = dk_barbers.get_user_tenant_id());

CREATE POLICY "Users can update own appointments in same tenant"
  ON dk_barbers.appointments FOR UPDATE
  USING (
    tenant_id = dk_barbers.get_user_tenant_id() AND
    (user_id = auth.uid() OR EXISTS (
      SELECT 1 FROM dk_barbers.profiles
      WHERE id = auth.uid() AND role IN ('admin', 'super_admin')
    ))
  );

CREATE POLICY "Users can delete own appointments in same tenant"
  ON dk_barbers.appointments FOR DELETE
  USING (
    tenant_id = dk_barbers.get_user_tenant_id() AND
    (user_id = auth.uid() OR EXISTS (
      SELECT 1 FROM dk_barbers.profiles
      WHERE id = auth.uid() AND role IN ('admin', 'super_admin')
    ))
  );

-- OPENING_HOURS: Update policies to filter by tenant
DROP POLICY IF EXISTS "Everyone can view opening hours" ON dk_barbers.opening_hours;
DROP POLICY IF EXISTS "Admins can manage opening hours" ON dk_barbers.opening_hours;

CREATE POLICY "Users can view opening hours in same tenant"
  ON dk_barbers.opening_hours FOR SELECT
  USING (tenant_id = dk_barbers.get_user_tenant_id());

CREATE POLICY "Admins can manage opening hours in same tenant"
  ON dk_barbers.opening_hours FOR ALL
  USING (
    tenant_id = dk_barbers.get_user_tenant_id() AND
    EXISTS (
      SELECT 1 FROM dk_barbers.profiles
      WHERE id = auth.uid() AND role IN ('admin', 'super_admin')
    )
  );

-- SPECIAL_CLOSURES: Update policies to filter by tenant
DROP POLICY IF EXISTS "Everyone can view special closures" ON dk_barbers.special_closures;
DROP POLICY IF EXISTS "Admins can manage special closures" ON dk_barbers.special_closures;

CREATE POLICY "Users can view special closures in same tenant"
  ON dk_barbers.special_closures FOR SELECT
  USING (tenant_id = dk_barbers.get_user_tenant_id());

CREATE POLICY "Admins can manage special closures in same tenant"
  ON dk_barbers.special_closures FOR ALL
  USING (
    tenant_id = dk_barbers.get_user_tenant_id() AND
    EXISTS (
      SELECT 1 FROM dk_barbers.profiles
      WHERE id = auth.uid() AND role IN ('admin', 'super_admin')
    )
  );

-- WHATSAPP_SETTINGS: Update policies to filter by tenant
DROP POLICY IF EXISTS "Everyone can view whatsapp settings" ON dk_barbers.whatsapp_settings;
DROP POLICY IF EXISTS "Admins can manage whatsapp settings" ON dk_barbers.whatsapp_settings;

CREATE POLICY "Users can view whatsapp settings in same tenant"
  ON dk_barbers.whatsapp_settings FOR SELECT
  USING (tenant_id = dk_barbers.get_user_tenant_id());

CREATE POLICY "Admins can manage whatsapp settings in same tenant"
  ON dk_barbers.whatsapp_settings FOR ALL
  USING (
    tenant_id = dk_barbers.get_user_tenant_id() AND
    EXISTS (
      SELECT 1 FROM dk_barbers.profiles
      WHERE id = auth.uid() AND role IN ('admin', 'super_admin')
    )
  );

COMMENT ON FUNCTION dk_barbers.get_user_tenant_id IS 'Helper function to get current users tenant_id for RLS policies';
