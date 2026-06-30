import { useEffect, useRef } from 'react';

/**
 * Hook de rafraichissement periodique (ex: compteur d'alertes dans
 * le Header). Appelle callback toutes les intervalMs millisecondes.
 */
export function usePolling(callback, intervalMs = 30000) {
  const savedCallback = useRef(callback);

  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    const tick = () => savedCallback.current();
    tick();
    const id = setInterval(tick, intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
}
