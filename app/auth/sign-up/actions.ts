'use server'

import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { createClient } from '@supabase/supabase-js'

export async function signUpAndAutoConfirm(
  email: string,
  password: string,
  fullName: string,
  phone: string
) {
  try {
    const cookieStore = await cookies()
    
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return cookieStore.getAll()
          },
          setAll(cookiesToSet) {
            try {
              cookiesToSet.forEach(({ name, value, options }) =>
                cookieStore.set(name, value, options)
              )
            } catch {
              // Ignore if called from Server Component
            }
          },
        },
      }
    )

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          phone: phone,
          app: 'dk_barbers', // Tag to identify which app the user belongs to
        },
        emailRedirectTo: `${process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL || 'http://localhost:3000'}/dashboard`,
      },
    })

    if (error) {
      return { success: false, error: error.message }
    }

    if (!data.user) {
      return { success: false, error: 'Errore durante la creazione dell\'utente' }
    }

    // The trigger will automatically create the profile in dk_barbers.profiles when a new user is created
    
    return { 
      success: true,
      message: 'Registrazione completata! Controlla la tua email per confermare l\'account.'
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Errore imprevisto',
    }
  }
}
