import { useState, useCallback } from 'react';
import { servicesService } from '../services/api';

export const useServices = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchServices = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      setError(null);
      const response = await servicesService.getAll(params);
      let list = [];
      if (Array.isArray(response)) list = response;
      else if (Array.isArray(response?.data)) list = response.data;
      else if (response?.data?.servicios) list = response.data.servicios;
      else if (response?.servicios) list = response.servicios;
      setServices(list || []);
      return list;
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Error al obtener servicios');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const createService = useCallback(async (data) => {
    try {
      setLoading(true);
      setError(null);
      const response = await servicesService.create(data);
      await fetchServices();
      return response;
    } catch (err) {
      setError(err?.response?.data?.message || 'Error al crear servicio');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchServices]);

  const updateService = useCallback(async (id, data) => {
    try {
      setLoading(true);
      setError(null);
      const response = await servicesService.update(id, data);
      await fetchServices();
      return response;
    } catch (err) {
      setError(err?.response?.data?.message || 'Error al actualizar servicio');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchServices]);

  const deleteService = useCallback(async (id, permanent = false) => {
    try {
      setLoading(true);
      setError(null);
      const response = await servicesService.delete(id, permanent);
      await fetchServices();
      return response;
    } catch (err) {
      setError(err?.response?.data?.message || 'Error al eliminar servicio');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchServices]);

  const toggleService = useCallback(async (id) => {
    try {
      setLoading(true);
      setError(null);
      const response = await servicesService.toggle(id);
      await fetchServices();
      return response;
    } catch (err) {
      setError(err?.response?.data?.message || 'Error al cambiar estado del servicio');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchServices]);

  return {
    services,
    loading,
    error,
    fetchServices,
    createService,
    updateService,
    deleteService,
    toggleService,
  };
};
