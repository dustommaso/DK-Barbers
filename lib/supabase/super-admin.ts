import { createClient } from '@/lib/supabase/server'

export async function isSuperAdmin(email: string): Promise<boolean> {
  // Hardcoded check for extra security
  if (email !== 'dustommaso@gmail.com') {
    return false
  }
  
  const supabase = await createClient()
  const { data } = await supabase
    .from('dk_barbers_super_admins')
    .select('email')
    .eq('email', email)
    .single()
  
  return !!data
}

export async function requireSuperAdmin() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user || !await isSuperAdmin(user.email || '')) {
    throw new Error('Unauthorized: Super admin access required')
  }
  
  return user
}
