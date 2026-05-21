'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function LoginPage() {
  const router = useRouter()
  const supabase = createClient()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // 🔐 EMAIL/PASSWORD LOGIN
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    if (data.user) {
      router.push('/dashboard')
      router.refresh()
    }

    setLoading(false)
  }

  // 🔐 OAUTH LOGIN (GOOGLE / MICROSOFT)
  const handleOAuthLogin = async (provider: 'google' | 'azure') => {
    setLoading(true)
    setError(null)

    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        // ✅ FIXED: Routes through /auth/callback first to exchange the PKCE code for cookies, 
        // then tells the callback route to forward the user to /dashboard.
        redirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
      },
    })

    if (error) {
      setError(error.message)
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-full max-w-md p-6 bg-white rounded-xl shadow">

        <h1 className="text-2xl font-bold mb-6 text-center">
          Dental Management System
        </h1>

        {/* EMAIL LOGIN */}
        <form onSubmit={handleLogin} className="space-y-3">
          <input
            type="email"
            placeholder="Email"
            className="w-full border p-2 rounded"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Password"
            className="w-full border p-2 rounded"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {error && (
            <p className="text-red-500 text-sm">{error}</p>
          )}

          <button
            disabled={loading}
            className="w-full bg-blue-600 text-white p-2 rounded"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        {/* DIVIDER */}
        <div className="my-4 text-center text-sm text-gray-400">
          OR
        </div>

        {/* OAUTH BUTTONS */}
        <div className="space-y-2">
          <button
            onClick={() => handleOAuthLogin('google')}
            disabled={loading}
            className="w-full border p-2 rounded"
          >
            Sign in with Google
          </button>

          <button
            onClick={() => handleOAuthLogin('azure')}
            disabled={loading}
            className="w-full border p-2 rounded"
          >
            Sign in with Microsoft
          </button>
        </div>
      </div>
    </div>
  )
}