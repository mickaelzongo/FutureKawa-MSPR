import { useEffect, useState, useCallback } from 'react';

/**
 * Hook generique de chargement de donnees asynchrones.
 * Evite de repeter le triplet (data, loading, error) + useEffect
 * dans chaque page qui appelle l'API.
 *
 * @param {() => Promise<any>} fetchFn fonction qui retourne une Promise
 * @param {Array} deps dependances declenchant un rechargement
 */
export function useFetch(fetchFn, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const reload = useCallback(() => {
    setLoading(true);
    setError(null);
    fetchFn()
      .then(setData)
      .catch((err) => setError(err.message || 'Une erreur est survenue'))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    reload();
  }, [reload]);

  return { data, loading, error, reload };
}
