import { useState, useCallback } from 'react';
import { categoriesService } from '../services/api';

/**
 * Hook personalizado para gestionar categorías
 * Proporciona funciones reutilizables para CRUD de categorías
 */
export const useCategories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Obtener todas las categorías
   */
  const fetchCategories = useCallback(async (showInactive = false) => {
    try {
      setLoading(true);
      setError(null);
      
      const params = showInactive ? {} : { activo: 'true' };
      const response = await categoriesService.getAll(params);
      
      let list = [];
      if (Array.isArray(response)) list = response;
      else if (response?.data?.categorias) list = response.data.categorias;
      else if (response?.categorias) list = response.categorias;
      else if (Array.isArray(response?.data)) list = response.data;
      
      setCategories(list || []);
      return list;
    } catch (err) {
      setError(err?.response?.data?.message || 'Error al obtener categorías');
      console.error('Error fetching categories:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Crear nueva categoría
   */
  const createCategory = useCallback(async (categoryData) => {
    try {
      setLoading(true);
      setError(null);
      const response = await categoriesService.create(categoryData);
      await fetchCategories();
      return response;
    } catch (err) {
      const message = err?.response?.data?.message || 'Error al crear categoría';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchCategories]);

  /**
   * Actualizar categoría
   */
  const updateCategory = useCallback(async (id, categoryData) => {
    try {
      setLoading(true);
      setError(null);
      const response = await categoriesService.update(id, categoryData);
      await fetchCategories();
      return response;
    } catch (err) {
      const message = err?.response?.data?.message || 'Error al actualizar categoría';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchCategories]);

  /**
   * Eliminar categoría
   */
  const deleteCategory = useCallback(async (id, permanent = false) => {
    try {
      setLoading(true);
      setError(null);
      const response = await categoriesService.delete(id, permanent);
      await fetchCategories();
      return response;
    } catch (err) {
      const message = err?.response?.data?.message || 'Error al eliminar categoría';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchCategories]);

  /**
   * Activar/Desactivar categoría
   */
  const toggleCategory = useCallback(async (id) => {
    try {
      setLoading(true);
      setError(null);
      const response = await categoriesService.toggle(id);
      await fetchCategories();
      return response;
    } catch (err) {
      const message = err?.response?.data?.message || 'Error al cambiar estado de la categoría';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchCategories]);

  return {
    categories,
    setCategories,
    loading,
    error,
    setError,
    fetchCategories,
    createCategory,
    updateCategory,
    deleteCategory,
    toggleCategory,
  };
};
