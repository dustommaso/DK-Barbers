# Super Admin Setup Guide

L'area Super Admin è una sezione completamente separata dall'applicazione DK Barbers, dedicata alla gestione multi-tenant del sistema.

## Accesso Super Admin

### Credenziali
- **URL**: `/super-admin/login`
- **Email**: `dustommaso@gmail.com`
- **Password**: La tua password di Supabase

### Primo Accesso

1. **Esegui lo script SQL** per creare la tabella super admin:
   \`\`\`sql
   -- Esegui nel SQL Editor di Supabase
   -- File: scripts/CREATE_SUPER_ADMIN.sql
   \`\`\`

2. **Vai all'URL di login**:
   \`\`\`
   https://tuo-dominio.vercel.app/super-admin/login
   \`\`\`

3. **Inserisci le credenziali**:
   - Email: `dustommaso@gmail.com`
   - Password: La tua password

## Funzionalità Super Admin

### Gestione Tenant

Dall'area super admin puoi:

1. **Visualizzare tutti i tenant** configurati
2. **Creare nuovi tenant** per ogni cliente
3. **Modificare tenant esistenti**
4. **Attivare/Disattivare tenant**

### Configurazione Tenant

Per ogni tenant puoi configurare:

#### Informazioni Generali
- Nome tenant
- Slug (identificativo URL-friendly)
- Email di contatto
- Telefono
- Indirizzo fisico

#### Configurazione Dominio
- **Dominio personalizzato**: es. `www.barbershop-cliente.com`
- **Subdomain**: es. `cliente1.tuodominio.com`

#### Personalizzazione Brand
- Logo URL
- Colore primario
- Colore secondario
- Stato attivo/inattivo

## Sicurezza

### Protezione delle Route

L'area super admin è protetta a più livelli:

1. **Autenticazione obbligatoria**: Devi essere loggato con Supabase
2. **Verifica hardcoded**: Solo `dustommaso@gmail.com` può accedere
3. **Verifica database**: L'email deve esistere nella tabella `super_admins`
4. **Layout protetto**: Ogni pagina verifica le credenziali

### Separazione dall'App Principale

- **Nessun link** nell'header DK Barbers verso super admin
- **Route separate**: `/super-admin/*` vs `/admin/*`
- **Autenticazione separata**: Login dedicato su `/super-admin/login`
- **Header dedicato**: Design diverso per identificare l'area super admin

## Prossimi Passi

Dopo aver configurato l'accesso super admin:

1. Esegui lo script `STEP_4_UPDATE_PUBLIC_VIEWS.sql` per aggiornare le views
2. Crea il primo tenant di test
3. Configura il sistema di rilevamento tenant (middleware)
4. Inizia a gestire più clienti dal pannello super admin

## Rollback

Se vuoi tornare indietro e rimuovere il sistema multi-tenant:

1. Elimina tutte le pagine in `/app/super-admin`
2. Elimina i file helper:
   - `lib/supabase/super-admin.ts`
   - `lib/supabase/tenant.ts`
3. Rimuovi la colonna `tenant_id` dalle tabelle
4. Elimina la tabella `tenants`

Il sistema tornerà alla configurazione single-tenant originale.
