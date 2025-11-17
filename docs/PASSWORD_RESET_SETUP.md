# Setup Recupero Password

## Problema: Link di reset punta a localhost o dà errore 404

Quando l'utente richiede il reset della password, Supabase invia un'email con un link. Se il link punta a `localhost:3000` o dà errore 404, segui questa guida.

## Soluzione

### 1. Configura la variabile d'ambiente

Aggiungi questa variabile nelle impostazioni del tuo progetto (Vars nella sidebar):

\`\`\`
NEXT_PUBLIC_APP_URL=https://tuo-dominio.vercel.app
\`\`\`

Oppure usa l'URL di preview se sei in fase di test:
\`\`\`
NEXT_PUBLIC_APP_URL=https://tua-preview-url.vercel.app
\`\`\`

### 2. Configura Supabase Redirect URLs

Vai su [Dashboard Supabase](https://supabase.com/dashboard) → Il tuo progetto → Authentication → URL Configuration:

**Redirect URLs** - Aggiungi tutti questi URL:
- `https://tuo-dominio.vercel.app/auth/callback`
- `https://tuo-dominio.vercel.app/auth/update-password`
- `https://tua-preview-url.vercel.app/auth/callback` (se usi preview)
- `https://tua-preview-url.vercel.app/auth/update-password` (se usi preview)
- `http://localhost:3000/auth/callback` (solo per sviluppo locale)
- `http://localhost:3000/auth/update-password` (solo per sviluppo locale)

**Site URL** - Imposta:
- `https://tuo-dominio.vercel.app` (produzione)

### 3. Come funziona il flusso

1. L'utente visita `/auth/reset-password` e inserisce la sua email
2. Supabase invia un'email con un link che punta a `/auth/callback?code=...&next=/auth/update-password`
3. Il callback route gestisce l'exchange del code per creare una sessione valida
4. L'utente viene reindirizzato a `/auth/update-password` dove può inserire la nuova password
5. Dopo il reset, viene reindirizzato al login

### 4. Testa il flusso

1. Vai su `/auth/reset-password`
2. Inserisci la tua email
3. Controlla l'email ricevuta
4. Il link dovrebbe ora puntare al tuo dominio corretto e funzionare

## Note

- Il link di reset scade dopo 60 minuti
- Se l'email non arriva, controlla la cartella spam
- In sviluppo locale, puoi usare `localhost:3000` nelle redirect URLs
- Il callback route è necessario per gestire correttamente il token di Supabase
