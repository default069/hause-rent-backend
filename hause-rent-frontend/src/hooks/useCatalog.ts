import { useCallback, useEffect, useRef, useState } from 'react';
import { getHauses } from '../api/endpoints';
import { Hause } from '../types/models';

export function useCatalog() {
  const [houses, setHouses] = useState<Hause[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const requestIdRef = useRef(0);

  const reload = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    setLoading(true);
    setError('');
    try {
      const list = await getHauses();
      if (requestId === requestIdRef.current) {
        setHouses(list);
      }
    } catch (e) {
      if (requestId === requestIdRef.current) {
        setError((e as Error).message);
      }
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    reload();
    return () => {
      requestIdRef.current += 1;
    };
  }, [reload]);

  return { houses, loading, error, reload };
}
