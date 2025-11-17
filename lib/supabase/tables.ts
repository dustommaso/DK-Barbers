import { getCurrentTenant } from './tenant';
const DATABASE_SCHEMA = process.env.DATABASE_SCHEMA || 'dk_barbers';

export async function getTables() {
  const tenant = await getCurrentTenant();
  const schema = tenant?.database_schema || DATABASE_SCHEMA;
  
  console.log('[v0] getTables - Using database_schema for table names:', schema);
  
  return {
    PROFILES: `${schema}_profiles`,
    OPERATORS: `${schema}_operators`,
    SERVICES: `${schema}_services`,
    APPOINTMENTS: `${schema}_appointments`,
    OPENING_HOURS: `${schema}_opening_hours`,
    SPECIAL_CLOSURES: `${schema}_special_closures`,
    WHATSAPP_SETTINGS: `${schema}_whatsapp_settings`,
    TENANTS: 'dk_barbers_tenants', // Tenants table is always in dk_barbers
    SUPER_ADMINS: 'dk_barbers_super_admins', // Super admins table is always in dk_barbers
  } as const;
}

// Keep the old TABLES constant for backward compatibility (uses DATABASE_SCHEMA env var)
export const TABLES = {
  PROFILES: `${DATABASE_SCHEMA}_profiles`,
  OPERATORS: `${DATABASE_SCHEMA}_operators`,
  SERVICES: `${DATABASE_SCHEMA}_services`,
  APPOINTMENTS: `${DATABASE_SCHEMA}_appointments`,
  OPENING_HOURS: `${DATABASE_SCHEMA}_opening_hours`,
  SPECIAL_CLOSURES: `${DATABASE_SCHEMA}_special_closures`,
  WHATSAPP_SETTINGS: `${DATABASE_SCHEMA}_whatsapp_settings`,
  TENANTS: 'dk_barbers_tenants',
  SUPER_ADMINS: 'dk_barbers_super_admins',
} as const;
