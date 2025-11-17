# Tenant Switcher - Guida per il Testing

## Overview

Il Tenant Switcher è uno strumento temporaneo per testare diversi tenant senza dover configurare domini o subdomain separati in Vercel.

## Come Funziona

Il sistema salva la selezione del tenant in un cookie server-side (`manual_tenant_id`) che ha priorità su tutte le altre strategie di rilevamento tenant.

### Ordine di Rilevamento Tenant

1. **Cookie manuale** (`manual_tenant_id`) - Usato dal Tenant Switcher
2. **Profilo utente** (`dk_barbers_profiles.tenant_id`) - Tenant dell'utente loggato
3. **Default** - Primo tenant attivo (solitamente DK Barbers)

## Come Usare

### Per Admin

1. Fai login come admin
2. Nell'header vedrai un dropdown "Tenant" accanto al toggle del tema
3. Seleziona il tenant che vuoi visualizzare
4. L'app si ricaricherà mostrando i dati del tenant selezionato

### Per Testing in Produzione

Questo switcher è visibile SOLO agli admin e SOLO se ci sono 2+ tenant configurati.

Per utenti normali, il tenant viene sempre rilevato da:
- Il loro profilo (`tenant_id` nella tabella `profiles`)
- Il dominio/subdomain (quando configurato)

## Limitazioni

- Non testa il rilevamento del tenant da dominio/subdomain
- Richiede login admin per accedere allo switcher
- I dati sono isolati ma il codice/UI è condiviso tra tenant

## Setup Tenant in Produzione

Per configurare l'accesso tramite dominio/subdomain:

### Opzione 1: Subdomain
\`\`\`sql
UPDATE dk_barbers.tenants 
SET subdomain = 'buska-beauty',
    domain = 'dkbarbers.vercel.app'
WHERE slug = 'buska_beauty';
\`\`\`

Poi in Vercel: Settings → Domains → Aggiungi `buska-beauty.dkbarbers.vercel.app`

### Opzione 2: Dominio Custom
\`\`\`sql
UPDATE dk_barbers.tenants 
SET domain = 'buskabeauty.com',
    subdomain = NULL
WHERE slug = 'buska_beauty';
\`\`\`

Poi in Vercel: Settings → Domains → Aggiungi `buskabeauty.com`

## Rimuovere il Tenant Switcher

Una volta che hai configurato i domini in produzione, puoi rimuovere il tenant switcher eliminando:
- `components/tenant-switcher.tsx`
- `app/api/switch-tenant/route.ts`
- Le righe relative nel `components/app-header.tsx`
- La logica del cookie manuale in `lib/supabase/tenant.ts`
