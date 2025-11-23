import { useState, useCallback } from 'react';
import { productsService } from '../services/api';

/**
 * Hook personalizado para gestionar productos
 * Proporciona funciones reutilizables para CRUD de productos
 */
export const useProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Obtener todos los productos
   */
  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await productsService.getAll({ limit: 100 });
      
      let productos = [];
      if (response?.data?.productos) {
        productos = response.data.productos;
      } else if (response?.productos) {
        productos = response.productos;
      } else if (Array.isArray(response?.data)) {
        productos = response.data;
      } else if (Array.isArray(response)) {
        productos = response;
      }
      
      setProducts(productos || []);
      return productos;
    } catch (err) {
      setError(err?.response?.data?.message || 'Error al obtener productos');
      console.error('Error fetching products:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Crear nuevo producto
   */
  const createProduct = useCallback(async (productData) => {
    try {
      setLoading(true);
      setError(null);
      const response = await productsService.create(productData);
      await fetchProducts();
      return response;
    } catch (err) {
      const message = err?.response?.data?.message || 'Error al crear producto';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchProducts]);

  /**
   * Actualizar producto
   */
  const updateProduct = useCallback(async (id, productData) => {
    try {
      setLoading(true);
      setError(null);
      const response = await productsService.update(id, productData);
      await fetchProducts();
      return response;
    } catch (err) {
      const message = err?.response?.data?.message || 'Error al actualizar producto';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchProducts]);

  /**
   * Eliminar producto
   */
  const deleteProduct = useCallback(async (id, permanent = false) => {
    try {
      setLoading(true);
      setError(null);
      const response = await productsService.delete(id, permanent);
      await fetchProducts();
      return response;
    } catch (err) {
      const message = err?.response?.data?.message || 'Error al eliminar producto';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchProducts]);

  /**
   * Activar/Desactivar producto
   */
  const toggleProduct = useCallback(async (id) => {
    try {
      setLoading(true);
      setError(null);
      const response = await productsService.toggle(id);
      await fetchProducts();
      return response;
    } catch (err) {
      const message = err?.response?.data?.message || 'Error al cambiar estado del producto';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchProducts]);

  return {
    products,
    setProducts,
    loading,
    error,
    setError,
    fetchProducts,
    createProduct,
    updateProduct,
    deleteProduct,
    toggleProduct,
  };
};
