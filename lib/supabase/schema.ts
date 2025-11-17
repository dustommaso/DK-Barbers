export const SCHEMA = 'dk_barbers';

// Helper function per costruire il nome della tabella con schema
export function table(name: string): string {
  return `${SCHEMA}.${name}`;
}

// Nomi delle tabelle con schema
export const TABLES = {
  profiles: table('profiles'),
  operators: table('operators'),
  services: table('services'),
  appointments: table('appointments'),
  opening_hours: table('opening_hours'),
  special_closures: table('special_closures'),
} as const;
