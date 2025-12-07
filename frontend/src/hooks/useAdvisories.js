import { useState, useCallback } from 'react';
import { advisoriesService } from '../services/api';

export const useAdvisories = () => {
  const [advisories, setAdvisories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchAdvisories = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      setError(null);
      const response = await advisoriesService.getAll(params);
      let list = [];
      if (Array.isArray(response)) list = response;
      else if (Array.isArray(response?.data)) list = response.data;
      else if (response?.data?.asesorias) list = response.data.asesorias;
      else if (response?.asesorias) list = response.asesorias;
      setAdvisories(list || []);
      return list;
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Error al obtener asesorías');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const createAdvisory = useCallback(async (data) => {
    try {
      setLoading(true);
      setError(null);
      const response = await advisoriesService.create(data);
      await fetchAdvisories();
      return response;
    } catch (err) {
      setError(err?.response?.data?.message || 'Error al crear asesoría');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchAdvisories]);

  const updateAdvisory = useCallback(async (id, data) => {
    try {
      setLoading(true);
      setError(null);
      const response = await advisoriesService.update(id, data);
      await fetchAdvisories();
      return response;
    } catch (err) {
      setError(err?.response?.data?.message || 'Error al actualizar asesoría');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchAdvisories]);

  const deleteAdvisory = useCallback(async (id, permanent = false) => {
    try {
      setLoading(true);
      setError(null);
      const response = await advisoriesService.delete(id, permanent);
      await fetchAdvisories();
      return response;
    } catch (err) {
      setError(err?.response?.data?.message || 'Error al eliminar asesoría');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchAdvisories]);

  const toggleAdvisory = useCallback(async (id) => {
    try {
      setLoading(true);
      setError(null);
      const response = await advisoriesService.toggle(id);
      await fetchAdvisories();
      return response;
    } catch (err) {
      setError(err?.response?.data?.message || 'Error al cambiar estado de la asesoría');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchAdvisories]);

  return {
    advisories,
    loading,
    error,
    fetchAdvisories,
    createAdvisory,
    updateAdvisory,
    deleteAdvisory,
    toggleAdvisory,
  };
};
