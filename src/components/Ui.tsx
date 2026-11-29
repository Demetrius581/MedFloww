import type { ReactNode } from 'react'
import { AlertCircle, CheckCircle2, LoaderCircle, Search, X } from 'lucide-react'

export function PageHeader({ title, subtitle, action }: { title: string; subtitle: string; action?: ReactNode }) {
  return <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div><h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1><p className="mt-1 text-sm text-slate-500">{subtitle}</p></div>{action}</div>
}
export function SearchBox({ value, onChange, placeholder = 'Pesquisar...' }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return <div className="relative w-full sm:max-w-xs"><Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><input className="field pl-9" value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}/></div>
}
export function EmptyState({ title, detail }: { title: string; detail: string }) {
  return <div className="px-6 py-14 text-center"><div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400"><AlertCircle size={22}/></div><p className="font-semibold text-slate-800">{title}</p><p className="mt-1 text-sm text-slate-500">{detail}</p></div>
}
export function Loading({ label = 'Carregando...' }: { label?: string }) {
  return <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-500"><LoaderCircle size={18} className="animate-spin"/>{label}</div>
}
export function StatusBadge({ status }: { status: string }) {
  const classes: Record<string,string> = { agendada:'bg-blue-50 text-blue-700',confirmada:'bg-emerald-50 text-emerald-700',concluida:'bg-slate-100 text-slate-600',cancelada:'bg-rose-50 text-rose-700',ativo:'bg-emerald-50 text-emerald-700',inativo:'bg-slate-100 text-slate-500' }
  const labels: Record<string,string> = { agendada:'Agendada',confirmada:'Confirmada',concluida:'Concluída',cancelada:'Cancelada',ativo:'Ativo',inativo:'Inativo' }
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${classes[status] ?? 'bg-slate-100 text-slate-600'}`}>{labels[status] ?? status}</span>
}
export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/40 p-0 backdrop-blur-[2px] sm:items-center sm:p-4" onMouseDown={e => { if(e.target === e.currentTarget) onClose() }}><section className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-2xl bg-white p-5 shadow-2xl sm:rounded-2xl sm:p-6"><div className="mb-5 flex items-center justify-between"><h2 className="text-lg font-bold text-slate-900">{title}</h2><button onClick={onClose} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100" aria-label="Fechar"><X size={19}/></button></div>{children}</section></div>
}
export function Notice({ message, type = 'error' }: { message: string; type?: 'error' | 'success' }) {
  const success = type === 'success'
  return <div className={`mb-4 flex items-start gap-2 rounded-xl border p-3 text-sm ${success ? 'border-emerald-100 bg-emerald-50 text-emerald-800' : 'border-rose-100 bg-rose-50 text-rose-700'}`}>{success ? <CheckCircle2 size={18}/> : <AlertCircle size={18}/>}<span>{message}</span></div>
}
