-- Aggiunge supporto per schema separati per tenant

-- 1. Aggiungi campo database_schema alla tabella tenants
ALTER TABLE dk_barbers.tenants 
ADD COLUMN IF NOT EXISTS database_schema TEXT DEFAULT 'dk_barbers';

-- 2. Aggiungi commento per documentazione
COMMENT ON COLUMN dk_barbers.tenants.database_schema IS 
'Nome dello schema PostgreSQL dove risiedono i dati di questo tenant';

-- 3. Aggiungi constraint per validare il nome dello schema
ALTER TABLE dk_barbers.tenants
ADD CONSTRAINT valid_schema_name CHECK (database_schema ~ '^[a-z][a-z0-9_]*$');

-- 4. Aggiorna il tenant di default per usare lo schema dk_barbers
UPDATE dk_barbers.tenants 
SET database_schema = 'dk_barbers' 
WHERE database_schema IS NULL;

-- 5. Crea un indice per performance
CREATE INDEX IF NOT EXISTS idx_tenants_schema ON dk_barbers.tenants(database_schema);

-- Note per l'uso:
-- Quando crei un nuovo tenant, puoi specificare uno schema diverso
-- Es: INSERT INTO dk_barbers.tenants (name, slug, database_schema) 
--     VALUES ('Cliente 2', 'cliente-2', 'cliente2_barbers');
-- 
-- IMPORTANTE: Devi creare manualmente lo schema e le tabelle prima di usarlo:
-- 1. CREATE SCHEMA cliente2_barbers;
-- 2. Copia tutte le tabelle da dk_barbers a cliente2_barbers
-- 3. Configura le RLS policies per il nuovo schema
