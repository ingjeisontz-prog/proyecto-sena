import { useState, useCallback } from 'react';
import { salesService } from '../services/api';

export const useSales = () => {
  const [revenue, setRevenue] = useState(0);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchMonthlySales = useCallback(async (date = new Date()) => {
    try {
      setLoading(true);
      setError(null);
      const month = date.getMonth() + 1;
      const year = date.getFullYear();
      const response = await salesService.getMonthlySummary(month, year);

      let total = 0;
      let qty = 0;

      if (response?.data) {
        total = Number(response.data.total || response.data.revenue || 0);
        qty = Number(response.data.cantidad || response.data.count || 0);
      } else if (response?.total || response?.revenue) {
        total = Number(response.total || response.revenue || 0);
        qty = Number(response.cantidad || response.count || 0);
      }

      setRevenue(total || 0);
      setCount(qty || 0);
      return { total: total || 0, count: qty || 0 };
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Error al obtener ventas');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return { revenue, count, loading, error, fetchMonthlySales };
};
