import { useMemo, useState } from 'react'
import { CalendarPlus, Pencil, Trash2 } from 'lucide-react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { EmptyState, Loading, Modal, Notice, PageHeader, SearchBox, StatusBadge } from '../components/Ui'
import { formatDateTime, statusLabel } from '../lib/format'
import type { AppointmentStatus } from '../types/database'
import { supabase } from '../lib/supabase'
import { useAppStore } from '../store/appStore'

type DemoAppointment={id:string;patient_name:string;doctor_name:string;room_name:string;starts_at:string;status:AppointmentStatus;reason:string}
type FormValues={patient_name:string;doctor_name:string;room_name:string;patient_id:string;doctor_id:string;room_id:string;starts_at:string;status:AppointmentStatus;reason:string}
const key='medflow-demo-appointments'
const blank:FormValues={patient_name:'',doctor_name:'',room_name:'',patient_id:'',doctor_id:'',room_id:'',starts_at:'',status:'agendada',reason:''}
function readRows():DemoAppointment[]{try{return JSON.parse(localStorage.getItem(key)||'[]')}catch{return []}}
function toLocalInput(value:string){if(!value)return '';const date=new Date(value);const offset=date.getTimezoneOffset();return new Date(date.getTime()-offset*60000).toISOString().slice(0,16)}
function friendlyError(error:unknown){const message=error instanceof Error?error.message:String(error??'');return message.toLowerCase().includes('row-level security')?'O banco recusou a operação por permissão. Entre com uma conta administradora e confira as políticas RLS.':`Não foi possível concluir a operação: ${message}`}

export default function Appointments(){
 const queryClient=useQueryClient()
 const {user,demoMode}=useAppStore()
 const backendEnabled=Boolean(supabase&&user&&!demoMode)
 const [search,setSearch]=useState('')
 const [editing,setEditing]=useState<any|false>(false)
 const [values,setValues]=useState<FormValues>(blank)
 const [success,setSuccess]=useState('')
 const [error,setError]=useState('')
 const [statusFilter,setStatusFilter]=useState('todos')
 const rowsQuery=useQuery({
  queryKey:['appointments',backendEnabled?user?.id:'demo'],
  queryFn:async()=>{
   if(!backendEnabled)return readRows()
   const {data,error}=await supabase!.from('appointments').select('*, patient:patients(full_name), doctor:doctors(full_name), room:rooms(name)').order('starts_at',{ascending:true})
   if(error)throw error
   return data??[]
  }
 })
 const optionsQuery=useQuery({
  queryKey:['appointment-options',user?.id],
  enabled:backendEnabled,
  queryFn:async()=>{
   const [patients,doctors,rooms]=await Promise.all([
    supabase!.from('patients').select('id,full_name').order('full_name'),
    supabase!.from('doctors').select('id,full_name').eq('active',true).order('full_name'),
    supabase!.from('rooms').select('id,name').eq('active',true).order('name')
   ])
   const failed=[patients,doctors,rooms].find(result=>result.error)
   if(failed?.error)throw failed.error
   return {patients:patients.data??[],doctors:doctors.data??[],rooms:rooms.data??[]}
  }
 })
 const rows=rowsQuery.data??[]
 const filtered=useMemo(()=>rows.filter((a:any)=>((a.patient?.full_name??a.patient_name??'')+' '+(a.doctor?.full_name??a.doctor_name??'')).toLowerCase().includes(search.toLowerCase())&&(statusFilter==='todos'||a.status===statusFilter)),[rows,search,statusFilter])
 const saveMutation=useMutation({
  mutationFn:async(input:{editing:any|false;values:FormValues})=>{
   if(!backendEnabled){
    const current=readRows()
    const row={...input.values,id:input.editing?input.editing.id:crypto.randomUUID()}
    const next=input.editing?current.map(a=>a.id===input.editing.id?row:a):[row,...current]
    localStorage.setItem(key,JSON.stringify(next));return
   }
   if(!input.values.patient_id||!input.values.doctor_id)throw new Error('Selecione um paciente e um médico.')
   const start=new Date(input.values.starts_at)
   if(Number.isNaN(start.getTime()))throw new Error('Informe uma data e um horário válidos.')
   const payload={patient_id:input.values.patient_id,doctor_id:input.values.doctor_id,room_id:input.values.room_id||null,starts_at:start.toISOString(),ends_at:new Date(start.getTime()+30*60000).toISOString(),status:input.values.status,reason:input.values.reason}
   if(input.editing){const {error}=await supabase!.from('appointments').update(payload).eq('id',input.editing.id);if(error)throw error}
   else {const {error}=await supabase!.from('appointments').insert(payload);if(error)throw error}
  },
  onSuccess:async()=>{setEditing(false);setSuccess(`Consulta ${editing?'atualizada':'agendada'} ${backendEnabled?'no banco de dados.':'na demonstração.'}`);setError('');await queryClient.invalidateQueries({queryKey:['appointments']})},
  onError:(err)=>setError(friendlyError(err))
 })
 const deleteMutation=useMutation({
  mutationFn:async(row:any)=>{
   if(!backendEnabled){localStorage.setItem(key,JSON.stringify(readRows().filter(a=>a.id!==row.id)));return}
   const {error}=await supabase!.from('appointments').delete().eq('id',row.id)
   if(error)throw error
  },
  onSuccess:async()=>{setSuccess(`Consulta excluída ${backendEnabled?'do banco de dados.':'da demonstração.'}`);setError('');await queryClient.invalidateQueries({queryKey:['appointments']})},
  onError:(err)=>setError(friendlyError(err))
 })
 function open(row?:any){
  setEditing(row??null);setError('');setSuccess('')
  setValues(row?{patient_name:row.patient_name??row.patient?.full_name??'',doctor_name:row.doctor_name??row.doctor?.full_name??'',room_name:row.room_name??row.room?.name??'',patient_id:row.patient_id??'',doctor_id:row.doctor_id??'',room_id:row.room_id??'',starts_at:toLocalInput(row.starts_at),status:row.status,reason:row.reason??''}:{...blank,starts_at:toLocalInput(new Date(Date.now()+3600000).toISOString())})
 }
 function save(e:React.FormEvent){e.preventDefault();setError('');setSuccess('');if(!backendEnabled&&(!values.patient_name.trim()||!values.doctor_name.trim())){setError('Informe o nome do paciente e do médico.');return}saveMutation.mutate({editing,values})}
 function remove(row:any){if(!window.confirm('Deseja realmente excluir esta consulta?'))return;setError('');deleteMutation.mutate(row)}
 return <><PageHeader title="Consultas" subtitle="Organize horários e acompanhe atendimentos." action={<button className="btn-primary" onClick={()=>open()}><CalendarPlus size={17}/>Agendar consulta</button>}/>
 <div className={`mb-4 rounded-xl border p-3 text-sm ${backendEnabled?'border-emerald-100 bg-emerald-50/70 text-emerald-900':'border-blue-100 bg-blue-50/70 text-blue-900'}`}>{backendEnabled?'As consultas são lidas e gravadas no Supabase.':'Modo demonstração: consultas de teste ficam salvas neste navegador.'}</div>
 {error&&<Notice message={error}/ >}{success&&<Notice message={success} type="success"/>}
 {rowsQuery.isError&&<Notice message={friendlyError(rowsQuery.error)}/>}
 {optionsQuery.isError&&<Notice message={friendlyError(optionsQuery.error)}/>}
 <section className="card overflow-hidden"><div className="flex flex-col gap-3 border-b border-slate-100 p-4 lg:flex-row lg:items-center lg:justify-between"><div><p className="font-semibold text-slate-800">Agenda de consultas</p><p className="mt-1 text-xs text-slate-400">{filtered.length} consulta(s)</p></div><div className="flex flex-col gap-2 sm:flex-row"><SearchBox value={search} onChange={setSearch} placeholder="Pesquisar paciente ou médico..."/><select className="field sm:w-44" value={statusFilter} onChange={e=>setStatusFilter(e.target.value)}><option value="todos">Todos os status</option>{Object.entries(statusLabel).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></div></div>
 {rowsQuery.isPending?<div className="p-8"><Loading label="Carregando agenda..."/></div>:filtered.length===0?<EmptyState title="Nenhuma consulta encontrada" detail="Adicione uma consulta para preencher a agenda."/>:<div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr>{['Data e horário','Paciente','Médico','Sala','Status','Ações'].map(h=><th key={h} className="px-5 py-3.5 font-semibold">{h}</th>)}</tr></thead><tbody className="divide-y divide-slate-100">{filtered.map((a:any)=><tr key={a.id} className="hover:bg-slate-50/70"><td className="px-5 py-4">{a.starts_at?formatDateTime(a.starts_at):'—'}</td><td className="px-5 py-4">{a.patient?.full_name??a.patient_name??'—'}</td><td className="px-5 py-4">{a.doctor?.full_name??a.doctor_name??'—'}</td><td className="px-5 py-4">{a.room?.name??a.room_name??'—'}</td><td className="px-5 py-4"><StatusBadge status={a.status}/></td><td className="px-5 py-4"><div className="flex items-center gap-1"><button onClick={()=>open(a)} className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-700" aria-label="Editar consulta"><Pencil size={16}/></button><button onClick={()=>remove(a)} disabled={deleteMutation.isPending} className="rounded-lg p-2 text-rose-500 hover:bg-rose-50" aria-label="Excluir consulta"><Trash2 size={16}/></button></div></td></tr>)}</tbody></table></div>}</section>
 {editing!==false&&<Modal title={editing?'Editar consulta':'Agendar consulta'} onClose={()=>setEditing(false)}><form onSubmit={save} className="space-y-4"><div className="grid gap-4 sm:grid-cols-2">
 {backendEnabled?<><div><label className="field-label" htmlFor="patient_id">Paciente *</label><select id="patient_id" className="field" required value={values.patient_id} onChange={e=>setValues(v=>({...v,patient_id:e.target.value}))}><option value="">Selecione um paciente</option>{(optionsQuery.data?.patients??[]).map((p:any)=><option key={p.id} value={p.id}>{p.full_name}</option>)}</select></div><div><label className="field-label" htmlFor="doctor_id">Médico *</label><select id="doctor_id" className="field" required value={values.doctor_id} onChange={e=>setValues(v=>({...v,doctor_id:e.target.value}))}><option value="">Selecione um médico</option>{(optionsQuery.data?.doctors??[]).map((d:any)=><option key={d.id} value={d.id}>{d.full_name}</option>)}</select></div><div><label className="field-label" htmlFor="room_id">Sala</label><select id="room_id" className="field" value={values.room_id} onChange={e=>setValues(v=>({...v,room_id:e.target.value}))}><option value="">Sem sala definida</option>{(optionsQuery.data?.rooms??[]).map((r:any)=><option key={r.id} value={r.id}>{r.name}</option>)}</select></div></>:<><div><label className="field-label" htmlFor="patient_name">Nome do paciente *</label><input id="patient_name" required className="field" value={values.patient_name} onChange={e=>setValues(v=>({...v,patient_name:e.target.value}))}/></div><div><label className="field-label" htmlFor="doctor_name">Nome do médico *</label><input id="doctor_name" required className="field" value={values.doctor_name} onChange={e=>setValues(v=>({...v,doctor_name:e.target.value}))}/></div><div><label className="field-label" htmlFor="room_name">Sala / local</label><input id="room_name" className="field" value={values.room_name} onChange={e=>setValues(v=>({...v,room_name:e.target.value}))}/></div></>}
 <div><label className="field-label" htmlFor="starts_at">Data e horário *</label><input id="starts_at" required className="field" type="datetime-local" value={values.starts_at} onChange={e=>setValues(v=>({...v,starts_at:e.target.value}))}/></div>
 <div><label className="field-label" htmlFor="status">Status</label><select id="status" className="field" value={values.status} onChange={e=>setValues(v=>({...v,status:e.target.value as AppointmentStatus}))}>{Object.entries(statusLabel).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></div>
 <div className="sm:col-span-2"><label className="field-label" htmlFor="reason">Observações</label><textarea id="reason" className="field min-h-20" value={values.reason} onChange={e=>setValues(v=>({...v,reason:e.target.value}))}/></div>
 </div><p className="text-xs text-slate-500">A duração padrão da consulta é de 30 minutos.</p><div className="flex justify-end gap-2 border-t border-slate-100 pt-4"><button type="button" className="btn-secondary" onClick={()=>setEditing(false)}>Cancelar</button><button disabled={saveMutation.isPending} className="btn-primary">{saveMutation.isPending?'Salvando...':'Salvar consulta'}</button></div></form></Modal>}
 </>
}
