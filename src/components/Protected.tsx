import { useEffect, useState } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import { Loading } from './Ui'

export default function Protected() {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    if (!supabase) { setLoading(false); return }
    supabase.auth.getSession().then(({data}) => { setSession(data.session); setLoading(false) })
    const {data:{subscription}} = supabase.auth.onAuthStateChange((_event, next) => { setSession(next); setLoading(false) })
    return () => subscription.unsubscribe()
  }, [])
  if (loading) return <Loading label="Verificando acesso..."/>
  if (!supabase) return <Navigate to="/login" replace/>
  return session ? <Outlet/> : <Navigate to="/login" replace/>
}
