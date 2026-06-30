import { getMeasures } from '../api/api.js';

/** Couche service pour les mesures IoT : prepare les donnees pour les graphiques. */
export async function fetchMeasureHistory(codeLot, pays) {
  const mesures = await getMeasures(codeLot, pays);
  return [...mesures].sort((a, b) => new Date(a.dateMesure) - new Date(b.dateMesure));
}

/** Formate les mesures pour Recharts (un point = {date, temperature, humidite}) */
export function toChartData(mesures) {
  return mesures.map((m) => ({
    date: new Date(m.dateMesure).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }),
    temperature: m.temperature,
    humidite: m.humidite,
  }));
}
