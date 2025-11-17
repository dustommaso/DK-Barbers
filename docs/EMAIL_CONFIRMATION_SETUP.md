# Setup Email Confirmation & App Identification

## Cosa è stato implementato

### 1. Conferma Email Riabilitata

Gli utenti ora devono confermare il loro indirizzo email prima di poter accedere:
- Durante la registrazione, l'utente riceve una email con un link di conferma
- Il profilo viene creato automaticamente via trigger dopo la conferma
- L'utente non può accedere finché non conferma l'email

### 2. Identificazione Applicazione (App Tagging)

Ogni utente viene taggato con l'app di provenienza:
- Gli utenti DK Barbers hanno `app: 'dk_barbers'` nei loro metadata
- Il trigger crea il profilo solo per utenti con questo tag
- Questo permette di distinguere utenti di diverse app nello stesso database

## Come configurare Supabase

### Passo 1: Abilita Email Confirmation

1. Vai alla Dashboard Supabase → **Authentication** → **Providers**
2. Clicca su **Email**
3. Abilita "**Confirm email**"
4. Salva le modifiche

### Passo 2: Esegui il Trigger Script

Nel SQL Editor di Supabase, esegui lo script:
\`\`\`sql
-- File: scripts/ENABLE_EMAIL_CONFIRMATION_TRIGGER.sql
\`\`\`

Questo crea il trigger che:
- Monitora la tabella `auth.users`
- Quando un nuovo utente viene creato
- Se ha `app: 'dk_barbers'` nei metadata
- Crea automaticamente il profilo in `dk_barbers.profiles`

### Passo 3: Configura Email Templates (Opzionale)

Personalizza le email inviate da Supabase:
1. **Authentication** → **Email Templates**
2. Modifica il template "Confirm signup"
3. Personalizza testo, logo e stile

## Come funziona il flusso

1. **Utente si registra** → viene creato in `auth.users` con `email_confirmed_at = NULL`
2. **Email inviata** → Supabase invia email con link di conferma
3. **Utente clicca link** → email viene confermata (`email_confirmed_at` viene impostato)
4. **Trigger attivato** → crea automaticamente profilo in `dk_barbers.profiles`
5. **Utente può accedere** → con email e password

## Filtrare utenti per app

### Nel Database

Trova tutti gli utenti DK Barbers:
\`\`\`sql
SELECT id, email, raw_user_meta_data->>'app' as app
FROM auth.users
WHERE raw_user_meta_data->>'app' = 'dk_barbers';
\`\`\`

### Nell'applicazione

Verifica l'app dell'utente:
\`\`\`typescript
const { data: { user } } = await supabase.auth.getUser();
const userApp = user?.user_metadata?.app; // 'dk_barbers'
\`\`\`

## Troubleshooting

### Email non arriva?

1. Controlla la spam folder
2. In sviluppo, Supabase potrebbe non inviare email reali
3. Controlla i logs: **Authentication** → **Logs**
4. Configura SMTP personalizzato in produzione

### Profilo non creato?

Verifica che il trigger esista:
\`\`\`sql
SELECT * FROM pg_trigger WHERE tgname = 'on_auth_user_created_dk_barbers';
\`\`\`

### Utenti esistenti

Gli utenti creati prima non hanno il tag `app`. Per aggiungerlo:
\`\`\`sql
UPDATE auth.users
SET raw_user_meta_data = raw_user_meta_data || '{"app": "dk_barbers"}'::jsonb
WHERE email LIKE '%@dkbarbers.com'; -- o altro criterio
