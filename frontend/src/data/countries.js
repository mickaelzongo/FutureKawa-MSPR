/**
 * Donnees statiques des pays : seuils climatiques (cf. cahier des
 * charges), utilisees pour l'affichage des plages acceptables sans
 * round-trip reseau (le backend reste la source de verite pour le
 * calcul reel des alertes).
 */
export const COUNTRIES = [
  {
    code: 'brazil',
    nom: 'Bresil',
    drapeau: '🇧🇷',
    temperatureIdeale: 29,
    toleranceTemperature: 3,
    humiditeIdeale: 55,
    toleranceHumidite: 2,
  },
  {
    code: 'ecuador',
    nom: 'Equateur',
    drapeau: '🇪🇨',
    temperatureIdeale: 31,
    toleranceTemperature: 3,
    humiditeIdeale: 60,
    toleranceHumidite: 2,
  },
  {
    code: 'colombia',
    nom: 'Colombie',
    drapeau: '🇨🇴',
    temperatureIdeale: 26,
    toleranceTemperature: 3,
    humiditeIdeale: 80,
    toleranceHumidite: 2,
  },
];

export function getCountryByCode(code) {
  return COUNTRIES.find((c) => c.code === code);
}

export const MAX_LOT_AGE_DAYS = 365;
