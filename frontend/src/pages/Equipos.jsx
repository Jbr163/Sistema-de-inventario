import React, { useState, useEffect } from 'react'
import { equiposApi } from '../services/api'
import { FiPlus, FiEdit2, FiTrash2, FiRefreshCw, FiSearch, FiChevronLeft, FiChevronRight, FiUpload } from 'react-icons/fi'
import './CRUD.css'

const INITIAL_FORM = {
  id: '', tipo: '', marca: '', modelo: '', serie: '', estado: '', area: '',
  piso: '', usuario: '', office365: '', en_lista: '', antivirus: '', anydesk: '',
  hostname: '', ip: '', codigo_bien: '',
  acta: '', placa: '', procesador: '', memoria: '', disco_duro: '',
  teclado: '', mouse: '', monitor: '', so: '', observaciones: '',
  imagen: ''
}

function Equipos() {
  const [equipos, setEquipos] = useState([])
  const [formData, setFormData] = useState(INITIAL_FORM)
  const [editando, setEditando] = useState(false)
  const [cargando, setCargando] = useState(false)
  const [busqueda, setBusqueda] = useState('')
  const [mensaje, setMensaje] = useState({ tipo: '', texto: '' })
  const [pagina, setPagina] = useState(1)
  const [totalPaginas, setTotalPaginas] = useState(1)
  const [totalRegistros, setTotalRegistros] = useState(0)
  const [archivo, setArchivo] = useState(null)
  const [vistaPrevia, setVistaPrevia] = useState('')
  const [importando, setImportando] = useState(false)
  const [excelFile, setExcelFile] = useState(null)

  useEffect(() => {
    if (busqueda.length >= 2) {
      buscarEquipos(busqueda, pagina)
    } else {
      cargarEquipos()
    }
  }, [pagina])

  const cargarEquipos = async () => {
    setCargando(true)
    try {
      const response = await equiposApi.getAll(pagina)
      setEquipos(response.data.data)
      setTotalPaginas(response.data.totalPages)
      setTotalRegistros(response.data.total)
    } catch (error) {
      mostrarMensaje('error', 'Error al cargar equipos')
    } finally {
      setCargando(false)
    }
  }

  const buscarEquipos = async (termino, page = 1) => {
    setCargando(true)
    try {
      const response = await equiposApi.buscar(termino, page)
      setEquipos(response.data.data)
      setTotalPaginas(response.data.totalPages)
      setTotalRegistros(response.data.total)
    } catch (error) {
      console.error('Error al buscar:', error)
    } finally {
      setCargando(false)
    }
  }

  const handleBusquedaChange = (termino) => {
    setBusqueda(termino)
    setPagina(1)
    if (termino.length >= 2) {
      buscarEquipos(termino, 1)
    } else if (termino === '') {
      cargarEquipos()
    }
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    setArchivo(file)
    if (file) {
      setVistaPrevia(URL.createObjectURL(file))
    } else {
      setVistaPrevia('')
    }
  }

  const limpiarFormulario = () => {
    setFormData(INITIAL_FORM)
    setEditando(false)
    setArchivo(null)
    setVistaPrevia('')
  }

  const mostrarMensaje = (tipo, texto) => {
    setMensaje({ tipo, texto })
    setTimeout(() => setMensaje({ tipo: '', texto: '' }), 3000)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    const fd = new FormData()
    Object.keys(INITIAL_FORM).forEach(key => {
      if (key === 'id' || key === 'imagen') return
      if (formData[key]) fd.append(key, formData[key])
    })
    if (archivo) {
      fd.append('imagen', archivo)
    } else if (editando && formData.imagen) {
      fd.append('imagen', formData.imagen)
    }

    try {
      if (editando) {
        await equiposApi.update(formData.id, fd)
        mostrarMensaje('exito', 'Equipo actualizado correctamente')
      } else {
        await equiposApi.create(fd)
        mostrarMensaje('exito', 'Equipo creado correctamente')
      }
      limpiarFormulario()
      setArchivo(null)
      setVistaPrevia('')
      cargarEquipos()
    } catch (error) {
      const msg = error.response?.data?.mensaje || 'Error al guardar el equipo'
      mostrarMensaje('error', msg)
    }
  }

  const editarEquipo = (equipo) => {
    const data = {}
    Object.keys(INITIAL_FORM).forEach(key => {
      data[key] = equipo[key] !== null && equipo[key] !== undefined ? equipo[key] : ''
    })
    setFormData(data)
    setEditando(true)
    setArchivo(null)
    setVistaPrevia('')
  }

  const handleImport = async () => {
    if (!excelFile) {
      mostrarMensaje('error', 'Seleccione un archivo Excel')
      return
    }
    setImportando(true)
    try {
      const response = await equiposApi.importar(excelFile)
      mostrarMensaje('exito', response.data.mensaje)
      setExcelFile(null)
      cargarEquipos()
    } catch (error) {
      mostrarMensaje('error', error.response?.data?.mensaje || 'Error al importar')
    } finally {
      setImportando(false)
    }
  }

  const eliminarEquipo = async (id) => {
    if (!window.confirm('¿Está seguro de eliminar este equipo?')) return
    try {
      await equiposApi.delete(id)
      mostrarMensaje('exito', 'Equipo eliminado correctamente')
      cargarEquipos()
    } catch (error) {
      mostrarMensaje('error', 'Error al eliminar equipo')
    }
  }

  const tipos = ['PC COMPLETA', 'IMPRESORA', 'LAPTOP', 'CELULAR']
  const estados = ['NUEVO', 'PRESTADO']

  const camposVisibles = {
    'PC COMPLETA': ['marca', 'modelo', 'serie', 'estado', 'area', 'piso', 'usuario', 'office365', 'en_lista', 'antivirus', 'anydesk', 'hostname', 'ip', 'codigo_bien', 'acta', 'placa', 'procesador', 'memoria', 'disco_duro', 'teclado', 'mouse', 'monitor', 'so'],
    'IMPRESORA': ['marca', 'modelo', 'serie', 'estado', 'area', 'ip', 'observaciones'],
    'LAPTOP': ['marca', 'modelo', 'serie', 'estado', 'area', 'piso', 'usuario', 'office365', 'en_lista', 'antivirus', 'anydesk', 'hostname', 'ip', 'codigo_bien', 'acta', 'placa', 'procesador', 'memoria', 'disco_duro', 'teclado', 'mouse', 'monitor', 'so'],
    'CELULAR': ['marca', 'modelo', 'serie', 'estado', 'area', 'usuario']
  }

  const mostrarCampo = (name) => {
    const visibles = camposVisibles[formData.tipo]
    return !visibles || visibles.includes(name)
  }

  const renderField = (label, name, placeholder, type = 'text') => (
    <div className="form-group" key={name}>
      <label>{label}</label>
      {type === 'select' ? (
        <select name={name} value={formData[name]} onChange={handleChange}>
          <option value="">Seleccione...</option>
          {placeholder.split(',').map(o => <option key={o.trim()} value={o.trim()}>{o.trim()}</option>)}
        </select>
      ) : (
        <input type={type} name={name} value={formData[name]} onChange={handleChange} placeholder={placeholder} />
      )}
    </div>
  )

  return (
    <div className="crud-page">
      <h1 className="pagina-titulo">Equipos</h1>

      {mensaje.texto && <div className={`mensaje ${mensaje.tipo}`}>{mensaje.texto}</div>}

      <div className="crud-card">
        <h3>{editando ? 'Editar Equipo' : 'Registrar Equipo'}</h3>
        <form onSubmit={handleSubmit} className="crud-form">
          <div className="form-grid">
            {renderField('Tipo', 'tipo', 'PC COMPLETA,IMPRESORA,LAPTOP,CELULAR', 'select')}
            {mostrarCampo('marca') && renderField('Marca', 'marca', 'Ej: HP')}
            {mostrarCampo('modelo') && renderField('Modelo', 'modelo', 'Ej: ProDesk 400')}
            {mostrarCampo('serie') && renderField('Serie', 'serie', 'Ej: ABC123')}
            {mostrarCampo('estado') && renderField('Estado', 'estado', 'NUEVO,PRESTADO', 'select')}
            {mostrarCampo('area') && renderField('Área', 'area', 'Ej: Sistemas')}
            {mostrarCampo('piso') && renderField('Piso', 'piso', 'Ej: Piso 1')}
            {mostrarCampo('usuario') && renderField('Usuario', 'usuario', 'Nombre de usuario')}
            {mostrarCampo('office365') && renderField('Office 365 / Buzón', 'office365', 'Correo electrónico')}
            {mostrarCampo('en_lista') && renderField('En Lista', 'en_lista', 'Sí,No', 'select')}
            {mostrarCampo('antivirus') && renderField('Antivirus', 'antivirus', 'Ej: Defender, Sentinel')}
            {mostrarCampo('anydesk') && renderField('AnyDesk', 'anydesk', 'ID de AnyDesk')}
            {mostrarCampo('hostname') && renderField('Hostname', 'hostname', 'Nombre del equipo en red')}
            {mostrarCampo('ip') && renderField('IP', 'ip', '192.168.x.x')}
            {mostrarCampo('codigo_bien') && renderField('Código Bien', 'codigo_bien', 'Código de bien patrimonial')}
            {mostrarCampo('acta') && renderField('Acta', 'acta', 'N° de acta')}
            {mostrarCampo('placa') && renderField('Placa', 'placa', 'Placa/base')}
            {mostrarCampo('procesador') && renderField('Procesador', 'procesador', 'Ej: Intel i5')}
            {mostrarCampo('memoria') && renderField('Memoria', 'memoria', 'Ej: 8GB')}
            {mostrarCampo('disco_duro') && renderField('Disco Duro', 'disco_duro', 'Ej: 256GB SSD')}
            {mostrarCampo('teclado') && renderField('Teclado', 'teclado', 'Marca/modelo')}
            {mostrarCampo('mouse') && renderField('Mouse', 'mouse', 'Marca/modelo')}
            {mostrarCampo('monitor') && renderField('Monitor', 'monitor', 'Marca/modelo')}
            {mostrarCampo('so') && renderField('Sistema Operativo', 'so', 'Ej: Windows 10 Pro')}
            <div className="form-group">
              <label>Foto del equipo</label>
              <input type="file" name="imagen" accept="image/*" capture="environment" onChange={handleFileChange} />
              {vistaPrevia && <img src={vistaPrevia} alt="Vista previa" className="vista-previa" />}
              {editando && formData.imagen && !vistaPrevia && (
                <img src={`/uploads/${formData.imagen}`} alt="Foto actual" className="vista-previa" />
              )}
            </div>
          </div>
          {mostrarCampo('observaciones') && (
            <div className="form-grid">
              <div className="form-group full-width">
                <label>Observaciones</label>
                <textarea name="observaciones" value={formData.observaciones} onChange={handleChange} placeholder="Observaciones adicionales..." rows="2"></textarea>
              </div>
            </div>
          )}
          <div className="form-botones">
            <button type="submit" className="btn btn-primary">
              {editando ? <><FiRefreshCw /> Actualizar</> : <><FiPlus /> Guardar</>}
            </button>
            {editando && (
              <button type="button" className="btn btn-secondary" onClick={limpiarFormulario}>Cancelar</button>
            )}
            <button type="button" className="btn btn-secondary" onClick={limpiarFormulario}><FiRefreshCw /> Limpiar</button>
          </div>
        </form>
      </div>

        <div className="crud-card">
          <div className="tabla-header">
            <h3>Lista de Equipos</h3>
            <div className="tabla-acciones">
              <div className="buscador-tabla">
                <FiSearch />
                <input type="text" placeholder="Buscar equipos..." value={busqueda} onChange={(e) => handleBusquedaChange(e.target.value)} />
              </div>
              <div className="import-group">
                <input type="file" accept=".xlsx,.xls" id="excel-input" style={{ display: 'none' }} onChange={(e) => setExcelFile(e.target.files[0])} />
                <button className="btn btn-import" onClick={() => document.getElementById('excel-input').click()}>
                  <FiUpload /> {excelFile ? excelFile.name : 'Importar Excel'}
                </button>
                {excelFile && (
                  <button className="btn btn-primary btn-sm" onClick={handleImport} disabled={importando}>
                    {importando ? 'Importando...' : 'Subir'}
                  </button>
                )}
              </div>
            </div>
          </div>
        <div className="tabla-contenedor">
          <table className="tabla">
            <thead>
              <tr>
                <th>ID</th>
                <th>Tipo</th>
                <th>Marca</th>
                <th>Modelo</th>
                <th>Serie</th>
                <th>Estado</th>
                <th>Área</th>
                <th>Piso</th>
                <th>Usuario</th>
                <th>Office 365</th>
                <th>Hostname</th>
                <th>IP</th>
                <th>Procesador</th>
                <th>Memoria</th>
                <th>Disco Duro</th>
                <th>SO</th>
                <th>Placa</th>
                <th>Monitor</th>
                <th>Teclado</th>
                <th>Mouse</th>
                <th>Antivirus</th>
                <th>AnyDesk</th>
                <th>Código Bien</th>
                <th>Acta</th>
                <th>En Lista</th>
                <th>Foto</th>
                <th>Observaciones</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {cargando ? (
                <tr><td colSpan="28" className="cargando-tabla">Cargando...</td></tr>
              ) : equipos.length === 0 ? (
                <tr><td colSpan="28" className="cargando-tabla">No hay equipos registrados</td></tr>
              ) : (
                equipos.map((equipo) => (
                  <tr key={equipo.id}>
                    <td>{equipo.codigo || '-'}</td>
                    <td>{equipo.tipo || '-'}</td>
                    <td>{equipo.marca || '-'}</td>
                    <td>{equipo.modelo || '-'}</td>
                    <td>{equipo.serie || '-'}</td>
                    <td><span className={`estado-badge ${(equipo.estado || '').toLowerCase().replace(/\s+/g, '_')}`}>{equipo.estado || '-'}</span></td>
                    <td>{equipo.area || '-'}</td>
                    <td>{equipo.piso || '-'}</td>
                    <td>{equipo.usuario || '-'}</td>
                    <td>{equipo.office365 || '-'}</td>
                    <td>{equipo.hostname || '-'}</td>
                    <td>{equipo.ip || '-'}</td>
                    <td>{equipo.procesador || '-'}</td>
                    <td>{equipo.memoria || '-'}</td>
                    <td>{equipo.disco_duro || '-'}</td>
                    <td>{equipo.so || '-'}</td>
                    <td>{equipo.placa || '-'}</td>
                    <td>{equipo.monitor || '-'}</td>
                    <td>{equipo.teclado || '-'}</td>
                    <td>{equipo.mouse || '-'}</td>
                    <td>{equipo.antivirus || '-'}</td>
                    <td>{equipo.anydesk || '-'}</td>
                    <td>{equipo.codigo_bien || '-'}</td>
                    <td>{equipo.acta || '-'}</td>
                    <td>{equipo.en_lista || '-'}</td>
                    <td>{equipo.imagen ? <img src={`/uploads/${equipo.imagen}`} alt="foto" className="foto-tabla" /> : '-'}</td>
                    <td>{equipo.observaciones || '-'}</td>
                    <td>
                      <div className="acciones">
                        <button className="btn-accion editar" onClick={() => editarEquipo(equipo)} title="Editar"><FiEdit2 /></button>
                        <button className="btn-accion eliminar" onClick={() => eliminarEquipo(equipo.id)} title="Eliminar"><FiTrash2 /></button>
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
            <span className="paginacion-info">{totalRegistros} registros - Página {pagina} de {totalPaginas}</span>
            <div className="paginacion-botones">
              <button className="btn-pagina" disabled={pagina <= 1} onClick={() => setPagina(pagina - 1)}><FiChevronLeft /></button>
              {Array.from({ length: totalPaginas }, (_, i) => i + 1).map((num) => (
                <button key={num} className={`btn-pagina ${pagina === num ? 'activo' : ''}`} onClick={() => setPagina(num)}>{num}</button>
              ))}
              <button className="btn-pagina" disabled={pagina >= totalPaginas} onClick={() => setPagina(pagina + 1)}><FiChevronRight /></button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Equipos
