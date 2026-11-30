import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { EmptyState, Loading, Modal, Notice, PageHeader, SearchBox } from './Ui'
import { supabase } from '../lib/supabase'
import { useAppStore } from '../store/appStore'

export type Field = { name:string; label:string; type?:'text'|'email'|'date'|'tel'|'textarea'|'checkbox'; required?:boolean; placeholder?:string }
type Config = { table:string; title:string; subtitle:string; singular:string; searchField:string; fields:Field[]; columns:{key:string;label:string;render?:(row:any)=>ReactNode}[]; defaults:Record<string,any>; validate?:(values:Record<string,any>)=>string }
const storageKey = (table:string) => `medflow-demo-${table}`
function readRows(table:string):any[] { try { const value=localStorage.getItem(storageKey(table)); return value?JSON.parse(value):[] } catch { return [] } }
function writeRows(table:string,rows:any[]) { localStorage.setItem(storageKey(table),JSON.stringify(rows)) }
function friendlyError(error:unknown) {
 const message=error instanceof Error?error.message:String(error??'Erro desconhecido')
 if(message.includes('row-level security')||message.includes('permission denied')) return 'O banco recusou a operação por permissão. Entre com uma conta administradora e confira as políticas RLS.'
 if(message.includes('patients_cpf')||message.toLowerCase().includes('cpf')) return 'O banco ainda exige CPF. Aplique a migração 002_optional_cpf_and_seed.sql no Supabase e tente novamente.'
 return `Não foi possível salvar no banco: ${message}`
}

export default function CrudPage({config}:{config:Config}) {
 const queryClient=useQueryClient()
 const {user,demoMode}=useAppStore()
 const [search,setSearch]=useState('')
 const [editing,setEditing]=useState<any|false>(false)
 const [values,setValues]=useState<Record<string,any>>({})
 const [error,setError]=useState('')
 const [success,setSuccess]=useState('')
 const backendEnabled=Boolean(supabase&&user&&!demoMode)
 const rowsQuery=useQuery({
  queryKey:['records',config.table,backendEnabled?user?.id:'demo'],
  enabled:true,
  queryFn:async()=>{
   if(!backendEnabled)return readRows(config.table)
   const {data,error}=await supabase!.from(config.table).select('*').order('created_at',{ascending:false})
   if(error)throw error
   return (data??[]) as any[]
  }
 })
 const rows=rowsQuery.data??[]
 const filtered=useMemo(()=>rows.filter(r=>String(r[config.searchField]??'').toLowerCase().includes(search.toLowerCase())),[rows,search,config.searchField])
 const saveMutation=useMutation({
  mutationFn:async(input:{editing:any|false;payload:Record<string,any>})=>{
   if(!backendEnabled){
    const current=readRows(config.table)
    const next=input.editing?current.map(r=>r.id===input.editing.id?{...r,...input.payload}:r):[{id:crypto.randomUUID(),...input.payload,created_at:new Date().toISOString()},...current]
    writeRows(config.table,next)
    return next
   }
   if(input.editing){
    const {data,error}=await supabase!.from(config.table).update(input.payload).eq('id',input.editing.id).select().single()
    if(error)throw error
    return data
   }
   const {data,error}=await supabase!.from(config.table).insert(input.payload).select().single()
   if(error)throw error
   return data
  },
  onSuccess:async()=>{
   setEditing(false);setSuccess(`${config.singular} ${editing?'atualizado':'cadastrado'} com sucesso${backendEnabled?' no banco de dados.':' na demonstração.'}`)
   setError('')
   await queryClient.invalidateQueries({queryKey:['records',config.table]})
  },
  onError:(err)=>setError(friendlyError(err))
 })
 const deleteMutation=useMutation({
  mutationFn:async(row:any)=>{
   if(!backendEnabled){writeRows(config.table,readRows(config.table).filter(r=>r.id!==row.id));return}
   const {error}=await supabase!.from(config.table).delete().eq('id',row.id)
   if(error)throw error
  },
  onSuccess:async()=>{setSuccess(`${config.singular} excluído${backendEnabled?' do banco de dados.':' da demonstração.'}`);setError('');await queryClient.invalidateQueries({queryKey:['records',config.table]})},
  onError:(err)=>setError(friendlyError(err))
 })
 function open(row?:any){setEditing(row??null);setValues(row?Object.fromEntries(config.fields.map(f=>[f.name,row[f.name]??(f.type==='checkbox'?false:'')])):{...config.defaults});setError('');setSuccess('')}
 function save(e:React.FormEvent){
  e.preventDefault();setError('');setSuccess('')
  const missing=config.fields.find(f=>f.required&&!String(values[f.name]??'').trim())
  if(missing){setError(`Preencha o campo "${missing.label}".`);return}
  const validation=config.validate?.(values)
  if(validation){setError(validation);return}
  const payload=Object.fromEntries(config.fields.map(f=>{
   let value=values[f.name]??(f.type==='checkbox'?false:'')
   if((f.type==='date'||(f.name==='cpf'&&String(value).trim()===''))&&value==='')value=null
   return [f.name,value]
  }))
  saveMutation.mutate({editing,payload})
 }
 function remove(row:any){if(!window.confirm(`Deseja realmente excluir "${row[config.searchField]}"?`))return;setError('');deleteMutation.mutate(row)}
 return <><PageHeader title={config.title} subtitle={config.subtitle} action={<button className="btn-primary" onClick={()=>open()}><Plus size={17}/>Adicionar {config.singular.toLowerCase()}</button>}/>
 <div className={`mb-4 rounded-xl border p-3 text-sm ${backendEnabled?'border-emerald-100 bg-emerald-50/70 text-emerald-900':'border-blue-100 bg-blue-50/70 text-blue-900'}`}>{backendEnabled?'Conectado ao Supabase: alterações persistem no banco de dados.':'Modo demonstração: os registros ficam salvos apenas neste navegador. Entre com uma conta para usar o banco de dados real.'}</div>
 {error&&<div className="mb-4"><Notice message={error}/></div>}{success&&<div className="mb-4"><Notice message={success} type="success"/></div>}
 {rowsQuery.isError&&<div className="mb-4"><Notice message={friendlyError(rowsQuery.error)}/></div>}
 <section className="card overflow-hidden"><div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-semibold text-slate-800">Todos os registros</p><p className="mt-1 text-xs text-slate-400">{filtered.length} registro(s)</p></div><SearchBox value={search} onChange={setSearch} placeholder={`Pesquisar ${config.singular.toLowerCase()}...`}/></div>
 {rowsQuery.isPending?<div className="p-8"><Loading label="Carregando registros..."/></div>:filtered.length===0?<EmptyState title="Nenhum registro encontrado" detail={search?'Tente outro termo de pesquisa.':'Adicione o primeiro registro usando o botão acima.'}/>:<div className="overflow-x-auto"><table className="w-full min-w-[620px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr>{config.columns.map(c=><th key={c.key} className="px-5 py-3.5 font-semibold">{c.label}</th>)}<th className="px-5 py-3.5 text-right font-semibold">Ações</th></tr></thead><tbody className="divide-y divide-slate-100">{filtered.map(row=><tr key={row.id} className="hover:bg-slate-50/70">{config.columns.map(c=><td key={c.key} className="px-5 py-4 text-slate-700">{c.render?c.render(row):row[c.key]||'—'}</td>)}<td className="px-5 py-4"><div className="flex justify-end gap-1"><button onClick={()=>open(row)} className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-700" aria-label="Editar"><Pencil size={16}/></button><button onClick={()=>remove(row)} disabled={deleteMutation.isPending} className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600" aria-label="Excluir"><Trash2 size={16}/></button></div></td></tr>)}</tbody></table></div>}</section>
 {editing!==false&&<Modal title={`${editing?'Editar':'Adicionar'} ${config.singular.toLowerCase()}`} onClose={()=>setEditing(false)}><form onSubmit={save} className="space-y-4"><p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600">{backendEnabled?'Os dados serão salvos no banco conectado.':'Esta é uma demonstração; os dados ficam apenas neste navegador.'}</p>{error&&<Notice message={error}/>}<div className="grid gap-4 sm:grid-cols-2">{config.fields.map(f=><div key={f.name} className={f.type==='textarea'?'sm:col-span-2':''}>{f.type==='checkbox'?<label className="flex items-center gap-2 pt-2 text-sm font-medium text-slate-700"><input type="checkbox" checked={!!values[f.name]} onChange={e=>setValues(v=>({...v,[f.name]:e.target.checked}))}/>{f.label}</label>:<><label className="field-label" htmlFor={f.name}>{f.label}{f.required?' *':''}</label>{f.type==='textarea'?<textarea id={f.name} className="field min-h-24" value={values[f.name]??''} onChange={e=>setValues(v=>({...v,[f.name]:e.target.value}))} placeholder={f.placeholder}/>:<input id={f.name} className="field" type={f.type??'text'} value={values[f.name]??''} onChange={e=>setValues(v=>({...v,[f.name]:e.target.value}))} placeholder={f.placeholder} required={f.required}/>}</>}</div>)}</div><div className="flex justify-end gap-2 border-t border-slate-100 pt-4"><button type="button" className="btn-secondary" onClick={()=>setEditing(false)}>Cancelar</button><button disabled={saveMutation.isPending} className="btn-primary">{saveMutation.isPending?'Salvando...':'Salvar cadastro'}</button></div></form></Modal>}
 </>
}
