import axios from 'axios';

// Configuración base de Axios
const API_URL = (typeof window !== 'undefined' && (localStorage.getItem('api_base_url'))) 
  || (import.meta?.env?.VITE_API_URL) 
  || 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para agregar el token a todas las peticiones
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para manejar errores de autenticación
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      // Evitar cierre inmediato de sesión y recarga de la app.
      // Marcamos el error para que las pantallas lo manejen, sin redirigir.
      error.isAuthError = true;
      try {
        const detail = {
          status: error.response?.status,
          message: error.response?.data?.message || 'Sesión expirada o no autorizada',
        };
        localStorage.setItem('authErrorMessage', JSON.stringify(detail));
        window.dispatchEvent(new CustomEvent('auth-error', { detail }));
      } catch (e) { void e; }
      return Promise.reject(error);
    }
    return Promise.reject(error);
  }
);


// ============================================
// SERVICIOS DE CATEGORÍAS
// ============================================

export const categoriesService = {
  // Obtener todas las categorías (con filtros opcionales)
  getAll: async (params = {}) => {
    const response = await api.get('/categorias', { params });
    return response.data;
  },

  // Obtener una categoría por ID
  getById: async (id) => {
    const response = await api.get(`/categorias/${id}`);
    return response.data;
  },

  // Crear una nueva categoría
  create: async (categoryData) => {
    const response = await api.post('/categorias', categoryData);
    return response.data;
  },

  // Activar/Desactivar categoría
  toggle: async (id) => {
    const response = await api.patch(`/categorias/${id}/toggle`);
    return response.data;
  },

  // Actualizar una categoría
  update: async (id, categoryData) => {
    const response = await api.put(`/categorias/${id}`, categoryData);
    return response.data;
  },

  // Eliminar una categoría (soft delete por defecto, hard delete si permanent=true)
  delete: async (id, permanent = false) => {
    const params = permanent ? { permanent: 'true' } : {};
    const response = await api.delete(`/categorias/${id}`, { params });
    return response.data;
  },
};

// ============================================
// SERVICIOS DE PRODUCTOS
// ============================================

export const productsService = {
  getAll: async (params = {}) => {
    const response = await api.get('/productos', { params });
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/productos/${id}`);
    return response.data;
  },

  search: async (query, limit = 10) => {
    const response = await api.get('/productos/search', {
      params: { q: query, limit }
    });
    return response.data;
  },

  create: async (productData) => {
    const response = await api.post('/productos', productData);
    return response.data;
  },

  update: async (id, productData) => {
    const response = await api.put(`/productos/${id}`, productData);
    return response.data;
  },

  delete: async (id, permanent = false) => {
    const params = permanent ? { permanent: 'true' } : {};
    const response = await api.delete(`/productos/${id}`, { params });
    return response.data;
  },

  toggle: async (id) => {
    const response = await api.patch(`/productos/${id}/toggle`);
    return response.data;
  },

  updateStock: async (id, cantidad) => {
    const response = await api.patch(`/productos/${id}/stock`, { cantidad });
    return response.data;
  },
};

// ============================================
// SERVICIOS DE USUARIOS (para futuro uso)
// ============================================

export const usersService = {
  getAll: async () => {
    const response = await api.get('/usuarios');
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/usuarios/${id}`);
    return response.data;
  },

  create: async (userData) => {
    const response = await api.post('/usuarios', userData);
    return response.data;
  },

  update: async (id, userData) => {
    const response = await api.put(`/usuarios/${id}`, userData);
    return response.data;
  },

  delete: async (id, permanent = false) => {
    const params = permanent ? { permanent: 'true' } : {};
    const response = await api.delete(`/usuarios/${id}`, { params });
    return response.data;
  },

  toggle: async (id) => {
    const response = await api.patch(`/usuarios/${id}/toggle`);
    return response.data;
  },
};

// ============================================
// SERVICIOS DE VENTAS (métricas)
// ============================================

export const salesService = {
  // Resumen del mes: total de ingresos y número de ventas
  getMonthlySummary: async (month, year) => {
    try {
      const params = { month, year };
      const response = await api.get('/ventas/summary', { params });
      return response.data;
    } catch (e) {
      // Si el endpoint no existe aún, devolvemos un objeto controlado
      return { success: false, message: e?.response?.data?.message || 'Sin datos de ventas' };
    }
  },
};

// ============================================
// SERVICIOS DE ASESORÍAS
// ============================================

export const advisoriesService = {
  getAll: async (params = {}) => {
    try {
      const response = await api.get('/asesorias', { params });
      return response.data;
    } catch {
      const list = JSON.parse(localStorage.getItem('local_advisories') || '[]');
      return list;
    }
  },
  getById: async (id) => {
    try {
      const response = await api.get(`/asesorias/${id}`);
      return response.data;
    } catch {
      const list = JSON.parse(localStorage.getItem('local_advisories') || '[]');
      return list.find((a) => String(a.id) === String(id)) || null;
    }
  },
  create: async (data) => {
    try {
      const response = await api.post('/asesorias', data);
      return response.data;
    } catch {
      const list = JSON.parse(localStorage.getItem('local_advisories') || '[]');
      const id = Date.now();
      const nuevo = {
        id,
        titulo: data.titulo || '',
        descripcion: data.descripcion || '',
        fecha: data.fecha || new Date().toISOString().slice(0, 10),
        estado: data.estado || 'pendiente',
        cliente_id: data.cliente_id || data.client_id || '',
        usuario_id: data.usuario_id || data.user_id || '',
        servicio_id: data.servicio_id || data.service_id || '',
        created_at: new Date().toISOString(),
      };
      localStorage.setItem('local_advisories', JSON.stringify([nuevo, ...list]));
      return nuevo;
    }
  },
  update: async (id, data) => {
    try {
      const response = await api.put(`/asesorias/${id}`, data);
      return response.data;
    } catch {
      const list = JSON.parse(localStorage.getItem('local_advisories') || '[]');
      const next = list.map((a) => (String(a.id) === String(id) ? { ...a, ...data } : a));
      localStorage.setItem('local_advisories', JSON.stringify(next));
      return next.find((a) => String(a.id) === String(id));
    }
  },
  delete: async (id, permanent = false) => {
    try {
      const params = permanent ? { permanent: 'true' } : {};
      const response = await api.delete(`/asesorias/${id}`, { params });
      return response.data;
    } catch {
      let list = JSON.parse(localStorage.getItem('local_advisories') || '[]');
      if (permanent) {
        list = list.filter((a) => String(a.id) !== String(id));
      } else {
        list = list.map((a) => (String(a.id) === String(id) ? { ...a, estado: 'finalizada' } : a));
      }
      localStorage.setItem('local_advisories', JSON.stringify(list));
      return { success: true };
    }
  },
  toggle: async (id) => {
    try {
      const response = await api.patch(`/asesorias/${id}/toggle`);
      return response.data;
    } catch {
      const list = JSON.parse(localStorage.getItem('local_advisories') || '[]');
      const next = list.map((a) => (
        String(a.id) === String(id)
          ? { ...a, estado: a.estado === 'finalizada' ? 'pendiente' : 'finalizada' }
          : a
      ));
      localStorage.setItem('local_advisories', JSON.stringify(next));
      return next.find((a) => String(a.id) === String(id));
    }
  },
};

// ============================================
// SERVICIOS DE SERVICIOS (catálogo de servicios)
// ============================================

export const servicesService = {
  getAll: async (params = {}) => {
    try {
      const response = await api.get('/servicios', { params });
      return response.data;
    } catch {
      const list = JSON.parse(localStorage.getItem('local_services') || '[]');
      return list;
    }
  },
  getById: async (id) => {
    try {
      const response = await api.get(`/servicios/${id}`);
      return response.data;
    } catch {
      const list = JSON.parse(localStorage.getItem('local_services') || '[]');
      return list.find((s) => String(s.id) === String(id)) || null;
    }
  },
  create: async (data) => {
    try {
      const response = await api.post('/servicios', data);
      return response.data;
    } catch {
      const list = JSON.parse(localStorage.getItem('local_services') || '[]');
      const id = Date.now();
      const nuevo = { id, estado: 'activo', ...data };
      localStorage.setItem('local_services', JSON.stringify([nuevo, ...list]));
      return nuevo;
    }
  },
  update: async (id, data) => {
    try {
      const response = await api.put(`/servicios/${id}`, data);
      return response.data;
    } catch {
      const list = JSON.parse(localStorage.getItem('local_services') || '[]');
      const next = list.map((s) => (String(s.id) === String(id) ? { ...s, ...data } : s));
      localStorage.setItem('local_services', JSON.stringify(next));
      return next.find((s) => String(s.id) === String(id));
    }
  },
  delete: async (id, permanent = false) => {
    try {
      const params = permanent ? { permanent: 'true' } : {};
      const response = await api.delete(`/servicios/${id}`, { params });
      return response.data;
    } catch {
      let list = JSON.parse(localStorage.getItem('local_services') || '[]');
      if (permanent) {
        list = list.filter((s) => String(s.id) !== String(id));
      } else {
        list = list.map((s) => (String(s.id) === String(id) ? { ...s, estado: 'inactivo' } : s));
      }
      localStorage.setItem('local_services', JSON.stringify(list));
      return { success: true };
    }
  },
  toggle: async (id) => {
    try {
      const response = await api.patch(`/servicios/${id}/toggle`);
      return response.data;
    } catch {
      const list = JSON.parse(localStorage.getItem('local_services') || '[]');
      const next = list.map((s) => (String(s.id) === String(id) ? { ...s, estado: s.estado === 'inactivo' ? 'activo' : 'inactivo' } : s));
      localStorage.setItem('local_services', JSON.stringify(next));
      return next.find((s) => String(s.id) === String(id));
    }
  },
};

// ============================================
// SERVICIOS DE CLIENTES
// ============================================

export const clientsService = {
  getAll: async (params = {}) => {
    try {
      const response = await api.get('/clientes', { params });
      return response.data;
    } catch {
      const list = JSON.parse(localStorage.getItem('local_clients') || '[]');
      return list;
    }
  },
  getById: async (id) => {
    try {
      const response = await api.get(`/clientes/${id}`);
      return response.data;
    } catch {
      const list = JSON.parse(localStorage.getItem('local_clients') || '[]');
      return list.find((c) => String(c.id) === String(id)) || null;
    }
  },
  create: async (data) => {
    try {
      const response = await api.post('/clientes', data);
      return response.data;
    } catch {
      const list = JSON.parse(localStorage.getItem('local_clients') || '[]');
      const id = Date.now();
      const newClient = { id, activo: true, ...data };
      localStorage.setItem('local_clients', JSON.stringify([newClient, ...list]));
      return newClient;
    }
  },
  update: async (id, data) => {
    try {
      const response = await api.put(`/clientes/${id}`, data);
      return response.data;
    } catch {
      const list = JSON.parse(localStorage.getItem('local_clients') || '[]');
      const next = list.map((c) => (String(c.id) === String(id) ? { ...c, ...data } : c));
      localStorage.setItem('local_clients', JSON.stringify(next));
      return next.find((c) => String(c.id) === String(id));
    }
  },
  delete: async (id, permanent = false) => {
    try {
      const params = permanent ? { permanent: 'true' } : {};
      const response = await api.delete(`/clientes/${id}`, { params });
      return response.data;
    } catch {
      let list = JSON.parse(localStorage.getItem('local_clients') || '[]');
      if (permanent) {
        list = list.filter((c) => String(c.id) !== String(id));
      } else {
        list = list.map((c) => (String(c.id) === String(id) ? { ...c, activo: false } : c));
      }
      localStorage.setItem('local_clients', JSON.stringify(list));
      return { success: true };
    }
  },
  toggle: async (id) => {
    try {
      const response = await api.patch(`/clientes/${id}/toggle`);
      return response.data;
    } catch {
      const list = JSON.parse(localStorage.getItem('local_clients') || '[]');
      const next = list.map((c) => (String(c.id) === String(id) ? { ...c, activo: !c.activo } : c));
      localStorage.setItem('local_clients', JSON.stringify(next));
      return next.find((c) => String(c.id) === String(id));
    }
  },
};

export const salesAdvisorsService = {
  getAll: async (params = {}) => {
    try {
      const response = await api.get('/asesores', { params });
      return response.data;
    } catch {
      const list = JSON.parse(localStorage.getItem('local_sales_advisors') || '[]');
      return list;
    }
  },
  getById: async (id) => {
    try {
      const response = await api.get(`/asesores/${id}`);
      return response.data;
    } catch {
      const list = JSON.parse(localStorage.getItem('local_sales_advisors') || '[]');
      return list.find((c) => String(c.id) === String(id)) || null;
    }
  },
  create: async (data) => {
    try {
      const response = await api.post('/asesores', data);
      return response.data;
    } catch {
      const list = JSON.parse(localStorage.getItem('local_sales_advisors') || '[]');
      const id = Date.now();
      const item = { id, activo: true, ...data };
      localStorage.setItem('local_sales_advisors', JSON.stringify([item, ...list]));
      return item;
    }
  },
  update: async (id, data) => {
    try {
      const response = await api.put(`/asesores/${id}`, data);
      return response.data;
    } catch {
      const list = JSON.parse(localStorage.getItem('local_sales_advisors') || '[]');
      const next = list.map((c) => (String(c.id) === String(id) ? { ...c, ...data } : c));
      localStorage.setItem('local_sales_advisors', JSON.stringify(next));
      return next.find((c) => String(c.id) === String(id));
    }
  },
  delete: async (id, permanent = false) => {
    try {
      const params = permanent ? { permanent: 'true' } : {};
      const response = await api.delete(`/asesores/${id}`, { params });
      return response.data;
    } catch {
      let list = JSON.parse(localStorage.getItem('local_sales_advisors') || '[]');
      if (permanent) {
        list = list.filter((c) => String(c.id) !== String(id));
      } else {
        list = list.map((c) => (String(c.id) === String(id) ? { ...c, activo: false } : c));
      }
      localStorage.setItem('local_sales_advisors', JSON.stringify(list));
      return { success: true };
    }
  },
  toggle: async (id) => {
    try {
      const response = await api.patch(`/asesores/${id}/toggle`);
      return response.data;
    } catch {
      const list = JSON.parse(localStorage.getItem('local_sales_advisors') || '[]');
      const next = list.map((c) => (String(c.id) === String(id) ? { ...c, activo: !c.activo } : c));
      localStorage.setItem('local_sales_advisors', JSON.stringify(next));
      return next.find((c) => String(c.id) === String(id));
    }
  },
};

export const serviceStaffService = {
  getAll: async (params = {}) => {
    try {
      const response = await api.get('/personal-servicio', { params });
      return response.data;
    } catch {
      const list = JSON.parse(localStorage.getItem('local_service_staff') || '[]');
      return list;
    }
  },
  getById: async (id) => {
    try {
      const response = await api.get(`/personal-servicio/${id}`);
      return response.data;
    } catch {
      const list = JSON.parse(localStorage.getItem('local_service_staff') || '[]');
      return list.find((c) => String(c.id) === String(id)) || null;
    }
  },
  create: async (data) => {
    try {
      const response = await api.post('/personal-servicio', data);
      return response.data;
    } catch {
      const list = JSON.parse(localStorage.getItem('local_service_staff') || '[]');
      const id = Date.now();
      const item = { id, activo: true, ...data };
      localStorage.setItem('local_service_staff', JSON.stringify([item, ...list]));
      return item;
    }
  },
  update: async (id, data) => {
    try {
      const response = await api.put(`/personal-servicio/${id}`, data);
      return response.data;
    } catch {
      const list = JSON.parse(localStorage.getItem('local_service_staff') || '[]');
      const next = list.map((c) => (String(c.id) === String(id) ? { ...c, ...data } : c));
      localStorage.setItem('local_service_staff', JSON.stringify(next));
      return next.find((c) => String(c.id) === String(id));
    }
  },
  delete: async (id, permanent = false) => {
    try {
      const params = permanent ? { permanent: 'true' } : {};
      const response = await api.delete(`/personal-servicio/${id}`, { params });
      return response.data;
    } catch {
      let list = JSON.parse(localStorage.getItem('local_service_staff') || '[]');
      if (permanent) {
        list = list.filter((c) => String(c.id) !== String(id));
      } else {
        list = list.map((c) => (String(c.id) === String(id) ? { ...c, activo: false } : c));
      }
      localStorage.setItem('local_service_staff', JSON.stringify(list));
      return { success: true };
    }
  },
  toggle: async (id) => {
    try {
      const response = await api.patch(`/personal-servicio/${id}/toggle`);
      return response.data;
    } catch {
      const list = JSON.parse(localStorage.getItem('local_service_staff') || '[]');
      const next = list.map((c) => (String(c.id) === String(id) ? { ...c, activo: !c.activo } : c));
      localStorage.setItem('local_service_staff', JSON.stringify(next));
      return next.find((c) => String(c.id) === String(id));
    }
  },
};

export default api;
