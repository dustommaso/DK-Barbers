# Migrazione DK Barbers in Nuovo Progetto Supabase

## Panoramica
Questa guida ti aiuta a migrare DK Barbers in un nuovo progetto Supabase mantenendo lo schema `dk_barbers` separato.

## Vantaggi
- Isolamento completo da altre app nel progetto attuale
- Mantieni la struttura con schema separato per future app
- Database, auth e storage dedicati solo a DK Barbers
- Gestione indipendente di backup e scaling

## Passi per la Migrazione

### 1. Crea Nuovo Progetto Supabase
1. Vai su [Supabase Dashboard](https://app.supabase.com)
2. Clicca "New Project"
3. Scegli un nome (es. "DK Barbers")
4. Annota le credenziali del nuovo progetto

### 2. Esegui Script nel NUOVO Progetto
Nel nuovo progetto Supabase, esegui questi script nell'ordine:

**a) Crea lo schema e le tabelle:**
\`\`\`bash
NEW_PROJECT_001_setup_dk_barbers_schema.sql
\`\`\`
Questo crea lo schema `dk_barbers` con tutte le tabelle, policies e trigger.

### 3. Esporta i Dati dal Progetto Attuale
Nel progetto attuale, esegui:

**Se i dati sono già in `dk_barbers` schema:**
\`\`\`bash
NEW_PROJECT_002_export_from_dk_barbers.sql
\`\`\`

**Se i dati sono ancora in `public` schema:**
\`\`\`bash
NEW_PROJECT_002_export_from_public.sql
\`\`\`

Questo script genera i comandi INSERT con tutti i dati.

### 4. Importa i Dati nel Nuovo Progetto
Copia tutto l'output dello script di esportazione ed eseguilo nel nuovo progetto Supabase.

### 5. Aggiorna le Variabili d'Ambiente
Nel tuo progetto v0, aggiorna le variabili d'ambiente con le credenziali del nuovo progetto:

- `SUPABASE_URL` → URL del nuovo progetto
- `NEXT_PUBLIC_SUPABASE_URL` → URL del nuovo progetto
- `SUPABASE_ANON_KEY` → Anon key del nuovo progetto
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` → Anon key del nuovo progetto
- `SUPABASE_SERVICE_ROLE_KEY` → Service role key del nuovo progetto

### 6. Testa l'Applicazione
1. Riavvia l'applicazione
2. Prova il login con un utente esistente
3. Verifica che tutti i dati siano visibili
4. Testa la creazione di una nuova prenotazione

## Note Importanti

- **Il codice dell'app NON richiede modifiche** perché già usa lo schema `dk_barbers.` tramite le costanti in `lib/supabase/tables.ts`
- Gli utenti devono ricreare gli account nel nuovo progetto (la tabella `auth.users` è separata)
- Se hai immagini in Vercel Blob, quelle rimangono invariate
- Dopo la migrazione, puoi eliminare lo schema `dk_barbers` dal vecchio progetto

## Rollback
Se qualcosa va storto, mantieni il vecchio progetto attivo e aggiorna le variabili d'ambiente per tornare indietro.
