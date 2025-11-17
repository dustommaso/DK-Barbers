# Multi-Tenancy Implementation Guide

This guide explains how the multi-tenancy system works and how to manage multiple barbershop clients.

## Overview

The application now supports multiple barbershop businesses (tenants) using a single codebase and database. Each tenant has:
- Isolated data (customers, appointments, operators, services)
- Custom branding (logo, colors)
- Separate settings (opening hours, WhatsApp configuration)
- Optional custom domain

## Database Structure

### Tenants Table
Each tenant (business) has:
- `id`: Unique identifier
- `name`: Business name (e.g., "DK Barbers")
- `slug`: URL-friendly identifier (e.g., "dk-barbers")
- `domain`: Custom domain (optional, e.g., "dkbarbers.com")
- `subdomain`: Vercel subdomain (e.g., "dk-barbers.vercel.app")
- `logo_url`: Logo image URL
- `primary_color`, `secondary_color`: Brand colors
- `is_active`: Active status

### Data Isolation
All tables have a `tenant_id` foreign key:
- `profiles` - Customer and staff profiles
- `operators` - Barbers/operators
- `services` - Services offered
- `appointments` - Bookings
- `opening_hours` - Business hours
- `special_closures` - Holidays/closures
- `whatsapp_settings` - WhatsApp notification settings

Row-Level Security (RLS) policies automatically filter data by tenant_id.

## Implementation Steps (Already Done)

### Step 1: Database Setup
\`\`\`sql
-- Run: scripts/STEP_1_CREATE_TENANTS_TABLE.sql
-- Creates tenants table and adds tenant_id columns
\`\`\`

### Step 2: Migrate Existing Data
\`\`\`sql
-- Run: scripts/STEP_2_MIGRATE_EXISTING_DATA.sql
-- Updates existing records to belong to default tenant (DK Barbers)
\`\`\`

### Step 3: Update RLS Policies
\`\`\`sql
-- Run: scripts/STEP_3_UPDATE_RLS_POLICIES.sql
-- Updates all security policies to filter by tenant
\`\`\`

## Adding a New Tenant (Client)

### 1. Create Tenant Record

\`\`\`sql
INSERT INTO dk_barbers.tenants (
  name, 
  slug, 
  subdomain,
  email,
  phone,
  logo_url,
  primary_color,
  secondary_color
) VALUES (
  'Mario Salon',
  'mario-salon',
  'mario-salon.vercel.app',
  'info@mariosaalon.com',
  '+39 123 456 789',
  '/images/mario-logo.png',
  '#FF5733',
  '#333333'
);
\`\`\`

### 2. Create Admin User

\`\`\`sql
-- First, register user via the app's sign-up page
-- Then update their profile:
UPDATE dk_barbers.profiles
SET 
  role = 'admin',
  tenant_id = (SELECT id FROM dk_barbers.tenants WHERE slug = 'mario-salon')
WHERE email = 'admin@mariosaalon.com';
\`\`\`

### 3. Configure Tenant Settings

The admin can now log in and configure:
- Operators (barbers)
- Services and pricing
- Opening hours
- Special closures
- WhatsApp notifications

## Multi-Domain Support (Future)

To support custom domains:

1. Add DNS record pointing to Vercel
2. Update tenant record with domain
3. Configure domain in Vercel dashboard
4. App automatically detects tenant by domain

## Security

- RLS policies ensure data isolation between tenants
- Users can only access data for their tenant
- Super admins can manage all tenants
- Tenant context determined by user's profile.tenant_id

## API Routes

All API routes automatically filter by tenant using RLS policies. No code changes needed.

## Reversibility

To revert multi-tenancy:

\`\`\`sql
-- 1. Remove RLS policies (restore from backup)
-- 2. Remove tenant_id columns
ALTER TABLE dk_barbers.profiles DROP COLUMN IF EXISTS tenant_id;
ALTER TABLE dk_barbers.operators DROP COLUMN IF EXISTS tenant_id;
-- ... repeat for all tables

-- 3. Drop tenants table
DROP TABLE IF EXISTS dk_barbers.tenants CASCADE;

-- 4. Drop helper function
DROP FUNCTION IF EXISTS dk_barbers.get_user_tenant_id();
\`\`\`

## Next Steps

To complete multi-tenancy UI:
1. Admin panel to manage tenants (super admin only)
2. Tenant switcher for super admins
3. Custom branding based on tenant settings
4. Domain-based tenant detection
