import { useState, useCallback } from 'react';

/**
 * Hook de gestion d'un toast unique par page. Retourne l'etat du
 * toast a afficher et une fonction showToast(text, type) a appeler
 * apres chaque action (creation, modification, suppression, etc.).
 */
export function useToast() {
  const [toast, setToast] = useState(null);

  const showToast = useCallback((text, type = 'success') => {
    setToast({ text, type });
  }, []);

  const closeToast = useCallback(() => setToast(null), []);

  return { toast, showToast, closeToast };
}
