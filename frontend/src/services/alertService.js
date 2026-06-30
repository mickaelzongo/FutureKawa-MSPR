import { getAlerts, getAlertsCompteurs, resolveAlert } from '../api/api.js';

/** Couche service pour les alertes : filtres et compteurs derives. */
export async function fetchAlerts(pays) {
  return getAlerts(pays);
}

export async function fetchAlertCounters() {
  return getAlertsCompteurs();
}

export async function markAlertResolved(pays, id) {
  return resolveAlert(pays, id);
}

export function filterActiveAlerts(alerts) {
  return alerts.filter((a) => !a.resolue);
}
