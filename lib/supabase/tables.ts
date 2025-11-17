const schema = process.env.DATABASE_SCHEMA || 'dk_barbers'

export const TABLES = {
  PROFILES: `${schema}_profiles`,
  OPERATORS: `${schema}_operators`,
  SERVICES: `${schema}_services`,
  APPOINTMENTS: `${schema}_appointments`,
  OPENING_HOURS: `${schema}_opening_hours`,
  WHATSAPP_SETTINGS: `${schema}_whatsapp_settings`,
  CLIENTS: `${schema}_clients`,
} as const
