import { getCountries, getCountryDetails, getDashboard } from '../api/api.js';

/**
 * Couche service pour les pays : ajoute de la logique de presentation
 * au-dessus des appels API bruts (tri, formatage, agregats derives).
 */
export async function fetchGlobalOverview() {
  return getDashboard();
}

export async function fetchCountryList() {
  const data = await getCountries();
  return data.pays ?? [];
}

export async function fetchCountryDetail(code) {
  return getCountryDetails(code);
}

export function getStatusColor(statutGlobal) {
  switch (statutGlobal) {
    case 'ALERTE': return 'alerte';
    case 'HORS_LIGNE': return 'perime';
    default: return 'conforme';
  }
}
