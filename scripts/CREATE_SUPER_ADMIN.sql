-- Create super admin table
CREATE TABLE IF NOT EXISTS dk_barbers.super_admins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert your email as super admin
INSERT INTO dk_barbers.super_admins (email) VALUES ('dustommaso@gmail.com')
ON CONFLICT (email) DO NOTHING;

-- Create view in public schema
CREATE OR REPLACE VIEW public.dk_barbers_super_admins AS
SELECT * FROM dk_barbers.super_admins;

-- Grant permissions
GRANT SELECT ON public.dk_barbers_super_admins TO authenticated;
GRANT SELECT ON dk_barbers.super_admins TO authenticated;

-- RLS policy
ALTER TABLE dk_barbers.super_admins ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Super admins can view their own record"
  ON dk_barbers.super_admins
  FOR SELECT
  TO authenticated
  USING (email = auth.jwt() ->> 'email');
