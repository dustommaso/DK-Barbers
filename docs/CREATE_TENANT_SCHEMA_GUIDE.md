# Guida: Creare un Nuovo Schema per Tenant

Questo script SQL automatizzato crea un nuovo schema completo per un tenant in un solo passaggio.

## Cosa Fa lo Script

Lo script esegue automaticamente tutte queste operazioni:

1. Crea il nuovo schema PostgreSQL
2. Clona tutte le 7 tabelle dello schema dk_barbers
3. Configura RLS (Row Level Security) con tutte le policies
4. Crea le views nello schema public per compatibilità
5. Crea il record del tenant nella tabella tenants
6. Inizializza i dati di default (orari di apertura, whatsapp settings)

## Come Usarlo

### Step 1: Modifica i Parametri

Apri il file `scripts/CREATE_NEW_TENANT_SCHEMA.sql` e modifica solo queste 3 righe:

\`\`\`sql
new_schema_name TEXT := 'cliente2_barbers'; -- Nome dello schema
tenant_name TEXT := 'Cliente 2';             -- Nome visibile del tenant
tenant_slug TEXT := 'cliente-2';             -- Slug per URL
\`\`\`

### Step 2: Esegui lo Script

1. Vai al SQL Editor di Supabase
2. Incolla l'intero script
3. Clicca "Run"

Lo script impiega circa 5-10 secondi per completare.

### Step 3: Verifica

Dovresti vedere messaggi di conferma come:

\`\`\`
✓ Schema creato
✓ Tabella profiles creata
✓ Tabella operators creata
...
✓ RLS policies create
✓ Views create nello schema public
✓ Tenant creato con ID: xxx-xxx-xxx
✓ Orari di apertura di default creati

==============================================================
SCHEMA cliente2_barbers CREATO CON SUCCESSO!
==============================================================
\`\`\`

### Step 4: Configura dall'Interfaccia

1. Vai su `/super-admin/tenants`
2. Trova il nuovo tenant nella lista
3. Clicca "Modifica" per configurare:
   - Logo e colori del brand
   - Dominio/subdomain
   - Informazioni di contatto
   - Altre impostazioni

## Validazioni Automatiche

Lo script include controlli di sicurezza:

- Verifica che il nome schema sia valido (solo lettere minuscole, numeri, underscore)
- Verifica che lo schema non esista già
- Previene duplicati

## Struttura Creata

### Tabelle Create

1. **profiles** - Profili utenti
2. **operators** - Operatori/barbieri
3. **services** - Servizi offerti
4. **appointments** - Appuntamenti
5. **opening_hours** - Orari di apertura
6. **special_closures** - Chiusure speciali
7. **whatsapp_settings** - Configurazione WhatsApp

### Views Create (schema public)

Per ogni tabella viene creata una view nello schema `public` con il formato:
- `public.{schema_name}_{table_name}`

Esempio per schema `cliente2_barbers`:
- `public.cliente2_barbers_profiles`
- `public.cliente2_barbers_operators`
- `public.cliente2_barbers_services`
- ecc.

### Dati di Default

Lo script inizializza:
- **Orari di apertura**: Lun-Sab 9:00-19:00, Domenica chiuso
- **WhatsApp settings**: Notifiche disabilitate (da configurare)

## Rollback (se necessario)

Se qualcosa va storto e vuoi eliminare tutto:

\`\`\`sql
-- ATTENZIONE: Questo elimina TUTTO e non è reversibile!
DROP SCHEMA cliente2_barbers CASCADE;
DELETE FROM dk_barbers.tenants WHERE database_schema = 'cliente2_barbers';
DROP VIEW IF EXISTS public.cliente2_barbers_profiles;
DROP VIEW IF EXISTS public.cliente2_barbers_operators;
DROP VIEW IF EXISTS public.cliente2_barbers_services;
DROP VIEW IF EXISTS public.cliente2_barbers_appointments;
DROP VIEW IF EXISTS public.cliente2_barbers_opening_hours;
DROP VIEW IF EXISTS public.cliente2_barbers_special_closures;
DROP VIEW IF EXISTS public.cliente2_barbers_whatsapp_settings;
\`\`\`

## Best Practices

### Naming Convention

Usa nomi schema descrittivi e coerenti:
- ✅ `cliente2_barbers`
- ✅ `barbershop_roma`
- ✅ `salone_milano`
- ❌ `test` (troppo generico)
- ❌ `Cliente 2` (spazi non permessi)

### Quando Creare un Nuovo Schema

Crea un nuovo schema quando:
- Aggiungi un nuovo cliente/tenant
- Vuoi isolamento completo dei dati
- Il cliente richiede personalizzazioni dello schema

### Quando NON Crearlo

Non serve un nuovo schema se:
- Stai solo testando
- Vuoi un ambiente di staging (usa lo stesso schema con tenant diverso)

## Troubleshooting

### Errore: "Lo schema esiste già"

Soluzione: Usa un nome diverso o elimina lo schema esistente prima

### Errore: "Nome schema non valido"

Soluzione: Usa solo lettere minuscole, numeri e underscore. Niente spazi o caratteri speciali.

### Le Views non funzionano

Verifica che le views esistano:

\`\`\`sql
SELECT table_name 
FROM information_schema.views 
WHERE table_schema = 'public' 
AND table_name LIKE 'cliente2_barbers%';
\`\`\`

## Supporto

Per problemi o domande:
1. Controlla i log nel SQL Editor
2. Verifica che tutte le operazioni siano completate
3. Controlla la documentazione MULTI_TENANCY_GUIDE.md
