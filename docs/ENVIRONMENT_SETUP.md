# Variabili d'Ambiente - Guida Completa

## Problema Identificato

L'errore "Database error creating new user" è causato da un trigger nel database che si attiva automaticamente quando viene creato un nuovo utente in `auth.users`. Questo trigger prova a inserire un record nella tabella `profiles`, ma sta fallendo.

## Verifica Variabili d'Ambiente

Assicurati che le seguenti variabili puntino al **nuovo progetto Supabase**:

### Variabili Client-side (NEXT_PUBLIC)
\`\`\`
NEXT_PUBLIC_SUPABASE_URL=https://[tuo-project-id].supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=[tua-anon-key]
\`\`\`

### Variabili Server-side
\`\`\`
SUPABASE_URL=https://[tuo-project-id].supabase.co
SUPABASE_ANON_KEY=[tua-anon-key]
SUPABASE_SERVICE_ROLE_KEY=[tua-service-role-key]
\`\`\`

### Variabili Database
\`\`\`
POSTGRES_URL=[connection-string]
POSTGRES_HOST=[host]
POSTGRES_DATABASE=[database-name]
POSTGRES_USER=[user]
POSTGRES_PASSWORD=[password]
\`\`\`

## Passaggi per Risolvere

1. **Esegui lo script SQL**: `CHECK_AND_DISABLE_TRIGGERS.sql` nel SQL Editor di Supabase
   - Questo disabilita tutti i trigger personalizzati che causano il problema
   
2. **Verifica le credenziali**: Vai su Vars nella sidebar e controlla che tutte le variabili puntino al nuovo progetto

3. **Prova la registrazione**: L'app ora gestisce manualmente la creazione del profilo

## Note Importanti

- Il nuovo progetto ha tabelle sia in `dk_barbers` che in `public`
- L'app usa lo schema `dk_barbers` tramite le costanti in `lib/supabase/tables.ts`
- Tuttavia, PostgreSQL di default cerca in `public`, quindi i trigger possono causare conflitti
- Disabilitando i trigger automatici e gestendo manualmente i profili, evitiamo questi problemi
