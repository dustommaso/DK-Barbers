# Guida alla Migrazione su Nuovo Progetto Supabase

Questa guida ti aiuterà a migrare il database DK Barbers in un nuovo progetto Supabase separato.

## Vantaggi

- ✅ Isolamento completo da altre applicazioni
- ✅ Nessun conflitto di tabelle o policies
- ✅ Gestione indipendente (backup, scaling, billing)
- ✅ Più semplice: usa lo schema `public` standard

## Passi per la Migrazione

### 1. Crea un Nuovo Progetto Supabase

1. Vai su [supabase.com](https://supabase.com)
2. Crea un nuovo progetto chiamato "DK Barbers" (o come preferisci)
3. Annota:
   - Project URL (es: `https://xxxxx.supabase.co`)
   - Anon/Public Key
   - Service Role Key

### 2. Setup Database nel Nuovo Progetto

Nel nuovo progetto Supabase:

1. Vai su **SQL Editor**
2. Copia e incolla il contenuto di `scripts/NEW_PROJECT_001_setup_database.sql`
3. Esegui lo script
4. Verifica che tutte le tabelle siano state create

### 3. Esporta i Dati dal Vecchio Progetto

Nel vecchio progetto Supabase:

1. Vai su **SQL Editor**
2. Copia e incolla il contenuto di `scripts/NEW_PROJECT_002_export_data.sql`
3. Esegui lo script
4. Copia tutti gli output (i comandi INSERT generati)
5. Salvali in un file temporaneo

### 4. Importa i Dati nel Nuovo Progetto

Nel nuovo progetto Supabase:

1. Vai su **SQL Editor**
2. Incolla tutti i comandi INSERT copiati al passo precedente
3. Esegui lo script
4. Verifica che i dati siano stati importati correttamente

### 5. Aggiorna le Variabili d'Ambiente

Nel tuo progetto v0 (o Vercel):

1. Vai nelle impostazioni del progetto
2. Aggiorna le variabili d'ambiente con i valori del NUOVO progetto:
   \`\`\`
   SUPABASE_URL=https://xxxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
   SUPABASE_ANON_KEY=eyJhb...
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhb...
   SUPABASE_SERVICE_ROLE_KEY=eyJhb...
   \`\`\`

3. Salva le modifiche

### 6. Deploy dell'Applicazione Aggiornata

Dopo aver aggiornato il codice (vedi prossimo passo), fai il deploy:

1. Su v0: clicca "Publish" per deployare su Vercel
2. O via GitHub: fai push delle modifiche e Vercel farà il deploy automatico

### 7. Test

1. Prova a registrare un nuovo utente
2. Verifica che il profilo venga creato automaticamente
3. Prova a creare una prenotazione
4. Verifica che tutto funzioni come prima

## Note Importanti

- ⚠️ Gli utenti esistenti dovranno registrarsi di nuovo nel nuovo progetto (l'autenticazione è separata)
- ⚠️ Se vuoi mantenere gli utenti esistenti, devi anche esportare/importare dalla tabella `auth.users` (più complesso)
- ✅ I dati delle prenotazioni, operatori e servizi verranno tutti migrati
- ✅ Le RLS policies sono già configurate nel nuovo progetto

## Rollback

Se qualcosa va storto, puoi sempre tornare al vecchio progetto:

1. Ripristina le vecchie variabili d'ambiente
2. Fai il redeploy dell'app

Il vecchio progetto rimane intatto finché non lo elimini manualmente.

## Supporto

Per problemi o domande sulla migrazione, controlla i log di Supabase nella sezione "Logs" del dashboard.
