import { createClient } from '@/lib/supabase/server'
import { cache } from 'react'

export const getCurrentUser = cache(async () => {
  const supabase = await createClient()
  
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    return null
  }

  return user
})

export const getUserProfile = cache(async () => {
  const user = await getCurrentUser()
  
  if (!user) {
    return null
  }

  const supabase = await createClient()
  
  // ✅ Fixed: Now querying the correct table 'user_profiles'
  const { data: profile, error } = await supabase
    .from('user_profiles') 
    .select('*')
    .eq('id', user.id)
    .single()

  if (error || !profile) {
    return null
  }

  return profile
})

export const getUserRole = cache(async () => {
  const profile = await getUserProfile()
  return profile?.role || null
})

export const checkPermission = async (allowedRoles: string[]) => {
  const role = await getUserRole()
  
  if (!role) {
    return false
  }

  return allowedRoles.includes(role)
}