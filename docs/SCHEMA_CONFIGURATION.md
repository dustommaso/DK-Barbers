# Configurazione Schema dk_barbers

## Situazione Attuale

Il nuovo progetto Supabase ha:
- ✅ Schema `dk_barbers` con 6 tabelle e RLS configurato
- ✅ Schema `public` con 6 tabelle duplicate
- ❌ L'app usa i nomi delle tabelle senza schema, quindi usa `public` per default

## Soluzione

Per usare lo schema `dk_barbers` senza modificare tutte le query nell'app:

### Step 1: Configura il search_path del Database

Esegui lo script `SET_DEFAULT_SCHEMA_DK_BARBERS.sql` nel nuovo progetto Supabase.

Questo imposta `dk_barbers` come schema predefinito per tutti i ruoli Supabase.

### Step 2: Riavvia le Connessioni

Dalla dashboard Supabase:
1. Settings → Database
2. Connection Pooling → Restart (se disponibile)
3. Oppure attendi qualche minuto per il refresh automatico

### Step 3: Verifica

Testa una query nella SQL Editor:
\`\`\`sql
-- Questa query dovrebbe restituire i dati da dk_barbers.operators
SELECT * FROM operators LIMIT 1;
\`\`\`

### Step 4: Elimina le Tabelle Duplicate (Opzionale)

Una volta verificato che tutto funziona con `dk_barbers`, puoi eliminare le tabelle duplicate in `public`:

\`\`\`sql
DROP TABLE IF EXISTS public.appointments CASCADE;
DROP TABLE IF EXISTS public.opening_hours CASCADE;
DROP TABLE IF EXISTS public.operators CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;
DROP TABLE IF EXISTS public.services CASCADE;
DROP TABLE IF EXISTS public.special_closures CASCADE;
\`\`\`

## Come Funziona

Con `search_path` impostato su `dk_barbers, public`:
- Le query `SELECT * FROM operators` cercano prima in `dk_barbers`
- Se non trovano la tabella, cercano in `public`
- L'app non richiede modifiche al codice

## Vantaggi

- ✅ Nessuna modifica al codice dell'app necessaria
- ✅ Isolamento completo da altre app future
- ✅ Possibilità di avere più schemi nello stesso progetto
- ✅ Compatibile con il client Supabase JS standard

## Note Importanti

- Le variabili d'ambiente (`SUPABASE_URL`, `SUPABASE_ANON_KEY`, ecc.) sono già configurate correttamente
- Le RLS policies sono già attive su tutte le tabelle di `dk_barbers`
- Il trigger per creare i profili è già configurato
