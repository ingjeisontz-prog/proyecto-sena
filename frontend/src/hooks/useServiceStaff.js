import { useCallback, useEffect, useState } from 'react';
import { serviceStaffService } from '../services/api';

export const useServiceStaff = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchAll = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      setError(null);
      const response = await serviceStaffService.getAll(params);
      const list = Array.isArray(response)
        ? response
        : Array.isArray(response?.data)
          ? response.data
          : response?.personal || response?.data?.personal || [];
      setItems(list || []);
      return list || [];
    } finally {
      setLoading(false);
    }
  }, []);

  const createOne = useCallback(async (data) => {
    setLoading(true);
    try {
      const created = await serviceStaffService.create(data);
      await fetchAll();
      return created;
    } finally {
      setLoading(false);
    }
  }, [fetchAll]);

  const updateOne = useCallback(async (id, data) => {
    setLoading(true);
    try {
      const updated = await serviceStaffService.update(id, data);
      await fetchAll();
      return updated;
    } finally {
      setLoading(false);
    }
  }, [fetchAll]);

  const deleteOne = useCallback(async (id, permanent = false) => {
    setLoading(true);
    try {
      const res = await serviceStaffService.delete(id, permanent);
      await fetchAll();
      return res;
    } finally {
      setLoading(false);
    }
  }, [fetchAll]);

  const toggleOne = useCallback(async (id) => {
    setLoading(true);
    try {
      const res = await serviceStaffService.toggle(id);
      await fetchAll();
      return res;
    } finally {
      setLoading(false);
    }
  }, [fetchAll]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  return { serviceStaff: items, loading, error, fetchServiceStaff: fetchAll, createServiceStaff: createOne, updateServiceStaff: updateOne, deleteServiceStaff: deleteOne, toggleServiceStaff: toggleOne };
};
