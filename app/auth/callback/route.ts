// app/auth/callback/route.ts
import { NextResponse } from 'next/server'
// Ensure this points to your server client file
import { createClient } from '@/lib/supabase/server' 

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  
  // Get the 'next' parameter (defaults to /dashboard)
  const next = searchParams.get('next') ?? '/dashboard'

  if (code) {
    // ✅ FIXED: Added 'await' here because server clients are now asynchronous
    const supabase = await createClient()
    
    // Exchange the temporary PKCE code for a permanent session cookie
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`)
    }
  }

  // If anything fails, safely send them back to the login screen
  return NextResponse.redirect(`${origin}/login?error=auth_failed`)
}