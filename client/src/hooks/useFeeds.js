import { useState, useCallback, useRef, useEffect } from 'react';

const API_BASE = import.meta.env.VITE_API_URL || '/api';
const REFRESH_INTERVAL = 30 * 60 * 1000; // 30 minutes

export function useFeeds(category) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const intervalRef = useRef(null);

  const fetchFeeds = useCallback(
    async (forceRefresh = false) => {
      try {
        setLoading(true);
        setError(null);
        const qs = forceRefresh ? '?refresh=true' : '';
        const res = await fetch(`${API_BASE}/feeds/${encodeURIComponent(category)}${qs}`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        setData(json);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    },
    [category]
  );

  const manualRefresh = useCallback(() => fetchFeeds(true), [fetchFeeds]);

  useEffect(() => {
    fetchFeeds();
    intervalRef.current = setInterval(() => fetchFeeds(), REFRESH_INTERVAL);
    return () => clearInterval(intervalRef.current);
  }, [fetchFeeds]);

  return { data, loading, error, manualRefresh };
}
