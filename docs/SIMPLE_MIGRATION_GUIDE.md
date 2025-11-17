# Guida Migrazione Semplice DK Barbers

## Metodo Consigliato: pg_dump/pg_restore

### Step 1: Installa PostgreSQL Client

**Mac:**
\`\`\`bash
brew install postgresql
\`\`\`

**Windows:**
Scarica da https://www.postgresql.org/download/windows/

**Linux:**
\`\`\`bash
sudo apt-get install postgresql-client
\`\`\`

### Step 2: Ottieni Connection String

**Dal VECCHIO progetto Supabase:**
- Vai su Settings → Database
- Copia la "Connection string" (URI mode)
- Esempio: `postgresql://postgres:[PASSWORD]@db.[PROJECT].supabase.co:5432/postgres`

**Dal NUOVO progetto Supabase:**
- Fai lo stesso

### Step 3: Esporta i Dati

\`\`\`bash
# Esporta SOLO lo schema dk_barbers dal vecchio progetto
pg_dump "postgresql://postgres:[OLD_PASSWORD]@db.[OLD_PROJECT].supabase.co:5432/postgres" \
  --schema=dk_barbers \
  --data-only \
  --file=dk_barbers_data.sql
\`\`\`

### Step 4: Importa nel Nuovo Progetto

\`\`\`bash
# Assicurati che lo schema dk_barbers esista già (esegui NEW_PROJECT_001_setup_dk_barbers_schema.sql prima)

# Importa i dati
psql "postgresql://postgres:[NEW_PASSWORD]@db.[NEW_PROJECT].supabase.co:5432/postgres" \
  --file=dk_barbers_data.sql
\`\`\`

## Metodo Alternativo: Dalla Dashboard Supabase

Se pg_dump non funziona, usa la dashboard:

### Per ogni tabella (profiles, operators, services, appointments, etc.):

**Vecchio progetto:**
1. Vai su Table Editor
2. Seleziona la tabella (es: `dk_barbers.operators`)
3. Clicca "..." → "Download as CSV"
4. Salva il file

**Nuovo progetto:**
1. Vai su Table Editor  
2. Seleziona la stessa tabella
3. Clicca "Insert" → "Import data from CSV"
4. Carica il file salvato

**Ordine di importazione (per rispettare le foreign keys):**
1. profiles
2. operators
3. services  
4. opening_hours
5. special_closures
6. appointments

## Metodo Manuale: Copia Tabella per Tabella

Se hai pochi dati, puoi copiare manualmente:

**Vecchio progetto - SQL Editor:**
\`\`\`sql
SELECT * FROM dk_barbers.operators;
\`\`\`

Copia i risultati, poi nel **Nuovo progetto**:
\`\`\`sql
INSERT INTO dk_barbers.operators (id, name, email, phone, avatar_url, bio, is_active, created_at)
VALUES 
  -- Incolla qui i valori copiati
  ('uuid-1', 'Mario Rossi', 'mario@email.com', '1234567890', NULL, NULL, true, '2024-01-01');
\`\`\`

## Verifica dopo la Migrazione

\`\`\`sql
-- Controlla che i dati siano stati importati
SELECT 'profiles' as table_name, COUNT(*) as count FROM dk_barbers.profiles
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
