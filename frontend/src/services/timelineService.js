import { getTimeline } from '../api/api.js';

/** Couche service pour la timeline : groupe les evenements par jour. */
export async function fetchTimeline(pays) {
  return getTimeline(pays);
}

export function groupByDay(evenements) {
  return evenements.reduce((acc, ev) => {
    const jour = new Date(ev.dateEvenement).toLocaleDateString('fr-FR', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    });
    (acc[jour] ??= []).push(ev);
    return acc;
  }, {});
}
