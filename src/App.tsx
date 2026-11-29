import { useEffect, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './lib/supabase'
import Protected from './components/Protected'
import AppLayout from './components/AppLayout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Patients from './pages/Patients'
import Doctors from './pages/Doctors'
import Appointments from './pages/Appointments'
import Rooms from './pages/Rooms'
import Insurance from './pages/Insurance'

export default function App() {
  const [session,setSession] = useState<Session | null>(null)
  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({data})=>setSession(data.session))
    const {data:{subscription}} = supabase.auth.onAuthStateChange((_event,s)=>setSession(s))
    return ()=>subscription.unsubscribe()
  },[])
  return <Routes>
    <Route path="/login" element={session ? <Navigate to="/" replace/> : <Login/>}/>
    <Route element={<Protected/>}><Route element={<AppLayout email={session?.user.email ?? 'Administrador'}/> }>
      <Route index element={<Dashboard/>}/><Route path="pacientes" element={<Patients/>}/><Route path="medicos" element={<Doctors/>}/><Route path="consultas" element={<Appointments/>}/><Route path="salas" element={<Rooms/>}/><Route path="convenios" element={<Insurance/>}/>
    </Route></Route>
    <Route path="*" element={<Navigate to="/" replace/>}/>
  </Routes>
}
