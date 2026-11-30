import { useState } from 'react'
import { Activity, CalendarClock, CheckCircle2, Users, Stethoscope, ArrowUpRight } from 'lucide-react'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { EmptyState, Loading, Notice, PageHeader } from '../components/Ui'
import { supabase } from '../lib/supabase'
import { useAppStore } from '../store/appStore'

type Counts = { patients: number; doctors: number; scheduled: number; completed: number }
const demoCounts:Counts={patients:128,doctors:12,scheduled:8,completed:246}

export default function Dashboard() {
  const {user,demoMode}=useAppStore()
  const backendEnabled=Boolean(supabase&&user&&!demoMode)
  const countsQuery=useQuery({
    queryKey:['dashboard-counts',user?.id],
    enabled:backendEnabled,
    queryFn:async()=>{
      const now=new Date()
      const start=new Date(now);start.setHours(0,0,0,0)
      const tomorrow=new Date(start);tomorrow.setDate(tomorrow.getDate()+1)
      const [patients,doctors,scheduled,completed]=await Promise.all([
        supabase!.from('patients').select('id',{count:'exact',head:true}),
        supabase!.from('doctors').select('id',{count:'exact',head:true}).eq('active',true),
        supabase!.from('appointments').select('id',{count:'exact',head:true}).gte('starts_at',start.toISOString()).lt('starts_at',tomorrow.toISOString()).in('status',['agendada','confirmada']),
        supabase!.from('appointments').select('id',{count:'exact',head:true}).eq('status','concluida')
      ])
      const failed=[patients,doctors,scheduled,completed].find(result=>result.error)
      if(failed?.error)throw failed.error
      return {patients:patients.count??0,doctors:doctors.count??0,scheduled:scheduled.count??0,completed:completed.count??0}
    }
  })
  const counts=backendEnabled?(countsQuery.data??{patients:0,doctors:0,scheduled:0,completed:0}):demoCounts
  const [chart] = useState(() => {
    const today = new Date()
    const start = new Date(today)
    start.setDate(start.getDate() - 6)
    return Array.from({ length: 7 }, (_, i) => {
      const day = new Date(start)
      day.setDate(start.getDate() + i)
      return { day: day.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', ''), consultas: [4, 7, 5, 9, 6, 8, 3][i] }
    })
  })

  const stats = [
    { label: 'Pacientes cadastrados', value: counts.patients, icon: Users, color: 'bg-blue-50 text-blue-600', foot: backendEnabled?'Total no banco de dados':'Dados fictícios para demonstração' },
    { label: 'Médicos ativos', value: counts.doctors, icon: Stethoscope, color: 'bg-violet-50 text-violet-600', foot: backendEnabled?'Profissionais ativos no banco':'Dados fictícios para demonstração' },
    { label: 'Consultas hoje', value: counts.scheduled, icon: CalendarClock, color: 'bg-amber-50 text-amber-600', foot: backendEnabled?'Agendadas ou confirmadas hoje':'Agenda ilustrativa' },
    { label: 'Consultas concluídas', value: counts.completed, icon: CheckCircle2, color: 'bg-emerald-50 text-emerald-600', foot: backendEnabled?'Total no banco de dados':'Dados fictícios para demonstração' },
  ]

  return <><PageHeader title="Dashboard" subtitle="Visão geral da operação da sua clínica." action={<span className={`rounded-lg px-3 py-2 text-xs font-semibold ${backendEnabled?'bg-emerald-50 text-emerald-700':'bg-slate-100 text-slate-600'}`}>{backendEnabled?'Dados do Supabase':'Modo demonstração'}</span>} />
    {backendEnabled&&countsQuery.isPending?<Loading label="Carregando dados do banco..."/>:<>
      {!backendEnabled&&<div className="mb-5 rounded-xl border border-blue-100 bg-blue-50/70 p-4 text-sm text-blue-900"><p className="font-semibold">Demonstração com dados fictícios</p><p className="mt-1 text-blue-800">Este painel usa números ilustrativos. Entre com uma conta para consultar os dados reais do Supabase.</p></div>}
      {countsQuery.isError&&<Notice message="Não foi possível consultar os totais do Supabase. Confira a conexão e as permissões RLS."/>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{stats.map(s => <div key={s.label} className="card p-5"><div className="flex items-start justify-between"><div><p className="text-sm font-medium text-slate-500">{s.label}</p><p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">{s.value}</p></div><div className={`flex h-11 w-11 items-center justify-center rounded-xl ${s.color}`}><s.icon size={21} /></div></div><p className="mt-4 text-xs text-slate-400">{s.foot}</p></div>)}</div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <section className="card p-5 sm:p-6"><div className="mb-5 flex items-center justify-between"><div><h2 className="font-bold text-slate-900">Volume de consultas</h2><p className="mt-1 text-xs text-slate-500">Últimos 7 dias · {backendEnabled?'visualização ilustrativa':'dados ilustrativos'}</p></div><div className="rounded-xl bg-blue-50 p-2 text-blue-600"><Activity size={19} /></div></div><div className="h-[260px] w-full"><ResponsiveContainer width="100%" height="100%"><LineChart data={chart} margin={{ top: 10, right: 8, left: -22, bottom: 0 }}><CartesianGrid stroke="#eef2f7" strokeDasharray="4 4" vertical={false} /><XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} /><YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} /><Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }} /><Line type="monotone" dataKey="consultas" name="Consultas (exemplo)" stroke="#2563eb" strokeWidth={3} dot={{ r: 4, fill: '#2563eb', strokeWidth: 0 }} activeDot={{ r: 6 }} /></LineChart></ResponsiveContainer></div></section>
        <section className="card p-5 sm:p-6"><div className="mb-5 flex items-center justify-between"><div><h2 className="font-bold text-slate-900">Próximos atendimentos</h2><p className="mt-1 text-xs text-slate-500">{backendEnabled?'Consulte os registros de consulta':'Exemplo de agenda'}</p></div><Link to="/consultas" className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800">Ver agenda <ArrowUpRight size={14} /></Link></div><EmptyState title={backendEnabled?'Abra a agenda de consultas':'Agenda demonstrativa'} detail={backendEnabled?'Acesse a página de consultas para visualizar os registros disponíveis no sistema.':'Os atendimentos desta tela são exemplos. Entre com uma conta para consultar o banco de dados.'} /></section>
      </div>
      <div className="mt-6 rounded-2xl border border-blue-100 bg-blue-50/70 p-4 text-sm text-blue-900"><p className="font-semibold">Dica de segurança</p><p className="mt-1 text-blue-800">Use somente dados fictícios na demonstração. Não compartilhe credenciais do Supabase nem habilite acesso público irrestrito.</p></div>
    </>}
  </>
}
