'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { UserProfile, AuthContextType } from './types'
import { User } from '@supabase/supabase-js'

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  // ✅ Retries up to 3 times with 800ms delay between attempts.
  // This handles the race condition where onAuthStateChange fires
  // before the DB trigger has created the user_profiles row.
  const fetchUserProfile = async (authUser: User, retries = 3): Promise<UserProfile | null> => {
    const { data, error } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', authUser.id)
      .single()

    if (error) {
      if (error.code === 'PGRST116' && retries > 0) {
        await new Promise((resolve) => setTimeout(resolve, 800))
        return fetchUserProfile(authUser, retries - 1)
      }
      console.error('Error fetching user profile:', error)
      return null
    }

    return data as UserProfile
  }

  const refreshUser = async () => {
    setLoading(true)
    const { data: { user: authUser } } = await supabase.auth.getUser()

    if (authUser) {
      const profile = await fetchUserProfile(authUser)
      setUser(profile)
    } else {
      setUser(null)
    }

    setLoading(false)
  }

  useEffect(() => {
    // Get initial session
    refreshUser()

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (session?.user) {
          const profile = await fetchUserProfile(session.user)
          setUser(profile)
        } else {
          setUser(null)
        }
        setLoading(false)
      }
    )

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  const signOut = async () => {
    await supabase.auth.signOut()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, signOut, refreshUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}