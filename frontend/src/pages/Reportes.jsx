import React, { useState, useEffect } from 'react'
import { reportesApi } from '../services/api'
import { FiDownload, FiPrinter, FiFileText, FiSearch } from 'react-icons/fi'
import './Reportes.css'

function Reportes() {
  const [filtros, setFiltros] = useState({ categoria: '', estado: '', area: '' })
  const [datos, setDatos] = useState({ equipos: [], distribucion: [] })
  const [cargando, setCargando] = useState(false)

  useEffect(() => {
    cargarReportes()
  }, [])

  const cargarReportes = async (filtrosActualizados) => {
    setCargando(true)
    const params = filtrosActualizados || filtros
    const paramsLimpios = {}
    if (params.categoria) paramsLimpios.categoria = params.categoria
    if (params.estado) paramsLimpios.estado = params.estado
    if (params.area) paramsLimpios.area = params.area

    try {
      const response = await reportesApi.getReportes(paramsLimpios)
      setDatos(response.data)
    } catch (error) {
      console.error('Error al cargar reportes:', error)
    } finally {
      setCargando(false)
    }
  }

  const handleFiltroChange = (e) => {
    const nuevosFiltros = { ...filtros, [e.target.name]: e.target.value }
    setFiltros(nuevosFiltros)
    cargarReportes(nuevosFiltros)
  }

  const limpiarFiltros = () => {
    const vacio = { categoria: '', estado: '', area: '' }
    setFiltros(vacio)
    cargarReportes(vacio)
  }

  const exportarPDF = () => {
    window.print()
  }

  const exportarExcel = () => {
    let csv = 'Código,Tipo,Marca,Modelo,Serie,Estado,Área,Responsable\n'
    datos.equipos.forEach(eq => {
      csv += `"${eq.codigo}","${eq.tipo}","${eq.marca}","${eq.modelo}","${eq.serie}","${eq.estado}","${eq.area}","${eq.responsable}"\n`
    })
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = 'reporte_equipos.csv'
    link.click()
  }

  const tipos = ['CPU', 'Monitor', 'Mouse', 'Teclado', 'Impresora', 'Laptop', 'Tablet', 'Celular']
  const estados = ['Operativo', 'En reparación', 'Dañado', 'En almacén']

  return (
    <div className="reportes-page">
      <h1 className="pagina-titulo">Reportes</h1>

      <div className="reportes-filtros">
        <div className="filtro-grupo">
          <label>Categoría</label>
          <select name="categoria" value={filtros.categoria} onChange={handleFiltroChange}>
            <option value="">Todas</option>
            {tipos.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div className="filtro-grupo">
          <label>Estado</label>
          <select name="estado" value={filtros.estado} onChange={handleFiltroChange}>
            <option value="">Todos</option>
            {estados.map(e => <option key={e} value={e}>{e}</option>)}
          </select>
        </div>
        <div className="filtro-grupo">
          <label>Área</label>
          <input
            type="text"
            name="area"
            value={filtros.area}
            onChange={handleFiltroChange}
            placeholder="Filtrar por área..."
          />
        </div>
        <div className="filtro-grupo filtro-botones">
          <label>&nbsp;</label>
          <button className="btn btn-secondary" onClick={limpiarFiltros}>
            <FiSearch /> Limpiar Filtros
          </button>
        </div>
      </div>

      <div className="reportes-acciones">
        <button className="btn btn-primary" onClick={exportarPDF}>
          <FiFileText /> Exportar PDF
        </button>
        <button className="btn btn-primary" onClick={exportarExcel}>
          <FiDownload /> Exportar Excel
        </button>
        <button className="btn btn-primary" onClick={() => window.print()}>
          <FiPrinter /> Imprimir
        </button>
      </div>

      <div className="dashboard-grid">
        <div className="dashboard-card">
          <h3>Distribución de Equipos</h3>
          <div className="grafico-barras">
            {datos.distribucion.map((item, index) => {
              const max = Math.max(...datos.distribucion.map(d => d.cantidad), 1)
              const altura = (item.cantidad / max) * 200
              return (
                <div className="barra-item" key={index}>
                  <span className="barra-valor">{item.cantidad}</span>
                  <div className="barra" style={{ height: `${altura}px` }}></div>
                  <span className="barra-label">{item.tipo}</span>
                </div>
              )
            })}
          </div>
        </div>

        <div className="dashboard-card">
          <h3>Resumen</h3>
          <div className="resumen-contenedor">
            <div className="resumen-item">
              <span className="resumen-label">Total Equipos:</span>
              <span className="resumen-valor">{datos.equipos.length}</span>
            </div>
            <div className="resumen-item">
              <span className="resumen-label">Categorías:</span>
              <span className="resumen-valor">{datos.distribucion.length}</span>
            </div>
            <div className="resumen-lista">
              {datos.distribucion.map((item, index) => (
                <div className="resumen-subitem" key={index}>
                  <span>{item.tipo}</span>
                  <span className="resumen-cant">{item.cantidad}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="crud-card">
        <h3>Listado de Equipos</h3>
        <div className="tabla-contenedor">
          <table className="tabla">
            <thead>
              <tr>
                <th>Código</th>
                <th>Tipo</th>
                <th>Marca</th>
                <th>Modelo</th>
                <th>Serie</th>
                <th>Estado</th>
                <th>Área</th>
                <th>Responsable</th>
              </tr>
            </thead>
            <tbody>
              {cargando ? (
                <tr><td colSpan="8" className="cargando-tabla">Cargando...</td></tr>
              ) : datos.equipos.length === 0 ? (
                <tr><td colSpan="8" className="cargando-tabla">No se encontraron equipos</td></tr>
              ) : (
                datos.equipos.map((equipo) => (
                  <tr key={equipo.id}>
                    <td>{equipo.codigo}</td>
                    <td>{equipo.tipo}</td>
                    <td>{equipo.marca}</td>
                    <td>{equipo.modelo}</td>
                    <td>{equipo.serie}</td>
                    <td><span className={`estado-badge ${equipo.estado.toLowerCase().replace(/\s+/g, '_')}`}>{equipo.estado}</span></td>
                    <td>{equipo.area}</td>
                    <td>{equipo.responsable}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default Reportes
