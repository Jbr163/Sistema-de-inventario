import React, { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  FiGrid, FiMonitor, FiHardDrive, FiFileText, FiUsers,
  FiBell, FiSearch, FiLogOut, FiMenu, FiX, FiChevronDown, FiRepeat
} from 'react-icons/fi'
import './Layout.css'

function Layout({ children }) {
  const [sidebarAbierto, setSidebarAbierto] = useState(false)
  const [dropdownAbierto, setDropdownAbierto] = useState(false)
  const { usuario, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const menuItems = [
    { path: '/dashboard', label: 'Dashboard', icon: <FiGrid /> },
    { path: '/equipos', label: 'Equipos', icon: <FiMonitor /> },
    { path: '/componentes', label: 'Componentes', icon: <FiHardDrive /> },
    { path: '/movimientos', label: 'Movimientos', icon: <FiRepeat /> },
    { path: '/reportes', label: 'Reportes', icon: <FiFileText /> },
  ]

  const cerrarSesion = () => {
    logout()
    navigate('/')
  }

  return (
    <div className="layout">
      <div className={`sidebar ${sidebarAbierto ? 'abierto' : ''}`}>
        <div className="sidebar-header">
          <FiMonitor className="sidebar-logo" />
          <h2>Inventario Central</h2>
        </div>
        <nav className="sidebar-nav">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`sidebar-item ${location.pathname === item.path ? 'activo' : ''}`}
              onClick={() => setSidebarAbierto(false)}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
        <div className="sidebar-footer">
          <button className="cerrar-sesion-btn" onClick={cerrarSesion}>
            <FiLogOut />
            <span>Cerrar Sesión</span>
          </button>
        </div>
      </div>

      <div className="main-content">
        <header className="topbar">
          <button className="menu-toggle" onClick={() => setSidebarAbierto(!sidebarAbierto)}>
            {sidebarAbierto ? <FiX /> : <FiMenu />}
          </button>
          <div className="buscador">
            <FiSearch className="buscador-icono" />
            <input type="text" placeholder="Buscar..." />
          </div>
          <div className="topbar-derecha">
            <button className="notificaciones-btn">
              <FiBell />
            </button>
            <div className="perfil-dropdown">
              <button
                className="perfil-btn"
                onClick={() => setDropdownAbierto(!dropdownAbierto)}
              >
                <div className="avatar">
                  {usuario?.nombre?.charAt(0).toUpperCase()}
                </div>
                <span className="perfil-nombre">{usuario?.nombre}</span>
                <FiChevronDown />
              </button>
              {dropdownAbierto && (
                <div className="dropdown-menu">
                  <button onClick={cerrarSesion}>
                    <FiLogOut /> Cerrar Sesión
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="content">
          {children}
        </main>
      </div>

      {sidebarAbierto && (
        <div className="overlay" onClick={() => setSidebarAbierto(false)}></div>
      )}
    </div>
  )
}

export default Layout
