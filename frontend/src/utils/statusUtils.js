/**
 * Mappe les statuts metier (CONFORME/ALERTE/PERIME, types d'alerte)
 * vers les classes Tailwind de la palette FutureKawa, pour garder
 * une coherence visuelle a travers toutes les pages.
 */
export const STATUS_STYLES = {
  CONFORME: { bg: 'bg-conforme-light', text: 'text-conforme', label: 'Conforme' },
  ALERTE:   { bg: 'bg-alerte-light',   text: 'text-alerte',   label: 'Alerte'   },
  PERIME:   { bg: 'bg-perime-light',   text: 'text-perime',   label: 'Perime'   },
};

export const ALERT_TYPE_LABELS = {
  TEMPERATURE: 'Temperature',
  HUMIDITE: 'Humidite',
  PEREMPTION: 'Peremption',
};

export function getStatusStyle(statut) {
  return STATUS_STYLES[statut] ?? { bg: 'bg-beige', text: 'text-ink-muted', label: statut };
}
