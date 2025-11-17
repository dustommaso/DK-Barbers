# Guida Deploy: Progetti Vercel Separati

## Architettura Semplificata

Questa applicazione ora usa un'architettura **single-tenant semplificata**:

- ✅ Una variabile d'ambiente `DATABASE_SCHEMA` determina quale schema database usare
- ✅ `TABLES` è un oggetto statico che usa `DATABASE_SCHEMA` per costruire i nomi delle tabelle
- ✅ Niente logica complessa di tenant switching o detection
- ✅ Ogni deploy Vercel punta a un singolo tenant/schema

## Prerequisiti

- Account GitHub
- Account Vercel
- Database Supabase con schemi creati:
  - `dk_barbers` (schema principale)
  - `buska_beauty` (o altri tenant)

## Step 1: Push del Codice su GitHub

\`\`\`bash
# Dalla cartella del progetto
git init
git add .
git commit -m "Initial commit - DK Barbers"
git remote add origin https://github.com/TUO_USERNAME/TUA_REPOSITORY.git
git branch -M main
git push -u origin main
\`\`\`

## Step 2: Primo Deploy (DK Barbers)

1. Vai su [vercel.com/new](https://vercel.com/new)
2. Clicca "Import Git Repository"
3. Seleziona la tua repository GitHub
4. **Nome progetto**: `dk-barbers`
5. **Configura Environment Variables**:

\`\`\`
DATABASE_SCHEMA=dk_barbers
SUPABASE_URL=https://tuo-progetto.supabase.co
SUPABASE_ANON_KEY=eyJhbG...
SUPABASE_SERVICE_ROLE_KEY=eyJhbG...
NEXT_PUBLIC_SUPABASE_URL=https://tuo-progetto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbG...
TWILIO_ACCOUNT_SID=...
TWILIO_AUTH_TOKEN=...
TWILIO_WHATSAPP_FROM=...
BLOB_READ_WRITE_TOKEN=...
\`\`\`

6. Clicca **"Deploy"**

## Step 3: Secondo Deploy (Buska Beauty)

1. Torna su [vercel.com/new](https://vercel.com/new)
2. Importa **la stessa repository** GitHub
3. **Nome progetto**: `buska-beauty`
4. **Configura Environment Variables** (cambia SOLO `DATABASE_SCHEMA`):

\`\`\`
DATABASE_SCHEMA=buska_beauty
SUPABASE_URL=https://tuo-progetto.supabase.co
SUPABASE_ANON_KEY=eyJhbG...
(... tutte le altre uguali a DK Barbers)
\`\`\`

5. Clicca **"Deploy"**

## Step 4: Configura Domini

### Per DK Barbers:
1. Vercel Dashboard → Progetto `dk-barbers` → Settings → Domains
2. Aggiungi: `dkbarbers.com` (o il tuo dominio)

### Per Buska Beauty:
1. Vercel Dashboard → Progetto `buska-beauty` → Settings → Domains
2. Aggiungi: `buskabeauty.com` (o il tuo dominio)

## Risultato Finale

✅ **DK Barbers**: `https://dkbarbers.com` → Schema `dk_barbers`
✅ **Buska Beauty**: `https://buskabeauty.com` → Schema `buska_beauty`
✅ **Database Condiviso**: Supabase con dati isolati per schema

## Vantaggi di Questa Architettura

- ✅ **Semplice**: Nessuna logica complessa di tenant detection
- ✅ **Isolato**: Ogni cliente ha il suo deploy separato
- ✅ **Flessibile**: Puoi personalizzare il codice per ogni cliente
- ✅ **Sicuro**: Deploy indipendenti = nessun rischio di impatti cross-tenant
- ✅ **Economico**: Database condiviso, ma deploy separati

## Aggiungere Nuovi Tenant

Per aggiungere un nuovo cliente:

1. **Crea lo schema database** in Supabase:
   \`\`\`sql
   -- Esegui lo script CREATE_NEW_TENANT_SCHEMA.sql
   -- modificando il nome schema
   \`\`\`

2. **Duplica il deploy**:
   - Vai su Vercel → Import Git
   - Seleziona la stessa repository
   - Nome progetto: `nuovo-cliente`
   - Env var: `DATABASE_SCHEMA=nuovo_cliente`

3. **Configura il dominio**: Settings → Domains

Fatto! Il nuovo cliente è online.
