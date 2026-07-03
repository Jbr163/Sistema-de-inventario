import React, { useState, useEffect } from 'react'
import { dashboardApi } from '../services/api'
import { FiMonitor, FiMousePointer, FiPrinter, FiCpu, FiTablet } from 'react-icons/fi'
import './Dashboard.css'

function Dashboard() {
  const [datos, setDatos] = useState(null)
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    cargarDatos()
  }, [])

  const cargarDatos = async () => {
    try {
      const response = await dashboardApi.getEstadisticas()
      setDatos(response.data)
    } catch (error) {
      console.error('Error al cargar datos del dashboard:', error)
    } finally {
      setCargando(false)
    }
  }

  const contarPorTipo = (tipo) => {
    if (!datos || !datos.tipos) return 0
    const encontrado = datos.tipos.find(t => t.tipo.toLowerCase() === tipo.toLowerCase())
    return encontrado ? encontrado.cantidad : 0
  }

  const tarjetas = [
    { titulo: 'CPUs', cantidad: contarPorTipo('cpu'), icono: <FiCpu />, color: '#2196f3' },
    { titulo: 'Monitores', cantidad: contarPorTipo('monitor'), icono: <FiMonitor />, color: '#4caf50' },
    { titulo: 'Mouse', cantidad: contarPorTipo('mouse'), icono: <FiMousePointer />, color: '#ff9800' },
    { titulo: 'Teclados', cantidad: contarPorTipo('teclado'), icono: <FiTablet />, color: '#9c27b0' },
    { titulo: 'Impresoras', cantidad: contarPorTipo('impresora'), icono: <FiPrinter />, color: '#f44336' },
  ]

  if (cargando) {
    return <div className="cargando">Cargando...</div>
  }

  return (
    <div className="dashboard">
      <h1 className="pagina-titulo">Dashboard</h1>

      <div className="tarjetas-grid">
        {tarjetas.map((tarjeta, index) => (
          <div className="tarjeta" key={index}>
            <div className="tarjeta-icono" style={{ background: tarjeta.color }}>
              {tarjeta.icono}
            </div>
            <div className="tarjeta-info">
              <span className="tarjeta-cantidad">{tarjeta.cantidad}</span>
              <span className="tarjeta-titulo">{tarjeta.titulo}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="dashboard-grid">
        <div className="dashboard-card">
          <h3>Distribución por Tipo</h3>
          <div className="grafico-barras">
            {datos?.tipos?.map((tipo, index) => {
              const max = Math.max(...datos.tipos.map(t => t.cantidad))
              const altura = (tipo.cantidad / max) * 200
              return (
                <div className="barra-item" key={index}>
                  <span className="barra-valor">{tipo.cantidad}</span>
                  <div className="barra" style={{ height: `${altura}px` }}></div>
                  <span className="barra-label">{tipo.tipo}</span>
                </div>
              )
            })}
          </div>
        </div>

        <div className="dashboard-card">
          <h3>Distribución por Estado</h3>
          <div className="grafico-circular">
            {datos?.estados?.map((estado, index) => {
              const total = datos.estados.reduce((sum, e) => sum + e.cantidad, 0)
              const porcentaje = ((estado.cantidad / total) * 100).toFixed(1)
              const colores = ['#2196f3', '#4caf50', '#ff9800', '#f44336', '#9c27b0']
              return (
                <div className="estado-item" key={index}>
                  <div className="estado-barra">
                    <div
                      className="estado-barra-llenado"
                      style={{
                        width: `${porcentaje}%`,
                        background: colores[index % colores.length]
                      }}
                    ></div>
                  </div>
                  <div className="estado-info">
                    <span className="estado-nombre">{estado.estado}</span>
                    <span className="estado-cantidad">{estado.cantidad} ({porcentaje}%)</span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      <div className="dashboard-card">
        <h3>Últimos Equipos Registrados</h3>
        <div className="tabla-contenedor">
          <table className="tabla">
            <thead>
              <tr>
                <th>Código</th>
                <th>Tipo</th>
                <th>Marca</th>
                <th>Modelo</th>
                <th>Estado</th>
                <th>Área</th>
                <th>Responsable</th>
              </tr>
            </thead>
            <tbody>
              {datos?.ultimos?.map((equipo) => (
                <tr key={equipo.id}>
                  <td>{equipo.codigo}</td>
                  <td>{equipo.tipo}</td>
                  <td>{equipo.marca}</td>
                  <td>{equipo.modelo}</td>
                  <td>
                    <span className={`estado-badge ${equipo.estado.toLowerCase()}`}>
                      {equipo.estado}
                    </span>
                  </td>
                  <td>{equipo.area}</td>
                  <td>{equipo.responsable}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
