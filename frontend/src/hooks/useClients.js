import { useState, useCallback } from 'react';
import { clientsService } from '../services/api';

export const useClients = () => {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchClients = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      setError(null);
      const response = await clientsService.getAll(params);
      let list = [];
      if (Array.isArray(response)) list = response;
      else if (Array.isArray(response?.data)) list = response.data;
      else if (response?.data?.clientes) list = response.data.clientes;
      else if (response?.clientes) list = response.clientes;
      setClients(list || []);
      return list;
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Error al obtener clientes');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const createClient = useCallback(async (data) => {
    try {
      setLoading(true);
      setError(null);
      const response = await clientsService.create(data);
      await fetchClients();
      return response;
    } catch (err) {
      setError(err?.response?.data?.message || 'Error al crear cliente');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchClients]);

  const updateClient = useCallback(async (id, data) => {
    try {
      setLoading(true);
      setError(null);
      const response = await clientsService.update(id, data);
      await fetchClients();
      return response;
    } catch (err) {
      setError(err?.response?.data?.message || 'Error al actualizar cliente');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchClients]);

  const deleteClient = useCallback(async (id, permanent = false) => {
    try {
      setLoading(true);
      setError(null);
      const response = await clientsService.delete(id, permanent);
      await fetchClients();
      return response;
    } catch (err) {
      setError(err?.response?.data?.message || 'Error al eliminar cliente');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchClients]);

  const toggleClient = useCallback(async (id) => {
    try {
      setLoading(true);
      setError(null);
      const response = await clientsService.toggle(id);
      await fetchClients();
      return response;
    } catch (err) {
      setError(err?.response?.data?.message || 'Error al cambiar estado del cliente');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchClients]);

  return {
    clients,
    loading,
    error,
    fetchClients,
    createClient,
    updateClient,
    deleteClient,
    toggleClient,
  };
};
