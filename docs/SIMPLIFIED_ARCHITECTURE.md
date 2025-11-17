# Architettura Semplificata - Single Tenant per Deploy

## Cosa È Cambiato

L'applicazione è stata semplificata da una **architettura multi-tenant dinamica** a una **architettura single-tenant per deploy**.

### Prima (Multi-Tenant Dinamico)
- ❌ Logica complessa di tenant detection tramite dominio/subdomain
- ❌ Tenant switcher per cambiare tenant in runtime
- ❌ Super admin panel per gestire tutti i tenant
- ❌ Cookie per memorizzare tenant selezionato
- ❌ Funzioni async `getTables()` e hook `useTenantTables()`

### Dopo (Single-Tenant per Deploy)
- ✅ Una variabile d'ambiente: `DATABASE_SCHEMA`
- ✅ Nomi tabelle statici basati su env var
- ✅ Un progetto Vercel = Un cliente
- ✅ Codice più semplice e manutenibile
- ✅ Database condiviso con schemi isolati

## Come Funziona

### 1. Configurazione Schema
\`\`\`typescript
// lib/supabase/tables.ts
const DATABASE_SCHEMA = process.env.DATABASE_SCHEMA || 'dk_barbers'

export const TABLES = {
  PROFILES: `${DATABASE_SCHEMA}_profiles`,
  OPERATORS: `${DATABASE_SCHEMA}_operators`,
  // ...
}
\`\`\`

### 2. Environment Variables per Progetto

**Progetto DK Barbers:**
\`\`\`
DATABASE_SCHEMA=dk_barbers
\`\`\`

**Progetto Buska Beauty:**
\`\`\`
DATABASE_SCHEMA=buska_beauty
\`\`\`

### 3. Deploy Separati
- **dkbarbers.com** → Progetto Vercel 1 → Schema `dk_barbers`
- **buskabeauty.com** → Progetto Vercel 2 → Schema `buska_beauty`

## File Rimossi

I seguenti file non sono più necessari:
- `hooks/use-tenant-tables.ts`
- `lib/supabase/use-tables.ts`
- `components/tenant-switcher.tsx`
- `app/api/switch-tenant/route.ts`
- `app/api/current-tenant/route.ts`
- Tutto `app/super-admin/*`
- `components/super-admin-tenant-form.tsx`
- `lib/supabase/tenant-aware.ts`
- `docs/TENANT_TABLES_MIGRATION.md`

## File Semplificati

- `lib/supabase/tables.ts` - Usa env var invece di async detection
- `lib/supabase/tenant.ts` - Solo helper per schema name

## Migrazione per Nuovi Clienti

Vedi `DEPLOYMENT_GUIDE.md` per istruzioni complete su come duplicare l'app per un nuovo cliente.
