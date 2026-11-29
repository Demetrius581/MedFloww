export type Role = 'admin' | 'recepcionista'
export type AppointmentStatus = 'agendada' | 'confirmada' | 'concluida' | 'cancelada'
export interface Patient { id: string; full_name: string; cpf: string; phone: string; email: string; birth_date: string | null; notes: string; created_at: string }
export interface Doctor { id: string; full_name: string; crm: string; specialty: string; phone: string; email: string; schedule_notes: string; active: boolean }
export interface Room { id: string; name: string; description: string; active: boolean }
export interface InsurancePlan { id: string; provider_name: string; details: string; active: boolean }
export interface Appointment { id: string; patient_id: string; doctor_id: string; room_id: string | null; insurance_plan_id: string | null; starts_at: string; ends_at: string; status: AppointmentStatus; reason: string; patient?: Pick<Patient, 'full_name'>; doctor?: Pick<Doctor, 'full_name' | 'specialty'>; room?: Pick<Room, 'name'> | null }
