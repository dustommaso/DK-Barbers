'use server'

import { createClient } from '@/lib/supabase/server'
import { cookies } from 'next/headers'

/**
 * Get the current tenant with schema information
 */
export async function getCurrentTenant() {
  const supabase = await createClient()
  const tenantId = await getCurrentTenantId()
  
  if (!tenantId) return null

  console.log('[v0] getCurrentTenant: Looking up tenant', tenantId)

  const { data: tenant } = await supabase
    .from('dk_barbers_tenants')
    .select('*')
    .eq('id', tenantId)
    .single()

  console.log('[v0] getCurrentTenant: Found tenant', tenant?.slug, tenant?.database_schema)

  return tenant
}

/**
 * Get the database schema for the current deployment
 * Set via DATABASE_SCHEMA environment variable (e.g., 'dk_barbers' or 'buska_beauty')
 */
export async function getDatabaseSchema(): Promise<string> {
  return process.env.DATABASE_SCHEMA || 'dk_barbers'
}

/**
 * Get tenant by slug with schema info
 */
export async function getTenantBySlug(slug: string) {
  const supabase = await createClient()

  const { data: tenant } = await supabase
    .from('dk_barbers_tenants')
    .select('*')
    .eq('slug', slug)
    .eq('is_active', true)
    .single()

  return tenant
}

/**
 * Get tenant by domain with schema info
 */
export async function getTenantByDomain(domain: string) {
  const supabase = await createClient()

  const { data: tenant } = await supabase
    .from('dk_barbers_tenants')
    .select('*')
    .or(`domain.eq.${domain},subdomain.eq.${domain}`)
    .eq('is_active', true)
    .single()

  return tenant
}

/**
 * Get the current tenant ID with multiple detection strategies
 */
export async function getCurrentTenantId(): Promise<string | null> {
  const supabase = await createClient()
  
  const cookieStore = await cookies()
  const manualTenantId = cookieStore.get('manual_tenant_id')?.value
  
  console.log('[v0] Checking manual tenant cookie:', manualTenantId ? 'Found' : 'Not found')
  
  if (manualTenantId) {
    console.log('[v0] Using manual tenant selection:', manualTenantId)
    return manualTenantId
  }

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    console.log('[v0] No user logged in, using default tenant')
    return await getDefaultTenantId()
  }

  console.log('[v0] User logged in, checking profile for tenant_id')

  const { data: profile } = await supabase
    .from('dk_barbers_profiles')
    .select('tenant_id')
    .eq('id', user.id)
    .single()

  if (profile?.tenant_id) {
    console.log('[v0] Using tenant from user profile:', profile.tenant_id)
    return profile.tenant_id
  }

  // Strategy 3: Default tenant
  console.log('[v0] No tenant in profile, using default tenant')
  return await getDefaultTenantId()
}

/**
 * Get default tenant ID (first active tenant or dk_barbers)
 */
async function getDefaultTenantId(): Promise<string | null> {
  const supabase = await createClient()
  
  const { data: tenant } = await supabase
    .from('dk_barbers_tenants')
    .select('id')
    .eq('slug', 'dk_barbers')
    .eq('is_active', true)
    .single()

  return tenant?.id || null
}

/**
 * Set manual tenant selection (for testing without domain setup)
 */
export async function setManualTenant(tenantId: string) {
  const cookieStore = await cookies()
  cookieStore.set('manual_tenant_id', tenantId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7, // 1 week
  })
}

/**
 * Clear manual tenant selection
 */
export async function clearManualTenant() {
  const cookieStore = await cookies()
  cookieStore.delete('manual_tenant_id')
}

/**
 * Get all active tenants
 */
export async function getAllTenants() {
  const supabase = await createClient()
  
  const { data: tenants } = await supabase
    .from('dk_barbers_tenants')
    .select('id, name, slug')
    .eq('is_active', true)
    .order('name')

  return tenants || []
}

/**
 * Check if user is super admin (can manage all tenants)
 */
export async function isSuperAdmin(): Promise<boolean> {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return false

  const { data: superAdmin } = await supabase
    .from('dk_barbers_super_admins')
    .select('id')
    .eq('email', user.email)
    .single()

  return !!superAdmin
}

/**
 * Helper per creare query su un tenant specifico (con schema dinamico)
 * Nota: Supabase client non supporta nativamente schema dinamici nelle query,
 * quindi dovremo usare raw SQL tramite RPC functions per query cross-schema
 */
export async function getTenantTableName(tableName: string, tenantId?: string): Promise<string> {
  if (!tenantId) {
    const currentTenantId = await getCurrentTenantId()
    if (!currentTenantId) return `dk_barbers_${tableName}`
    tenantId = currentTenantId
  }

  const supabase = await createClient()
  const { data: tenant } = await supabase
    .from('dk_barbers_tenants')
    .select('database_schema')
    .eq('id', tenantId)
    .single()

  const schema = tenant?.database_schema || await getDatabaseSchema()
  
  // Per views nello schema public usiamo il prefixing
  if (schema === 'dk_barbers') {
    return `dk_barbers_${tableName}`
  }
  
  // Per altri schema, dovremmo creare views simili
  return `${schema}_${tableName}`
}
