import { useState, useCallback } from 'react';
import { usersService } from '../services/api';

/**
 * Hook personalizado para gestionar usuarios
 * Proporciona funciones reutilizables para CRUD de usuarios
 */
export const useUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Obtener todos los usuarios
   */
  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await usersService.getAll();
      
      let list = [];
      if (Array.isArray(response.data)) {
        list = response.data;
      } else if (Array.isArray(response)) {
        list = response;
      }
      
      setUsers(list || []);
      return list;
    } catch (err) {
      setError(err?.response?.data?.message || 'Error al obtener usuarios');
      console.error('Error fetching users:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Crear nuevo usuario
   */
  const createUser = useCallback(async (userData) => {
    try {
      setLoading(true);
      setError(null);
      const response = await usersService.create(userData);
      await fetchUsers();
      return response;
    } catch (err) {
      const message = err?.response?.data?.message || 'Error al crear usuario';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchUsers]);

  /**
   * Actualizar usuario
   */
  const updateUser = useCallback(async (id, userData) => {
    try {
      setLoading(true);
      setError(null);
      const response = await usersService.update(id, userData);
      await fetchUsers();
      return response;
    } catch (err) {
      const message = err?.response?.data?.message || 'Error al actualizar usuario';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchUsers]);

  /**
   * Eliminar usuario
   */
  const deleteUser = useCallback(async (id, permanent = false) => {
    try {
      setLoading(true);
      setError(null);
      const response = await usersService.delete(id, permanent);
      await fetchUsers();
      return response;
    } catch (err) {
      const message = err?.response?.data?.message || 'Error al eliminar usuario';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchUsers]);

  /**
   * Activar/Desactivar usuario
   */
  const toggleUser = useCallback(async (id) => {
    try {
      setLoading(true);
      setError(null);
      const response = await usersService.toggle(id);
      await fetchUsers();
      return response;
    } catch (err) {
      const message = err?.response?.data?.message || 'Error al cambiar estado del usuario';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchUsers]);

  return {
    users,
    setUsers,
    loading,
    error,
    setError,
    fetchUsers,
    createUser,
    updateUser,
    deleteUser,
    toggleUser,
  };
};
