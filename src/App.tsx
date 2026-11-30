import { useEffect } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import type { User } from '@supabase/supabase-js'
import AppLayout from './components/AppLayout'
import Dashboard from './pages/Dashboard'
import Patients from './pages/Patients'
import Doctors from './pages/Doctors'
import Appointments from './pages/Appointments'
import Rooms from './pages/Rooms'
import Insurance from './pages/Insurance'
import Login from './pages/Login'
import { supabase } from './lib/supabase'
import { useAppStore } from './store/appStore'

export default function App() {
  const setUser = useAppStore((state) => state.setUser)
  const setDemoMode = useAppStore((state) => state.setDemoMode)

  useEffect(() => {
    if (!supabase) return
    let active = true
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return
      const user: User | null = data.session?.user ?? null
      setUser(user)
      if (user) setDemoMode(false)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      if (session?.user) setDemoMode(false)
    })
    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [setUser, setDemoMode])

  const { user, demoMode } = useAppStore()
  const displayEmail = user?.email ?? (demoMode ? 'Modo demonstração' : 'Sem sessão')

  return <Routes>
    <Route path="/login" element={<Login />} />
    <Route element={<AppLayout email={displayEmail} />}>
      <Route index element={<Dashboard/>}/>
      <Route path="pacientes" element={<Patients/>}/>
      <Route path="medicos" element={<Doctors/>}/>
      <Route path="consultas" element={<Appointments/>}/>
      <Route path="salas" element={<Rooms/>}/>
      <Route path="convenios" element={<Insurance/>}/>
    </Route>
    <Route path="*" element={<Navigate to="/" replace/>}/>
  </Routes>
}
