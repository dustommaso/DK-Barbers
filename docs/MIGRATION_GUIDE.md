# Guida alla Migrazione dello Schema DK Barbers

Questa guida ti spiega come migrare il database DK Barbers da un database Supabase a un altro utilizzando uno schema separato (`dk_barbers`).

## Prerequisiti

- Accesso al database Supabase SORGENTE (quello attuale)
- Accesso al database Supabase DESTINAZIONE (quello dove vuoi migrare)
- Tool `psql` installato oppure accesso al SQL Editor di Supabase

## Passaggi di Migrazione

### 1. Esegui lo Script di Creazione Schema

Nel database di **DESTINAZIONE**, esegui lo script:

\`\`\`bash
scripts/MIGRATION_001_create_dk_barbers_schema.sql
\`\`\`

Questo creerà:
- Schema `dk_barbers`
- Tutte le tabelle necessarie
- Tutte le RLS policies
- Tutti gli indexes
- Il trigger per la creazione automatica dei profili
- Dati di seed iniziali (operatori, servizi, orari)

### 2. Esporta i Dati dal Database Sorgente

Se vuoi migrare anche i dati esistenti (appuntamenti, utenti, ecc.), esegui:

\`\`\`bash
# Esporta solo i dati (senza schema)
pg_dump --data-only \
  --schema=public \
  --table=profiles \
  --table=operators \
  --table=services \
  --table=appointments \
  --table=opening_hours \
  --table=special_closures \
  -h YOUR_SOURCE_HOST \
  -U postgres \
  -d postgres \
  > dk_barbers_data.sql
\`\`\`

### 3. Modifica il File di Export

Apri `dk_barbers_data.sql` e sostituisci tutti i riferimenti `public.` con `dk_barbers.`:

\`\`\`bash
sed -i 's/public\./dk_barbers\./g' dk_barbers_data.sql
\`\`\`

### 4. Importa i Dati nel Database Destinazione

\`\`\`bash
psql -h YOUR_DEST_HOST \
  -U postgres \
  -d postgres \
  < dk_barbers_data.sql
\`\`\`

### 5. Aggiorna le Variabili d'Ambiente

Nel tuo progetto Vercel/v0, aggiorna le seguenti variabili d'ambiente con i valori del database di DESTINAZIONE:

\`\`\`env
SUPABASE_URL=https://your-new-project.supabase.co
NEXT_PUBLIC_SUPABASE_URL=https://your-new-project.supabase.co
SUPABASE_ANON_KEY=your-new-anon-key
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-new-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-new-service-role-key
POSTGRES_URL=postgresql://...
\`\`\`

Puoi trovare questi valori in:
- Supabase Dashboard → Settings → API

### 6. L'app è già configurata!

Il codice dell'applicazione è già stato aggiornato per usare lo schema `dk_barbers`. Non serve modificare altro.

## Verifica della Migrazione

Dopo la migrazione, verifica che tutto funzioni:

1. Accedi all'app
2. Verifica che gli operatori e servizi siano visibili
3. Prova a creare un nuovo appuntamento
4. Verifica che gli orari di apertura siano corretti
5. Controlla che gli appuntamenti esistenti (se migrati) siano visibili

## Query di Verifica

Esegui queste query nel database di DESTINAZIONE per verificare:

\`\`\`sql
-- Verifica tabelle create
SELECT tablename FROM pg_tables WHERE schemaname = 'dk_barbers';

-- Conta records per tabella
SELECT 'profiles' as table, COUNT(*) FROM dk_barbers.profiles
UNION ALL
SELECT 'operators', COUNT(*) FROM dk_barbers.operators
UNION ALL
SELECT 'services', COUNT(*) FROM dk_barbers.services
UNION ALL
SELECT 'appointments', COUNT(*) FROM dk_barbers.appointments
UNION ALL
SELECT 'opening_hours', COUNT(*) FROM dk_barbers.opening_hours
UNION ALL
SELECT 'special_closures', COUNT(*) FROM dk_barbers.special_closures;

-- Verifica RLS policies
SELECT schemaname, tablename, policyname
FROM pg_policies
WHERE schemaname = 'dk_barbers'
ORDER BY tablename, policyname;
\`\`\`

## Rollback

Se qualcosa va storto, puoi eliminare lo schema e ricominciare:

\`\`\`sql
DROP SCHEMA dk_barbers CASCADE;
\`\`\`

**ATTENZIONE**: Questo eliminerà tutti i dati nello schema `dk_barbers`.

## Supporto

Se incontri problemi durante la migrazione, verifica:
1. Che le credenziali del database siano corrette
2. Che l'utente PostgreSQL abbia i permessi necessari
3. Che non ci siano conflitti di nome con altri schemi/tabelle
4. I log dell'applicazione per eventuali errori di query
