# Guida al Deploy Multi-Cliente

Questa applicazione usa un'architettura **single-tenant per deploy** con database condiviso.

## Architettura

- **Un progetto Vercel = Un cliente**
- **Database Supabase condiviso** con schemi separati per cliente
- **Configurazione via environment variable**: `DATABASE_SCHEMA`

## Come Duplicare per un Nuovo Cliente

### Step 1: Prepara il Database

Ogni cliente ha il proprio schema nel database Supabase condiviso.

**Schemi esistenti:**
- `dk_barbers` - DK Barbers
- `buska_beauty` - Buska Beauty

Le views `public.{schema}_*` sono già create e pronte all'uso.

### Step 2: Duplica il Progetto su Vercel

**Opzione A: Clone dall'esistente**
1. Vercel Dashboard → Seleziona progetto DK Barbers
2. Settings → General → "Clone Project"
3. Rinomina il nuovo progetto (es: `buska-beauty`)

**Opzione B: Nuovo import da Git**
1. Fai fork/duplica il repository su GitHub
2. Vercel Dashboard → "Add New" → "Project"
3. Importa il nuovo repository

### Step 3: Configura Environment Variables

Per il nuovo progetto Vercel, imposta:

\`\`\`bash
# Schema Database (DIVERSO per ogni cliente!)
DATABASE_SCHEMA=buska_beauty

# Supabase (STESSO per tutti i clienti)
SUPABASE_URL=https://awzwfuokzmfgagbefdrw.supabase.co
NEXT_PUBLIC_SUPABASE_URL=https://awzwfuokzmfgagbefdrw.supabase.co
SUPABASE_ANON_KEY=eyJhbGc...
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...

# Supabase Auth Redirect (per development locale)
NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL=http://localhost:3000

# Twilio WhatsApp (opzionale, può essere diverso per cliente)
TWILIO_ACCOUNT_SID=...
TWILIO_AUTH_TOKEN=...
TWILIO_WHATSAPP_FROM=whatsapp:+...

# Vercel Blob Storage (opzionale, può essere condiviso o separato)
BLOB_READ_WRITE_TOKEN=...
\`\`\`

### Step 4: Deploy

1. Deploy il progetto su Vercel
2. Aggiungi il dominio personalizzato:
   - Settings → Domains
   - Aggiungi: `buskabeauty.com` (o il dominio del cliente)

### Step 5: Test

1. Accedi al nuovo dominio
2. Verifica che vengano caricati i dati corretti dal database
3. Testa registrazione, login, booking

## Personalizzazione per Cliente

### Modifiche al Codice
Se vuoi personalizzare l'app per un cliente specifico:
1. Crea un branch separato per quel cliente
2. Fai le modifiche (logo, colori, feature specifiche)
3. Deploy quel branch su Vercel

### Logo e Branding
I loghi sono in `public/images/`:
- `dk-barbers-logo.png` → Sostituisci con il logo del cliente
- Aggiorna `app/layout.tsx` per il title/description

### Colori
I colori sono definiti in `app/globals.css`:
- Modifica le variabili CSS per il tema del cliente

## Vantaggi di Questa Architettura

- ✅ **Domini indipendenti** - Ogni cliente ha il suo dominio
- ✅ **Deploy separati** - Puoi aggiornare un cliente senza toccare gli altri
- ✅ **Personalizzazione facile** - Ogni progetto può avere codice/design diverso
- ✅ **Database condiviso** - Dati isolati ma gestione centralizzata
- ✅ **Costi ottimizzati** - Un solo database Supabase

## Troubleshooting

**Problema: Vedo dati di un altro cliente**
- Verifica che `DATABASE_SCHEMA` sia impostato correttamente nelle env vars
- Controlla che le views `public.{schema}_*` esistano nel database

**Problema: Errore di connessione al database**
- Verifica che `SUPABASE_URL` e `SUPABASE_ANON_KEY` siano corretti
- Controlla che le RLS policies permettano l'accesso alle views public

**Problema: Login non funziona**
- Verifica che `NEXT_PUBLIC_SUPABASE_URL` sia impostato
- Controlla che il redirect URL sia configurato in Supabase Auth Settings
