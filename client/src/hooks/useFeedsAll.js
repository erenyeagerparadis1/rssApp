import { useState, useCallback, useRef, useEffect } from 'react';

const API_BASE = import.meta.env.VITE_API_URL || '/api';
const REFRESH_INTERVAL = 30 * 60 * 1000;

export function useFeedsAll() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const intervalRef = useRef(null);

  const fetchAll = useCallback(async (forceRefresh = false) => {
    try {
      setLoading(true);
      setError(null);
      const qs = forceRefresh ? '?refresh=true' : '';
      const res = await fetch(`${API_BASE}/feeds/all${qs}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      setData(json);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const manualRefresh = useCallback(() => fetchAll(true), [fetchAll]);

  useEffect(() => {
    fetchAll();
    intervalRef.current = setInterval(() => fetchAll(), REFRESH_INTERVAL);
    return () => clearInterval(intervalRef.current);
  }, [fetchAll]);

  return { data, loading, error, manualRefresh };
}
