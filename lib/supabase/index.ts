import { createClient as createBrowserClient } from './client'

export { createClient } from './client'

/** Shared browser Supabase client for client components that expect a singleton. */
export const supabase = createBrowserClient()
