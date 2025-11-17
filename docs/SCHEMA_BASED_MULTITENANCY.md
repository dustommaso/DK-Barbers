# Schema-Based Multi-Tenancy

## Panoramica

Questo sistema permette ad ogni tenant di avere il proprio schema PostgreSQL separato nel database, garantendo isolamento completo dei dati.

## Come Funziona

Ogni tenant ha un campo `database_schema` che specifica quale schema PostgreSQL contiene i suoi dati:

- **Tenant 1 (DK Barbers)**: Schema `dk_barbers`
- **Tenant 2 (Cliente 2)**: Schema `cliente2_barbers`
- **Tenant 3 (Cliente 3)**: Schema `cliente3_barbers`

## Setup per un Nuovo Tenant

### 1. Creare lo Schema nel Database

\`\`\`sql
-- Crea un nuovo schema per il cliente
CREATE SCHEMA cliente2_barbers;

-- Copia la struttura delle tabelle da dk_barbers
CREATE TABLE cliente2_barbers.profiles (LIKE dk_barbers.profiles INCLUDING ALL);
CREATE TABLE cliente2_barbers.operators (LIKE dk_barbers.operators INCLUDING ALL);
CREATE TABLE cliente2_barbers.services (LIKE dk_barbers.services INCLUDING ALL);
CREATE TABLE cliente2_barbers.appointments (LIKE dk_barbers.appointments INCLUDING ALL);
CREATE TABLE cliente2_barbers.opening_hours (LIKE dk_barbers.opening_hours INCLUDING ALL);
CREATE TABLE cliente2_barbers.special_closures (LIKE dk_barbers.special_closures INCLUDING ALL);
CREATE TABLE cliente2_barbers.whatsapp_settings (LIKE dk_barbers.whatsapp_settings INCLUDING ALL);

-- Ricrea le RLS policies per il nuovo schema
ALTER TABLE cliente2_barbers.profiles ENABLE ROW LEVEL SECURITY;
-- ... copia tutte le policies ...
\`\`\`

### 2. Creare Views nello Schema Public

Per compatibilità con l'applicazione, crea views nel schema `public`:

\`\`\`sql
CREATE VIEW public.cliente2_barbers_profiles AS 
SELECT * FROM cliente2_barbers.profiles;

CREATE VIEW public.cliente2_barbers_operators AS 
SELECT * FROM cliente2_barbers.operators;

-- ... crea tutte le altre views ...
\`\`\`

### 3. Creare il Tenant nell'Interfaccia Super Admin

1. Vai su `/super-admin/login`
2. Accedi con le credenziali super admin
3. Clicca su "Nuovo Tenant"
4. Compila il form:
   - **Nome**: Cliente 2 Barbers
   - **Slug**: cliente2-barbers
   - **Database Schema**: `cliente2_barbers` ← IMPORTANTE
   - Altri campi opzionali...
5. Salva

## Vantaggi

- **Isolamento Completo**: Ogni tenant ha dati completamente separati
- **Sicurezza**: Impossibile accedere ai dati di altri tenant
- **Personalizzazione**: Ogni schema può avere strutture diverse
- **Backup Indipendenti**: Puoi fare backup per singolo tenant
- **Migrazioni Indipendenti**: Aggiorna uno schema senza toccare gli altri

## Svantaggi

- Setup più complesso per ogni nuovo tenant
- Devi gestire manualmente creazione schema e tabelle
- Query cross-tenant più complesse

## Script Utili

### Script per Clonare lo Schema

\`\`\`sql
-- Script completo per creare un nuovo schema tenant
-- Sostituisci 'new_tenant' con il nome desiderato

CREATE SCHEMA new_tenant;

-- Copia tutte le tabelle
DO $$
DECLARE
    table_name TEXT;
BEGIN
    FOR table_name IN 
        SELECT tablename FROM pg_tables WHERE schemaname = 'dk_barbers'
    LOOP
        EXECUTE format('CREATE TABLE new_tenant.%I (LIKE dk_barbers.%I INCLUDING ALL)', 
                      table_name, table_name);
    END LOOP;
END$$;

-- Copia tutte le RLS policies
-- (script complesso - meglio farlo manualmente)
\`\`\`

## Migrazione da Row-Level a Schema-Based

Se hai già tenant che usano row-level multi-tenancy e vuoi spostarli a schema separati:

1. Esegui `STEP_5_ADD_SCHEMA_SUPPORT.sql`
2. Crea il nuovo schema
3. Migra i dati: `INSERT INTO new_schema.table SELECT * FROM old_schema.table WHERE tenant_id = 'xxx'`
4. Aggiorna il campo `database_schema` del tenant
5. Testa e verifica

## Note Importanti

- Il campo `tenant_id` diventa opzionale negli schema separati
- Mantieni comunque le RLS policies per sicurezza extra
- L'app usa le views in `public` schema per compatibilità
