import { useState } from 'react'
import { Activity, ArrowRight, LockKeyhole, Mail, UserRound, Eye, EyeOff } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import { Notice } from '../components/Ui'
import { useAppStore } from '../store/appStore'

type Mode = 'login' | 'signup' | 'reset' | 'update'

export default function Login() {
 const [mode,setMode]=useState<Mode>(()=>window.location.hash.includes('type=recovery')?'update':'login')
 const [fullName,setFullName]=useState('')
 const [email,setEmail]=useState('')
 const [password,setPassword]=useState('')
 const [showPassword,setShowPassword]=useState(false)
 const [error,setError]=useState('')
 const [message,setMessage]=useState('')
 const [busy,setBusy]=useState(false)
 const navigate=useNavigate()
 const setUser=useAppStore((state)=>state.setUser)
 const setDemoMode=useAppStore((state)=>state.setDemoMode)

 function changeMode(next:Mode){setMode(next);setError('');setMessage('')}
 async function continueDemo(){if(supabase) await supabase.auth.signOut();setUser(null);setDemoMode(true);navigate('/')}

 async function submit(e:React.FormEvent){
  e.preventDefault();setError('');setMessage('')
  if(!supabase){setError('A conexão com o Supabase não está configurada. Você ainda pode abrir a demonstração.');return}
  setBusy(true)
  try{
   if(mode==='login'){
    const {data,error}=await supabase.auth.signInWithPassword({email:email.trim(),password})
    if(error) throw error
    setUser(data.user);setDemoMode(false);navigate('/')
   }else if(mode==='update'){
    const {error}=await supabase.auth.updateUser({password})
    if(error) throw error
    setPassword('');setMessage('Senha atualizada com sucesso. Você já pode entrar com a nova senha.');setMode('login')
   }else if(mode==='signup'){
    const {data,error}=await supabase.auth.signUp({email:email.trim(),password,options:{data:{full_name:fullName.trim()},emailRedirectTo:window.location.origin+'/login'}})
    if(error) throw error
    if(data.session&&data.user){setUser(data.user);setDemoMode(false);navigate('/')}
    else setMessage('Conta criada. Confira seu e-mail para confirmar o cadastro e depois entre no MedFlow.')
   }else{
    const {error}=await supabase.auth.resetPasswordForEmail(email.trim(),{redirectTo:window.location.origin+'/login'})
    if(error) throw error
    setMessage('Se esse e-mail estiver cadastrado, você receberá as instruções para redefinir a senha.')
   }
  }catch(err){
   const raw=err instanceof Error?err.message:'Erro inesperado'
   setError(raw.toLowerCase().includes('invalid login credentials')?'E-mail ou senha incorretos. Confira os dados ou crie uma conta.':raw.toLowerCase().includes('email not confirmed')?'Confirme seu e-mail antes de entrar.':raw)
  }finally{setBusy(false)}
 }

 const heading=mode==='login'?'Acesse sua conta':mode==='signup'?'Crie sua conta':mode==='update'?'Defina uma nova senha':'Recupere sua senha'
 const buttonText=mode==='login'?'Entrar no sistema':mode==='signup'?'Criar conta':mode==='update'?'Salvar nova senha':'Enviar instruções'
 return <div className="flex min-h-screen bg-white">
  <div className="hidden w-1/2 flex-col justify-between bg-gradient-to-br from-blue-700 via-blue-700 to-indigo-900 p-12 text-white lg:flex">
   <Link to="/" className="flex items-center gap-3 text-white"><div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15"><Activity size={24}/></div><span className="text-2xl font-extrabold">MedFlow</span></Link>
   <div className="max-w-lg"><p className="mb-4 text-sm font-bold uppercase tracking-[.2em] text-blue-200">Gestão de clínicas</p><h2 className="text-4xl font-bold leading-tight">Mais organização para uma rotina de cuidado melhor.</h2><p className="mt-5 leading-7 text-blue-100">Pacientes, profissionais e consultas organizados em uma plataforma simples e intuitiva.</p></div>
   <p className="text-xs text-blue-200">© {new Date().getFullYear()} MedFlow</p>
  </div>
  <div className="flex flex-1 items-center justify-center p-6 sm:p-10"><div className="w-full max-w-md">
   <Link to="/" className="mb-10 flex items-center gap-3 lg:hidden"><div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white"><Activity size={24}/></div><span className="text-2xl font-extrabold text-slate-900">Med<span className="text-blue-600">Flow</span></span></Link>
   <div className="mb-8"><p className="text-sm font-semibold text-blue-600">GESTÃO CLÍNICA</p><h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{heading}</h1><p className="mt-2 text-sm text-slate-500">{mode==='login'?'Entre com seu e-mail e senha.':mode==='signup'?'Cadastre uma conta para acessar os dados do banco.':mode==='update'?'Escolha uma nova senha para sua conta.':'Informe seu e-mail para receber o link de recuperação.'}</p></div>
   {error&&<div className="mb-4"><Notice message={error}/></div>}
   {message&&<div className="mb-4"><Notice message={message} type="success"/></div>}
   {!isSupabaseConfigured&&<div className="mb-4"><Notice message="O Supabase não está configurado neste ambiente. A demonstração continua disponível."/></div>}
   <form onSubmit={submit} className="space-y-4">
    {mode==='signup'&&<div><label className="field-label" htmlFor="fullName">Nome completo</label><div className="relative"><UserRound size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><input id="fullName" className="field pl-10" autoComplete="name" required value={fullName} onChange={e=>setFullName(e.target.value)} placeholder="Seu nome"/></div></div>}
    {mode!=='update'&&<div><label className="field-label" htmlFor="email">E-mail</label><div className="relative"><Mail size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><input id="email" className="field pl-10" type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="voce@exemplo.com"/></div></div>}
    {mode!=='reset'&&<div><label className="field-label" htmlFor="password">Senha</label><div className="relative"><LockKeyhole size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><input id="password" className="field pl-10 pr-11" type={showPassword?'text':'password'} autoComplete={mode==='login'?'current-password':'new-password'} required minLength={8} value={password} onChange={e=>setPassword(e.target.value)} placeholder="Mínimo de 8 caracteres"/><button type="button" onClick={()=>setShowPassword(v=>!v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" aria-label={showPassword?'Ocultar senha':'Mostrar senha'}>{showPassword?<EyeOff size={17}/>:<Eye size={17}/>}</button></div></div>}
    {mode==='login'&&<div className="flex justify-end"><button type="button" onClick={()=>changeMode('reset')} className="text-sm font-semibold text-blue-600 hover:text-blue-700">Esqueci minha senha</button></div>}
    <button disabled={busy||!isSupabaseConfigured} className="btn-primary w-full justify-center py-3 disabled:cursor-not-allowed disabled:opacity-60">{busy?'Aguarde...':buttonText} {!busy&&<ArrowRight size={17}/>}</button>
   </form>
   <div className="mt-5 text-center text-sm text-slate-500">
    {mode==='login'?<>Ainda não tem conta? <button onClick={()=>changeMode('signup')} className="font-semibold text-blue-600">Criar conta</button></>:mode==='signup'?<button onClick={()=>changeMode('login')} className="font-semibold text-blue-600">Voltar para entrar</button>:mode==='reset'?<button onClick={()=>changeMode('login')} className="font-semibold text-blue-600">Voltar para entrar</button>:null}
   </div>
   <div className="my-6 flex items-center gap-3"><div className="h-px flex-1 bg-slate-200"/><span className="text-xs text-slate-400">ou</span><div className="h-px flex-1 bg-slate-200"/></div>
   <button onClick={continueDemo} className="btn-secondary w-full justify-center py-3">Continuar em modo demonstração</button>
   <p className="mt-4 text-center text-xs leading-5 text-slate-400">A demonstração usa dados de teste no navegador. Para testar o banco, entre com uma conta confirmada.</p>
  </div></div>
 </div>
}
