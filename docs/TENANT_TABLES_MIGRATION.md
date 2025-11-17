# Migrazione Tables Dinamiche per Multi-Tenancy

## Problema

Tutte le pagine e componenti usano `TABLES` hardcoded che punta sempre a `dk_barbers_*` views, anche quando il tenant è switchato a `buska_beauty`.

## Soluzione

### Per Client Components

Usa il hook `useTables()` invece di importare direttamente `TABLES`:

\`\`\`typescript
// ❌ VECCHIO MODO
import { TABLES } from '@/lib/supabase/tables'
const { data } = await supabase.from(TABLES.SERVICES).select('*')

// ✅ NUOVO MODO
import { useTables } from '@/lib/supabase/use-tables'

function MyComponent() {
  const { tables, isLoading } = useTables()
  
  useEffect(() => {
    if (!isLoading) {
      supabase.from(tables.SERVICES).select('*')
    }
  }, [isLoading])
}
\`\`\`

### Per Server Components e API Routes

Usa `getTables()` con il tenant corrente:

\`\`\`typescript
// ❌ VECCHIO MODO
import { TABLES } from '@/lib/supabase/tables'
const { data } = await supabase.from(TABLES.SERVICES).select('*')

// ✅ NUOVO MODO
import { getTables } from '@/lib/supabase/tables'
import { getCurrentTenant } from '@/lib/supabase/tenant'

const tenant = await getCurrentTenant(supabase)
const tables = getTables(tenant?.database_schema || 'dk_barbers')
const { data } = await supabase.from(tables.SERVICES).select('*')
\`\`\`

## File da Migrare

Totale: ~30 file che usano `TABLES`

### Priority 1 - Pagine Admin (mostrano dati)
- app/admin/page.tsx
- app/admin/appointments/page.tsx
- app/admin/operators/page.tsx
- app/admin/services/page.tsx
- app/admin/quick-booking/page.tsx

### Priority 2 - Components
- components/booking-flow.tsx
- components/appointments-list.tsx
- components/operators-list.tsx
- components/services-list.tsx

### Priority 3 - Tutti gli altri

## Note

- `useTables()` fa una chiamata API `/api/current-tenant` al mount
- Il hook ha un fallback a `TABLES` default se il tenant non è trovato
- Server Components devono sempre chiamare `getTables()` esplicitamente
