import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { supabase } from '../services/supabaseClient'

const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      session: null,
      loading: false,

      setUser: (user) => set({ user }),
      setSession: (session) => set({ session }),

      signIn: async (email, password) => {
        set({ loading: true })
        try {
          const { data, error } = await supabase.auth.signInWithPassword({ email, password })
          if (error) throw error
          set({ user: data.user, session: data.session })
          if (data.session?.access_token)
            localStorage.setItem('access_token', data.session.access_token)
          return { success: true }
        } catch (err) {
          return { success: false, error: err.message }
        } finally {
          set({ loading: false })
        }
      },

      signUp: async (email, password, fullName) => {
        set({ loading: true })
        try {
          const { data, error } = await supabase.auth.signUp({
            email, password,
            options: { data: { full_name: fullName } },
          })
          if (error) throw error
          return { success: true }
        } catch (err) {
          return { success: false, error: err.message }
        } finally {
          set({ loading: false })
        }
      },

      signOut: async () => {
        await supabase.auth.signOut()
        localStorage.removeItem('access_token')
        set({ user: null, session: null })
      },

      initialize: async () => {
        const { data: { session } } = await supabase.auth.getSession()
        if (session) {
          set({ user: session.user, session })
          localStorage.setItem('access_token', session.access_token)
        }
        supabase.auth.onAuthStateChange((_event, session) => {
          set({ user: session?.user ?? null, session })
          if (session?.access_token)
            localStorage.setItem('access_token', session.access_token)
        })
      },
    }),
    { name: 'auth-storage', partialize: (state) => ({ user: state.user }) }
  )
)

export default useAuthStore
