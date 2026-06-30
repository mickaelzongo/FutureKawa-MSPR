/** Formatte une date ISO en date courte francaise (ex: 14/06/2026). */
export function formatDate(isoDate) {
  if (!isoDate) return '–';
  return new Date(isoDate).toLocaleDateString('fr-FR');
}

/** Formatte une date ISO en date + heure francaise (ex: 14/06/2026 14:02). */
export function formatDateTime(isoDate) {
  if (!isoDate) return '–';
  return new Date(isoDate).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' });
}

/** Formatte un nombre avec 1 decimale et son unite (ex: 29.4°C). */
export function formatValue(value, unit = '') {
  if (value === null || value === undefined) return '–';
  return `${Number(value).toFixed(1)}${unit}`;
}

/** Calcule le nombre de jours ecoules depuis une date. */
export function daysSince(isoDate) {
  if (!isoDate) return 0;
  const diff = Date.now() - new Date(isoDate).getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}
