import React, { useState, useEffect } from 'react'
import { componentesApi } from '../services/api'
import { FiPlus, FiEdit2, FiTrash2, FiRefreshCw, FiChevronLeft, FiChevronRight } from 'react-icons/fi'
import './CRUD.css'

function Componentes() {
  const [componentes, setComponentes] = useState([])
  const [formData, setFormData] = useState({
    id: '',
    codigo: '',
    tipo: '',
    marca: '',
    modelo: '',
    estado: ''
  })
  const [editando, setEditando] = useState(false)
  const [cargando, setCargando] = useState(false)
  const [mensaje, setMensaje] = useState({ tipo: '', texto: '' })
  const [pagina, setPagina] = useState(1)
  const [totalPaginas, setTotalPaginas] = useState(1)
  const [totalRegistros, setTotalRegistros] = useState(0)

  useEffect(() => {
    cargarComponentes()
  }, [pagina])

  const cargarComponentes = async () => {
    setCargando(true)
    try {
      const response = await componentesApi.getAll(pagina)
      setComponentes(response.data.data)
      setTotalPaginas(response.data.totalPages)
      setTotalRegistros(response.data.total)
    } catch (error) {
      mostrarMensaje('error', 'Error al cargar componentes')
    } finally {
      setCargando(false)
    }
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const limpiarFormulario = () => {
    setFormData({ id: '', codigo: '', tipo: '', marca: '', modelo: '', estado: '' })
    setEditando(false)
  }

  const mostrarMensaje = (tipo, texto) => {
    setMensaje({ tipo, texto })
    setTimeout(() => setMensaje({ tipo: '', texto: '' }), 3000)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.codigo || !formData.tipo || !formData.marca || !formData.modelo || !formData.estado) {
      mostrarMensaje('error', 'Todos los campos son obligatorios')
      return
    }

    try {
      if (editando) {
        await componentesApi.update(formData.id, formData)
        mostrarMensaje('exito', 'Componente actualizado correctamente')
      } else {
        await componentesApi.create(formData)
        mostrarMensaje('exito', 'Componente creado correctamente')
      }
      limpiarFormulario()
      cargarComponentes()
    } catch (error) {
      const msg = error.response?.data?.mensaje || 'Error al guardar el componente'
      mostrarMensaje('error', msg)
    }
  }

  const editarComponente = (componente) => {
    setFormData({
      id: componente.id,
      codigo: componente.codigo,
      tipo: componente.tipo,
      marca: componente.marca,
      modelo: componente.modelo,
      estado: componente.estado
    })
    setEditando(true)
  }

  const eliminarComponente = async (id) => {
    if (!window.confirm('¿Está seguro de eliminar este componente?')) return
    try {
      await componentesApi.delete(id)
      mostrarMensaje('exito', 'Componente eliminado correctamente')
      cargarComponentes()
    } catch (error) {
      mostrarMensaje('error', 'Error al eliminar componente')
    }
  }

  const tipos = ['Memoria RAM', 'Disco Duro', 'SSD', 'Fuente de Poder', 'Tarjeta Madre', 'Ventilador', 'Cable', 'Otro']
  const estados = ['Operativo', 'En reparación', 'Dañado', 'En almacén', 'En uso', 'Prestado']

  return (
    <div className="crud-page">
      <h1 className="pagina-titulo">Componentes</h1>

      {mensaje.texto && (
        <div className={`mensaje ${mensaje.tipo}`}>{mensaje.texto}</div>
      )}

      <div className="crud-card">
        <h3>{editando ? 'Editar Componente' : 'Registrar Componente'}</h3>
        <form onSubmit={handleSubmit} className="crud-form">
          <div className="form-grid">
            <div className="form-group">
              <label>Código *</label>
              <input type="text" name="codigo" value={formData.codigo} onChange={handleChange} placeholder="Ej: RAM-001" />
            </div>
            <div className="form-group">
              <label>Tipo *</label>
              <select name="tipo" value={formData.tipo} onChange={handleChange}>
                <option value="">Seleccione...</option>
                {tipos.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Marca *</label>
              <input type="text" name="marca" value={formData.marca} onChange={handleChange} placeholder="Ej: Kingston" />
            </div>
            <div className="form-group">
              <label>Modelo *</label>
              <input type="text" name="modelo" value={formData.modelo} onChange={handleChange} placeholder="Ej: DDR4 8GB" />
            </div>
            <div className="form-group">
              <label>Estado *</label>
              <select name="estado" value={formData.estado} onChange={handleChange}>
                <option value="">Seleccione...</option>
                {estados.map(e => <option key={e} value={e}>{e}</option>)}
              </select>
            </div>
          </div>
          <div className="form-botones">
            <button type="submit" className="btn btn-primary">
              {editando ? <><FiRefreshCw /> Actualizar</> : <><FiPlus /> Guardar</>}
            </button>
            {editando && (
              <button type="button" className="btn btn-secondary" onClick={limpiarFormulario}>
                Cancelar
              </button>
            )}
            <button type="button" className="btn btn-secondary" onClick={limpiarFormulario}>
              <FiRefreshCw /> Limpiar
            </button>
          </div>
        </form>
      </div>

      <div className="crud-card">
        <h3>Lista de Componentes</h3>
        <div className="tabla-contenedor">
          <table className="tabla">
            <thead>
              <tr>
                <th>Código</th>
                <th>Tipo</th>
                <th>Marca</th>
                <th>Modelo</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {cargando ? (
                <tr><td colSpan="6" className="cargando-tabla">Cargando...</td></tr>
              ) : componentes.length === 0 ? (
                <tr><td colSpan="6" className="cargando-tabla">No hay componentes registrados</td></tr>
              ) : (
                componentes.map((componente) => (
                  <tr key={componente.id}>
                    <td>{componente.codigo}</td>
                    <td>{componente.tipo}</td>
                    <td>{componente.marca}</td>
                    <td>{componente.modelo}</td>
                    <td><span className={`estado-badge ${componente.estado.toLowerCase().replace(/\s+/g, '_')}`}>{componente.estado}</span></td>
                    <td>
                      <div className="acciones">
                        <button className="btn-accion editar" onClick={() => editarComponente(componente)} title="Editar">
                          <FiEdit2 />
                        </button>
                        <button className="btn-accion eliminar" onClick={() => eliminarComponente(componente.id)} title="Eliminar">
                          <FiTrash2 />
                        </button>
                      </div>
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
              <button
                className="btn-pagina"
                disabled={pagina <= 1}
                onClick={() => setPagina(pagina - 1)}
              >
                <FiChevronLeft />
              </button>
              {Array.from({ length: totalPaginas }, (_, i) => i + 1).map((num) => (
                <button
                  key={num}
                  className={`btn-pagina ${pagina === num ? 'activo' : ''}`}
                  onClick={() => setPagina(num)}
                >
                  {num}
                </button>
              ))}
              <button
                className="btn-pagina"
                disabled={pagina >= totalPaginas}
                onClick={() => setPagina(pagina + 1)}
              >
                <FiChevronRight />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Componentes
