import { Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './components/AppLayout'
import Dashboard from './pages/Dashboard'
import Patients from './pages/Patients'
import Doctors from './pages/Doctors'
import Appointments from './pages/Appointments'
import Rooms from './pages/Rooms'
import Insurance from './pages/Insurance'

export default function App() {
  return <Routes>
    <Route element={<AppLayout email="Modo demonstração" />}>
      <Route index element={<Dashboard/>}/>
      <Route path="pacientes" element={<Patients/>}/>
      <Route path="medicos" element={<Doctors/>}/>
      <Route path="consultas" element={<Appointments/>}/>
      <Route path="salas" element={<Rooms/>}/>
      <Route path="convenios" element={<Insurance/>}/>
    </Route>
    <Route path="/login" element={<Navigate to="/" replace/>}/>
    <Route path="*" element={<Navigate to="/" replace/>}/>
  </Routes>
}
