import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Equipos from './pages/Equipos'
import Componentes from './pages/Componentes'
import Reportes from './pages/Reportes'
import Movimientos from './pages/Movimientos'
import Layout from './components/Layout'
import { AuthProvider, useAuth } from './context/AuthContext'

function RutaProtegida({ children }) {
  const { token } = useAuth()
  if (!token) {
    return <Navigate to="/" replace />
  }
  return children
}

function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/dashboard" element={<RutaProtegida><Layout><Dashboard /></Layout></RutaProtegida>} />
        <Route path="/equipos" element={<RutaProtegida><Layout><Equipos /></Layout></RutaProtegida>} />
        <Route path="/componentes" element={<RutaProtegida><Layout><Componentes /></Layout></RutaProtegida>} />
        <Route path="/reportes" element={<RutaProtegida><Layout><Reportes /></Layout></RutaProtegida>} />
        <Route path="/movimientos" element={<RutaProtegida><Layout><Movimientos /></Layout></RutaProtegida>} />
      </Routes>
    </AuthProvider>
  )
}

export default App
