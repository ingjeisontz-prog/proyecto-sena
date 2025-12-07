import { useCallback, useEffect, useState } from 'react';
import { salesAdvisorsService } from '../services/api';

export const useSalesAdvisors = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchAll = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      setError(null);
      const response = await salesAdvisorsService.getAll(params);
      const list = Array.isArray(response)
        ? response
        : Array.isArray(response?.data)
          ? response.data
          : response?.asesores || response?.data?.asesores || [];
      setItems(list || []);
      return list || [];
    } finally {
      setLoading(false);
    }
  }, []);

  const createOne = useCallback(async (data) => {
    setLoading(true);
    try {
      const created = await salesAdvisorsService.create(data);
      await fetchAll();
      return created;
    } finally {
      setLoading(false);
    }
  }, [fetchAll]);

  const updateOne = useCallback(async (id, data) => {
    setLoading(true);
    try {
      const updated = await salesAdvisorsService.update(id, data);
      await fetchAll();
      return updated;
    } finally {
      setLoading(false);
    }
  }, [fetchAll]);

  const deleteOne = useCallback(async (id, permanent = false) => {
    setLoading(true);
    try {
      const res = await salesAdvisorsService.delete(id, permanent);
      await fetchAll();
      return res;
    } finally {
      setLoading(false);
    }
  }, [fetchAll]);

  const toggleOne = useCallback(async (id) => {
    setLoading(true);
    try {
      const res = await salesAdvisorsService.toggle(id);
      await fetchAll();
      return res;
    } finally {
      setLoading(false);
    }
  }, [fetchAll]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  return { salesAdvisors: items, loading, error, fetchSalesAdvisors: fetchAll, createSalesAdvisor: createOne, updateSalesAdvisor: updateOne, deleteSalesAdvisor: deleteOne, toggleSalesAdvisor: toggleOne };
};
