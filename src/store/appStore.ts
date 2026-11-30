import { create } from 'zustand'
import type { User } from '@supabase/supabase-js'

type AppState = {
  user: User | null
  demoMode: boolean
  setUser: (user: User | null) => void
  setDemoMode: (enabled: boolean) => void
}

export const useAppStore = create<AppState>((set) => ({
  user: null,
  demoMode: true,
  setUser: (user) => set({ user }),
  setDemoMode: (demoMode) => set({ demoMode }),
}))
