import React, { useState, useEffect } from 'react'
import { movimientosApi, equiposApi, componentesApi } from '../services/api'
import { FiPlus, FiTrash2, FiChevronLeft, FiChevronRight } from 'react-icons/fi'
import './CRUD.css'
import './Movimientos.css'

function Movimientos() {
  const [movimientos, setMovimientos] = useState([])
  const [equipos, setEquipos] = useState([])
  const [componentes, setComponentes] = useState([])
  const [tipoSeleccion, setTipoSeleccion] = useState('equipo')
  const [formData, setFormData] = useState({
    tipo: '',
    equipo_id: '',
    componente_id: '',
    responsable_origen: '',
    responsable_destino: '',
    observaciones: ''
  })
  const [cargando, setCargando] = useState(false)
  const [mensaje, setMensaje] = useState({ tipo: '', texto: '' })
  const [pagina, setPagina] = useState(1)
  const [totalPaginas, setTotalPaginas] = useState(1)
  const [totalRegistros, setTotalRegistros] = useState(0)

  useEffect(() => {
    cargarMovimientos()
    cargarEquipos()
    cargarComponentes()
  }, [pagina])

  const cargarMovimientos = async () => {
    setCargando(true)
    try {
      const response = await movimientosApi.getAll(pagina)
      setMovimientos(response.data.data)
      setTotalPaginas(response.data.totalPages)
      setTotalRegistros(response.data.total)
    } catch (error) {
      mostrarMensaje('error', 'Error al cargar movimientos')
    } finally {
      setCargando(false)
    }
  }

  const cargarEquipos = async () => {
    try {
      const response = await equiposApi.getAll(1, 1000)
      setEquipos(response.data.data)
    } catch (error) {
      console.error('Error al cargar equipos:', error)
    }
  }

  const cargarComponentes = async () => {
    try {
      const response = await componentesApi.getAll(1, 1000)
      setComponentes(response.data.data)
    } catch (error) {
      console.error('Error al cargar componentes:', error)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target

    if (name === 'equipo_id' || name === 'componente_id') {
      setFormData({ ...formData, [name]: value })
      if (name === 'equipo_id' && value) {
        const equipo = equipos.find(eq => eq.id === parseInt(value))
        if (equipo) {
          setFormData(prev => ({ ...prev, equipo_id: value, responsable_origen: equipo.responsable }))
        }
      }
    } else {
      setFormData({ ...formData, [name]: value })
    }
  }

  const mostrarMensaje = (tipo, texto) => {
    setMensaje({ tipo, texto })
    setTimeout(() => setMensaje({ tipo: '', texto: '' }), 3000)
  }

  const limpiarFormulario = () => {
    setFormData({
      tipo: '',
      equipo_id: '',
      componente_id: '',
      responsable_origen: '',
      responsable_destino: '',
      observaciones: ''
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.tipo || !formData.responsable_destino) {
      mostrarMensaje('error', 'Tipo de movimiento y responsable destino son obligatorios')
      return
    }
    if (!formData.equipo_id && !formData.componente_id) {
      mostrarMensaje('error', 'Debe seleccionar un equipo o componente')
      return
    }

    try {
      const payload = {
        tipo: formData.tipo,
        responsable_destino: formData.responsable_destino,
        responsable_origen: formData.responsable_origen,
        observaciones: formData.observaciones
      }
      if (tipoSeleccion === 'equipo') {
        payload.equipo_id = parseInt(formData.equipo_id)
      } else {
        payload.componente_id = parseInt(formData.componente_id)
      }

      await movimientosApi.create(payload)
      mostrarMensaje('exito', 'Movimiento registrado correctamente')
      limpiarFormulario()
      cargarMovimientos()
      cargarEquipos()
    } catch (error) {
      const msg = error.response?.data?.mensaje || 'Error al registrar movimiento'
      mostrarMensaje('error', msg)
    }
  }

  const eliminarMovimiento = async (id) => {
    if (!window.confirm('¿Está seguro de eliminar este movimiento?')) return
    try {
      await movimientosApi.delete(id)
      mostrarMensaje('exito', 'Movimiento eliminado')
      cargarMovimientos()
    } catch (error) {
      mostrarMensaje('error', 'Error al eliminar movimiento')
    }
  }

  const tiposMovimiento = ['Entrada', 'Salida', 'Préstamo', 'Devolución']

  const getBadgeClass = (tipo) => {
    return tipo.toLowerCase().replace('ó', 'o').replace('é', 'e')
  }

  return (
    <div className="crud-page">
      <h1 className="pagina-titulo">Movimientos</h1>

      {mensaje.texto && (
        <div className={`mensaje ${mensaje.tipo}`}>{mensaje.texto}</div>
      )}

      <div className="crud-card">
        <h3>Registrar Movimiento</h3>
        <form onSubmit={handleSubmit} className="crud-form">
          <div className="form-grid">
            <div className="form-group">
              <label>Tipo de movimiento *</label>
              <select name="tipo" value={formData.tipo} onChange={handleChange}>
                <option value="">Seleccione...</option>
                {tiposMovimiento.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>¿Qué es? *</label>
              <div className="radio-group">
                <label className="radio-label">
                  <input type="radio" checked={tipoSeleccion === 'equipo'} onChange={() => setTipoSeleccion('equipo')} />
                  Equipo
                </label>
                <label className="radio-label">
                  <input type="radio" checked={tipoSeleccion === 'componente'} onChange={() => setTipoSeleccion('componente')} />
                  Componente
                </label>
              </div>
            </div>
            <div className="form-group">
              <label>{tipoSeleccion === 'equipo' ? 'Equipo *' : 'Componente *'}</label>
              <select name={tipoSeleccion === 'equipo' ? 'equipo_id' : 'componente_id'} value={formData.equipo_id || formData.componente_id} onChange={handleChange}>
                <option value="">Seleccione...</option>
                {(tipoSeleccion === 'equipo' ? equipos : componentes).map(item => (
                  <option key={item.id} value={item.id}>
                    {item.codigo} - {item.marca} {item.modelo}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Responsable origen</label>
              <input type="text" name="responsable_origen" value={formData.responsable_origen} onChange={handleChange} placeholder="Quién entrega" />
            </div>
            <div className="form-group">
              <label>Responsable destino *</label>
              <input type="text" name="responsable_destino" value={formData.responsable_destino} onChange={handleChange} placeholder="Quién recibe" />
            </div>
            <div className="form-group full-width">
              <label>Observaciones</label>
              <textarea name="observaciones" value={formData.observaciones} onChange={handleChange} placeholder="Observaciones..." rows="3"></textarea>
            </div>
          </div>
          <div className="form-botones">
            <button type="submit" className="btn btn-primary"><FiPlus /> Registrar</button>
            <button type="button" className="btn btn-secondary" onClick={limpiarFormulario}>Limpiar</button>
          </div>
        </form>
      </div>

      <div className="crud-card">
        <h3>Historial de Movimientos</h3>
        <div className="tabla-contenedor">
          <table className="tabla">
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Tipo</th>
                <th>Item</th>
                <th>Origen</th>
                <th>Destino</th>
                <th>Observaciones</th>
                <th>Acción</th>
              </tr>
            </thead>
            <tbody>
              {cargando ? (
                <tr><td colSpan="7" className="cargando-tabla">Cargando...</td></tr>
              ) : movimientos.length === 0 ? (
                <tr><td colSpan="7" className="cargando-tabla">No hay movimientos registrados</td></tr>
              ) : (
                movimientos.map((mov) => (
                  <tr key={mov.id}>
                    <td>{new Date(mov.created_at).toLocaleDateString()}</td>
                    <td><span className={`mov-badge ${getBadgeClass(mov.tipo)}`}>{mov.tipo}</span></td>
                    <td>{mov.equipo_codigo || mov.componente_codigo} - {mov.equipo_tipo || mov.componente_tipo}</td>
                    <td>{mov.responsable_origen || '-'}</td>
                    <td>{mov.responsable_destino}</td>
                    <td>{mov.observaciones || '-'}</td>
                    <td>
                      <button className="btn-accion eliminar" onClick={() => eliminarMovimiento(mov.id)} title="Eliminar">
                        <FiTrash2 />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {totalPaginas > 1 && (
          <div className="paginacion">
            <span className="paginacion-info">
              {totalRegistros} registros - Página {pagina} de {totalPaginas}
            </span>
            <div className="paginacion-botones">
              <button className="btn-pagina" disabled={pagina <= 1} onClick={() => setPagina(pagina - 1)}>
                <FiChevronLeft />
              </button>
              {Array.from({ length: totalPaginas }, (_, i) => i + 1).map((num) => (
                <button key={num} className={`btn-pagina ${pagina === num ? 'activo' : ''}`} onClick={() => setPagina(num)}>
                  {num}
                </button>
              ))}
              <button className="btn-pagina" disabled={pagina >= totalPaginas} onClick={() => setPagina(pagina + 1)}>
                <FiChevronRight />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Movimientos
