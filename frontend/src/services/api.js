import axios from 'axios'

const api = axios.create({
  baseURL: '/api'
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('usuario')
      window.location.href = '/'
    }
    return Promise.reject(error)
  }
)

export const authApi = {
  login: (usuario, contrasena) => api.post('/auth/login', { usuario, contrasena })
}

export const equiposApi = {
  getAll: (page = 1, limit = 10) => api.get(`/equipos?page=${page}&limit=${limit}`),
  getById: (id) => api.get(`/equipos/${id}`),
  create: (data) => {
    return api.post('/equipos', data)
  },
  update: (id, data) => {
    return api.put(`/equipos/${id}`, data)
  },
  delete: (id) => api.delete(`/equipos/${id}`),
  buscar: (termino, page = 1, limit = 10) => api.get(`/equipos/buscar?termino=${termino}&page=${page}&limit=${limit}`),
  importar: (file) => {
    const fd = new FormData()
    fd.append('excel', file)
    return api.post('/equipos/importar', fd)
  }
}

export const componentesApi = {
  getAll: (page = 1, limit = 10) => api.get(`/componentes?page=${page}&limit=${limit}`),
  create: (data) => api.post('/componentes', data),
  update: (id, data) => api.put(`/componentes/${id}`, data),
  delete: (id) => api.delete(`/componentes/${id}`)
}

export const dashboardApi = {
  getEstadisticas: () => api.get('/dashboard')
}

export const reportesApi = {
  getReportes: (filtros) => api.get('/reportes', { params: filtros })
}

export const movimientosApi = {
  getAll: (page = 1, limit = 10) => api.get(`/movimientos?page=${page}&limit=${limit}`),
  create: (data) => api.post('/movimientos', data),
  delete: (id) => api.delete(`/movimientos/${id}`)
}

export default api
