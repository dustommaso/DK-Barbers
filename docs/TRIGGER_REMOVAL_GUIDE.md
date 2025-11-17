# Guida alla Rimozione dei Trigger di Profilo

## Problema
Quando un utente si registra, Supabase prova a creare automaticamente un profilo tramite un trigger del database, ma questo trigger sta fallendo causando l'errore "Database error creating new user".

## Soluzione
Rimuovere TUTTI i trigger automatici e lasciare che l'applicazione gestisca manualmente la creazione del profilo.

## Passi da Seguire

### 1. Esegui lo Script SQL
Nel tuo progetto Supabase, vai su **SQL Editor** ed esegui lo script `REMOVE_ALL_PROFILE_TRIGGERS.sql`.

### 2. Verifica i Risultati
Lo script mostrerà prima tutti i trigger esistenti, poi li rimuoverà, e infine verificherà che siano stati eliminati.

### 3. Testa la Registrazione
Dopo aver eseguito lo script, prova a registrare un nuovo utente. L'applicazione ora:
1. Crea l'utente con `admin.createUser()`
2. Crea manualmente il profilo in `dk_barbers.profiles`
3. Autentica l'utente

## Come Funziona Ora
L'app gestisce completamente la creazione del profilo tramite il file `app/auth/sign-up/actions.ts`:
- Usa il service role key per creare l'utente
- Inserisce manualmente il profilo nella tabella corretta
- Non dipende più dai trigger del database

## Se il Problema Persiste
Se dopo aver rimosso i trigger l'errore persiste, potrebbe essere un problema con:
- Le RLS policies che bloccano l'inserimento
- Le variabili d'ambiente non aggiornate
- Il progetto Supabase non correttamente configurato
