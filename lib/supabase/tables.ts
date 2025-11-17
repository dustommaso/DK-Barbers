const DATABASE_SCHEMA = process.env.DATABASE_SCHEMA || 'dk_barbers';

export const TABLES = {
  PROFILES: `${DATABASE_SCHEMA}_profiles`,
  OPERATORS: `${DATABASE_SCHEMA}_operators`,
  SERVICES: `${DATABASE_SCHEMA}_services`,
  APPOINTMENTS: `${DATABASE_SCHEMA}_appointments`,
  OPENING_HOURS: `${DATABASE_SCHEMA}_opening_hours`,
  SPECIAL_CLOSURES: `${DATABASE_SCHEMA}_special_closures`,
  WHATSAPP_SETTINGS: `${DATABASE_SCHEMA}_whatsapp_settings`,
} as const;
