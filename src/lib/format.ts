export const formatDate = (value?: string | null) => value
  ? new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short' }).format(new Date(value + (value.length === 10 ? 'T12:00:00' : '')))
  : '—'
export const formatDateTime = (value?: string | null) => value
  ? new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(value))
  : '—'
export const formatTime = (value?: string | null) => value
  ? new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' }).format(new Date(value))
  : '—'
export const todayStart = () => { const d = new Date(); d.setHours(0,0,0,0); return d.toISOString() }
export const todayEnd = () => { const d = new Date(); d.setHours(23,59,59,999); return d.toISOString() }
export const toLocalInput = (value: Date) => { const local = new Date(value.getTime() - value.getTimezoneOffset() * 60000); return local.toISOString().slice(0,16) }
export const statusLabel: Record<string, string> = { agendada: 'Agendada', confirmada: 'Confirmada', concluida: 'Concluída', cancelada: 'Cancelada' }
