-- ============================================================================
-- SCRIPT COMPLETO PER CREARE UN NUOVO SCHEMA TENANT
-- ============================================================================
-- 
-- ISTRUZIONI:
-- 1. Modifica la variabile 'new_schema_name' con il nome desiderato
-- 2. Esegui l'intero script nel SQL Editor di Supabase
-- 3. Lo script creerà automaticamente:
--    - Nuovo schema
--    - Tutte le tabelle con struttura identica
--    - RLS policies
--    - Views nello schema public
--    - Record nella tabella tenants
-- 
-- ============================================================================

-- ============================================================================
-- STEP 1: CONFIGURAZIONE - MODIFICA SOLO QUESTA RIGA!
-- ============================================================================

DO $$
DECLARE
    new_schema_name TEXT := 'buska_beauty'; -- <-- INSERISCI QUI IL NOME DEL NUOVO SCHEMA
    tenant_name TEXT := 'Buska_Beauty'; -- <-- INSERISCI QUI IL NOME DEL TENANT
    tenant_slug TEXT := 'buskabeauty'; -- <-- INSERISCI QUI LO SLUG (URL-friendly)
BEGIN

-- ============================================================================
-- STEP 2: VALIDAZIONE
-- ============================================================================

-- Verifica che il nome dello schema sia valido
IF new_schema_name !~ '^[a-z][a-z0-9_]*$' THEN
    RAISE EXCEPTION 'Nome schema non valido. Usa solo lettere minuscole, numeri e underscore.';
END IF;

-- Verifica che lo schema non esista già
IF EXISTS (SELECT 1 FROM information_schema.schemata WHERE schema_name = new_schema_name) THEN
    RAISE EXCEPTION 'Lo schema % esiste già!', new_schema_name;
END IF;

RAISE NOTICE 'Creazione dello schema %...', new_schema_name;

-- ============================================================================
-- STEP 3: CREA IL NUOVO SCHEMA
-- ============================================================================

EXECUTE format('CREATE SCHEMA %I', new_schema_name);
RAISE NOTICE '✓ Schema creato';

-- ============================================================================
-- STEP 4: COPIA LA STRUTTURA DELLE TABELLE
-- ============================================================================

-- Tabella: profiles
EXECUTE format('
CREATE TABLE %I.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT,
    email TEXT,
    phone TEXT,
    role TEXT DEFAULT ''user'' CHECK (role IN (''user'', ''admin'')),
    tenant_id UUID NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
)', new_schema_name);
RAISE NOTICE '✓ Tabella profiles creata';

-- Tabella: operators
EXECUTE format('
CREATE TABLE %I.operators (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    avatar_url TEXT,
    is_active BOOLEAN DEFAULT true,
    tenant_id UUID NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
)', new_schema_name);
RAISE NOTICE '✓ Tabella operators creata';

-- Tabella: services
EXECUTE format('
CREATE TABLE %I.services (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT,
    duration INTEGER NOT NULL,
    price NUMERIC(10, 2),
    is_active BOOLEAN DEFAULT true,
    tenant_id UUID NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
)', new_schema_name);
RAISE NOTICE '✓ Tabella services creata';

-- Tabella: appointments
EXECUTE format('
CREATE TABLE %I.appointments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    service_id UUID NOT NULL REFERENCES %I.services(id) ON DELETE CASCADE,
    operator_id UUID NOT NULL REFERENCES %I.operators(id) ON DELETE CASCADE,
    appointment_date DATE NOT NULL,
    appointment_time TIME NOT NULL,
    status TEXT DEFAULT ''confirmed'' CHECK (status IN (''confirmed'', ''completed'', ''cancelled'')),
    notes TEXT,
    tenant_id UUID NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
)', new_schema_name, new_schema_name, new_schema_name);
RAISE NOTICE '✓ Tabella appointments creata';

-- Tabella: opening_hours
EXECUTE format('
CREATE TABLE %I.opening_hours (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    day_of_week INTEGER NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
    open_time TIME NOT NULL,
    close_time TIME NOT NULL,
    is_closed BOOLEAN DEFAULT false,
    tenant_id UUID NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(day_of_week, tenant_id)
)', new_schema_name);
RAISE NOTICE '✓ Tabella opening_hours creata';

-- Tabella: special_closures
EXECUTE format('
CREATE TABLE %I.special_closures (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    reason TEXT,
    tenant_id UUID NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
)', new_schema_name);
RAISE NOTICE '✓ Tabella special_closures creata';

-- Tabella: whatsapp_settings
EXECUTE format('
CREATE TABLE %I.whatsapp_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL UNIQUE,
    confirmation_enabled BOOLEAN DEFAULT false,
    confirmation_message TEXT,
    reminder_enabled BOOLEAN DEFAULT false,
    reminder_message TEXT,
    reminder_hours_before INTEGER DEFAULT 24,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
)', new_schema_name);
RAISE NOTICE '✓ Tabella whatsapp_settings creata';

-- ============================================================================
-- STEP 5: ABILITA RLS SU TUTTE LE TABELLE
-- ============================================================================

EXECUTE format('ALTER TABLE %I.profiles ENABLE ROW LEVEL SECURITY', new_schema_name);
EXECUTE format('ALTER TABLE %I.operators ENABLE ROW LEVEL SECURITY', new_schema_name);
EXECUTE format('ALTER TABLE %I.services ENABLE ROW LEVEL SECURITY', new_schema_name);
EXECUTE format('ALTER TABLE %I.appointments ENABLE ROW LEVEL SECURITY', new_schema_name);
EXECUTE format('ALTER TABLE %I.opening_hours ENABLE ROW LEVEL SECURITY', new_schema_name);
EXECUTE format('ALTER TABLE %I.special_closures ENABLE ROW LEVEL SECURITY', new_schema_name);
EXECUTE format('ALTER TABLE %I.whatsapp_settings ENABLE ROW LEVEL SECURITY', new_schema_name);
RAISE NOTICE '✓ RLS abilitato su tutte le tabelle';

-- ============================================================================
-- STEP 6: CREA LE RLS POLICIES
-- ============================================================================

-- Policies per profiles
EXECUTE format('
CREATE POLICY "Users can view profiles in same tenant" ON %I.profiles
FOR SELECT USING (tenant_id = (SELECT tenant_id FROM %I.profiles WHERE id = auth.uid()))
', new_schema_name, new_schema_name);

EXECUTE format('
CREATE POLICY "Users can update own profile in same tenant" ON %I.profiles
FOR UPDATE USING (id = auth.uid() AND tenant_id = (SELECT tenant_id FROM %I.profiles WHERE id = auth.uid()))
', new_schema_name, new_schema_name);

-- Policies per operators
EXECUTE format('
CREATE POLICY "Users can view operators in same tenant" ON %I.operators
FOR SELECT USING (tenant_id = (SELECT tenant_id FROM %I.profiles WHERE id = auth.uid()))
', new_schema_name, new_schema_name);

EXECUTE format('
CREATE POLICY "Admins can manage operators in same tenant" ON %I.operators
FOR ALL USING (
    EXISTS (SELECT 1 FROM %I.profiles WHERE id = auth.uid() AND role = ''admin'' AND tenant_id = %I.operators.tenant_id)
)
', new_schema_name, new_schema_name, new_schema_name);

-- Policies per services
EXECUTE format('
CREATE POLICY "Users can view services in same tenant" ON %I.services
FOR SELECT USING (tenant_id = (SELECT tenant_id FROM %I.profiles WHERE id = auth.uid()))
', new_schema_name, new_schema_name);

EXECUTE format('
CREATE POLICY "Admins can manage services in same tenant" ON %I.services
FOR ALL USING (
    EXISTS (SELECT 1 FROM %I.profiles WHERE id = auth.uid() AND role = ''admin'' AND tenant_id = %I.services.tenant_id)
)
', new_schema_name, new_schema_name, new_schema_name);

-- Policies per appointments
EXECUTE format('
CREATE POLICY "Users can view appointments in same tenant" ON %I.appointments
FOR SELECT USING (tenant_id = (SELECT tenant_id FROM %I.profiles WHERE id = auth.uid()))
', new_schema_name, new_schema_name);

EXECUTE format('
CREATE POLICY "Users can create appointments in same tenant" ON %I.appointments
FOR INSERT WITH CHECK (tenant_id = (SELECT tenant_id FROM %I.profiles WHERE id = auth.uid()))
', new_schema_name, new_schema_name);

EXECUTE format('
CREATE POLICY "Users can update own appointments in same tenant" ON %I.appointments
FOR UPDATE USING (
    user_id = auth.uid() AND tenant_id = (SELECT tenant_id FROM %I.profiles WHERE id = auth.uid())
)
', new_schema_name, new_schema_name);

EXECUTE format('
CREATE POLICY "Users can delete own appointments in same tenant" ON %I.appointments
FOR DELETE USING (
    user_id = auth.uid() AND tenant_id = (SELECT tenant_id FROM %I.profiles WHERE id = auth.uid())
)
', new_schema_name, new_schema_name);

-- Policies per opening_hours
EXECUTE format('
CREATE POLICY "Users can view opening hours in same tenant" ON %I.opening_hours
FOR SELECT USING (tenant_id = (SELECT tenant_id FROM %I.profiles WHERE id = auth.uid()))
', new_schema_name, new_schema_name);

EXECUTE format('
CREATE POLICY "Admins can manage opening hours in same tenant" ON %I.opening_hours
FOR ALL USING (
    EXISTS (SELECT 1 FROM %I.profiles WHERE id = auth.uid() AND role = ''admin'' AND tenant_id = %I.opening_hours.tenant_id)
)
', new_schema_name, new_schema_name, new_schema_name);

-- Policies per special_closures
EXECUTE format('
CREATE POLICY "Users can view special closures in same tenant" ON %I.special_closures
FOR SELECT USING (tenant_id = (SELECT tenant_id FROM %I.profiles WHERE id = auth.uid()))
', new_schema_name, new_schema_name);

EXECUTE format('
CREATE POLICY "Admins can manage special closures in same tenant" ON %I.special_closures
FOR ALL USING (
    EXISTS (SELECT 1 FROM %I.profiles WHERE id = auth.uid() AND role = ''admin'' AND tenant_id = %I.special_closures.tenant_id)
)
', new_schema_name, new_schema_name, new_schema_name);

-- Policies per whatsapp_settings
EXECUTE format('
CREATE POLICY "Users can view whatsapp settings in same tenant" ON %I.whatsapp_settings
FOR SELECT USING (tenant_id = (SELECT tenant_id FROM %I.profiles WHERE id = auth.uid()))
', new_schema_name, new_schema_name);

EXECUTE format('
CREATE POLICY "Admins can manage whatsapp settings in same tenant" ON %I.whatsapp_settings
FOR ALL USING (
    EXISTS (SELECT 1 FROM %I.profiles WHERE id = auth.uid() AND role = ''admin'' AND tenant_id = %I.whatsapp_settings.tenant_id)
)
', new_schema_name, new_schema_name, new_schema_name);

RAISE NOTICE '✓ RLS policies create';

-- ============================================================================
-- STEP 7: CREA LE VIEWS NELLO SCHEMA PUBLIC
-- ============================================================================

-- View per profiles
EXECUTE format('
CREATE OR REPLACE VIEW public.%I_profiles AS
SELECT * FROM %I.profiles
', new_schema_name, new_schema_name);

-- View per operators
EXECUTE format('
CREATE OR REPLACE VIEW public.%I_operators AS
SELECT * FROM %I.operators
', new_schema_name, new_schema_name);

-- View per services
EXECUTE format('
CREATE OR REPLACE VIEW public.%I_services AS
SELECT * FROM %I.services
', new_schema_name, new_schema_name);

-- View per appointments
EXECUTE format('
CREATE OR REPLACE VIEW public.%I_appointments AS
SELECT * FROM %I.appointments
', new_schema_name, new_schema_name);

-- View per opening_hours
EXECUTE format('
CREATE OR REPLACE VIEW public.%I_opening_hours AS
SELECT * FROM %I.opening_hours
', new_schema_name, new_schema_name);

-- View per special_closures
EXECUTE format('
CREATE OR REPLACE VIEW public.%I_special_closures AS
SELECT * FROM %I.special_closures
', new_schema_name, new_schema_name);

-- View per whatsapp_settings
EXECUTE format('
CREATE OR REPLACE VIEW public.%I_whatsapp_settings AS
SELECT * FROM %I.whatsapp_settings
', new_schema_name, new_schema_name);

RAISE NOTICE '✓ Views create nello schema public';

-- ============================================================================
-- STEP 8: CREA IL TENANT NELLA TABELLA TENANTS
-- ============================================================================

-- Genera un ID per il tenant
DECLARE
    new_tenant_id UUID := gen_random_uuid();
BEGIN
    INSERT INTO dk_barbers.tenants (
        id,
        name,
        slug,
        database_schema,
        is_active,
        created_at,
        updated_at
    ) VALUES (
        new_tenant_id,
        tenant_name,
        tenant_slug,
        new_schema_name,
        true,
        NOW(),
        NOW()
    );

    RAISE NOTICE '✓ Tenant creato con ID: %', new_tenant_id;

    -- Inizializza whatsapp_settings per il nuovo tenant
    EXECUTE format('
    INSERT INTO %I.whatsapp_settings (tenant_id, confirmation_enabled, reminder_enabled)
    VALUES (%L, false, false)
    ', new_schema_name, new_tenant_id);

    RAISE NOTICE '✓ WhatsApp settings inizializzate';
END;

-- ============================================================================
-- STEP 9: CREA DATI DI DEFAULT (ORARI DI APERTURA)
-- ============================================================================

-- Ottieni il tenant_id appena creato
DECLARE
    new_tenant_id UUID;
BEGIN
    SELECT id INTO new_tenant_id FROM dk_barbers.tenants WHERE database_schema = new_schema_name;

    -- Inserisci orari di apertura di default (Lun-Sab 9:00-19:00, Domenica chiuso)
    FOR i IN 0..6 LOOP
        EXECUTE format('
        INSERT INTO %I.opening_hours (day_of_week, open_time, close_time, is_closed, tenant_id)
        VALUES (%s, %L, %L, %L, %L)
        ', 
        new_schema_name,
        i,
        CASE WHEN i = 0 THEN '00:00:00' ELSE '09:00:00' END,
        CASE WHEN i = 0 THEN '00:00:00' ELSE '19:00:00' END,
        CASE WHEN i = 0 THEN true ELSE false END,
        new_tenant_id
        );
    END LOOP;

    RAISE NOTICE '✓ Orari di apertura di default creati';
END;

-- ============================================================================
-- COMPLETAMENTO
-- ============================================================================

RAISE NOTICE '';
RAISE NOTICE '==============================================================';
RAISE NOTICE 'SCHEMA % CREATO CON SUCCESSO!', new_schema_name;
RAISE NOTICE '==============================================================';
RAISE NOTICE '';
RAISE NOTICE 'Prossimi passi:';
RAISE NOTICE '1. Configura il tenant dall''interfaccia Super Admin';
RAISE NOTICE '2. Aggiungi operatori e servizi';
RAISE NOTICE '3. Configura dominio/subdomain';
RAISE NOTICE '4. Personalizza colori e logo';
RAISE NOTICE '';
RAISE NOTICE 'Nome Schema: %', new_schema_name;
RAISE NOTICE 'Nome Tenant: %', tenant_name;
RAISE NOTICE 'Slug: %', tenant_slug;
RAISE NOTICE '';

END $$;
