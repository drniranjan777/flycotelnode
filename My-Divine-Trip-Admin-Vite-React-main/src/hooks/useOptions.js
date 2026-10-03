import { useCallback, useEffect, useState } from 'react';
import client from '../api/client';

// Loads a full reference list (cities, inclusions, ...) for dropdowns.
export default function useOptions(endpoint, pickRows, params) {
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const paramsKey = JSON.stringify(params || {});

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await client.get(endpoint, { params: { limit: 1000, page: 1, ...JSON.parse(paramsKey) } });
      setOptions(pickRows(response)?.rows || []);
    } catch {
      setOptions([]);
    } finally {
      setLoading(false);
    }
    // pickRows is a stable module-level selector at every call site
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [endpoint, paramsKey]);

  useEffect(() => {
    load();
  }, [load]);

  return { options, loading, reload: load };
}

export const pick = {
  cabs: (r) => r?.cabs,
  categories: (r) => r?.Category,
  cities: (r) => r?.city,
  airports: (r) => r?.airports,
  hotels: (r) => r?.hotel,
  inclusions: (r) => r?.indculde,
  packages: (r) => r?.package,
  users: (r) => r?.users,
};
