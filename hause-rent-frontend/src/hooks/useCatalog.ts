import { useCallback, useEffect, useRef, useState } from 'react';
import { getHause } from '../api/endpoints';
import { ApiError } from '../api/client';
import { Hause } from '../types/models';

const BATCH = 8;

// The API has no "list all" endpoint, so the catalog is read id by id.
// A batch where every id is 404 is treated as the end of the list.
export function useCatalog() {
  const [houses, setHouses] = useState<Hause[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [hasMore, setHasMore] = useState(true);
  const nextId = useRef(1);
  const busy = useRef(false);

  const loadMore = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setLoading(true);
    setError('');
    try {
      const ids = Array.from({ length: BATCH }, (_, i) => nextId.current + i);
      const found = await Promise.all(
        ids.map((id) =>
          getHause(id).catch((e: ApiError) => {
            if (e.status === 404) return null;
            throw e;
          })
        )
      );
      const fresh = found.filter((h): h is Hause => h !== null);
      nextId.current += BATCH;
      setHouses((prev) => [...prev, ...fresh]);
      setHasMore(fresh.length > 0);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      busy.current = false;
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (nextId.current === 1) loadMore();
  }, [loadMore]);

  return { houses, loading, error, hasMore, loadMore };
}
