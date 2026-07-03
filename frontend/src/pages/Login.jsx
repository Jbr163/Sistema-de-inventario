import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { authApi } from '../services/api'
import { FiMonitor, FiUser, FiLock } from 'react-icons/fi'
import './Login.css'

function Login() {
  const [usuario, setUsuario] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [recordar, setRecordar] = useState(false)
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)
  const navigate = useNavigate()
  const { login } = useAuth()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!usuario || !contrasena) {
      setError('Por favor complete todos los campos')
      return
    }

    setCargando(true)

    try {
      const response = await authApi.login(usuario, contrasena)
      login(response.data.token, response.data.usuario)
      navigate('/dashboard')
    } catch (err) {
      if (err.response && err.response.data) {
        setError(err.response.data.mensaje)
      } else {
        setError('Error de conexión con el servidor')
      }
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <div className="login-logo">
            <FiMonitor />
          </div>
          <h1>Inventario Central</h1>
          <p>Inicie sesión para continuar</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          {error && <div className="login-error">{error}</div>}

          <div className="campo">
            <FiUser className="campo-icono" />
            <input
              type="text"
              placeholder="Usuario"
              value={usuario}
              onChange={(e) => setUsuario(e.target.value)}
            />
          </div>

          <div className="campo">
            <FiLock className="campo-icono" />
            <input
              type="password"
              placeholder="Contraseña"
              value={contrasena}
              onChange={(e) => setContrasena(e.target.value)}
            />
          </div>

          <div className="login-opciones">
            <label className="recordar">
              <input
                type="checkbox"
                checked={recordar}
                onChange={(e) => setRecordar(e.target.checked)}
              />
              Recordarme
            </label>
          </div>

          <button type="submit" className="login-btn" disabled={cargando}>
            {cargando ? 'Iniciando sesión...' : 'Iniciar Sesión'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default Login
