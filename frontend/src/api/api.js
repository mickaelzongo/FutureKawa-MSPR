import axios from 'axios';

/**
 * Client API FutureKawa.
 *
 * Toutes les requetes passent par le backend central (agregation
 * multi-pays). En production le frontend est servi par nginx qui
 * proxy /api/ vers le backend central (cf. nginx.conf) ; en
 * developpement, Vite fait la meme chose (cf. vite.config.js).
 */
const client = axios.create({
  baseURL: '/api/v1',
  timeout: 10000,
});

// ---------- Vue globale / pays ----------

export function getCountries() {
  return client.get('/countries').then((res) => res.data);
}

export function getCountryDetails(code) {
  return client.get(`/countries/${code}`).then((res) => res.data);
}

export function getDashboard() {
  return client.get('/dashboard').then((res) => res.data);
}

// ---------- Lots ----------

export function getLots(pays) {
  const params = pays ? { pays, _t: Date.now() } : { _t: Date.now() };
  return client.get('/lots', { params }).then((res) => res.data);
}

export function getLotsPrioritaires() {
  return client.get('/lots/prioritaires').then((res) => res.data);
}

export function getLot(codeLot) {
  return client.get(`/lots/${codeLot}`).then((res) => res.data);
}

export function createLot(pays, lotRequest) {
  return client.post(`/lots/${pays}`, lotRequest).then((res) => res.data);
}

export function updateLot(pays, id, lotRequest) {
  return client.put(`/lots/${pays}/${id}`, lotRequest).then((res) => res.data);
}

export function deleteLot(pays, id) {
  return client.delete(`/lots/${pays}/${id}`).then((res) => res.data);
}

// ---------- Mesures ----------

export function getMeasures(codeLot, pays) {
  const params = pays ? { pays } : {};
  return client.get(`/measures/${codeLot}`, { params }).then((res) => res.data);
}

/**
 * Envoie une mesure de test directement au backend du pays concerne
 * (banc de test web). En conditions reelles, le capteur Arduino
 * publie la meme donnee en MQTT vers Mosquitto, qui la transmet au
 * meme backend via MqttSubscriber : les deux chemins convergent
 * vers la meme logique metier (enregistrement + calcul d'alerte).
 */
export function postMeasure(pays, mesureRequest) {
  return client.post(`/measures/${pays}`, mesureRequest).then((res) => res.data);
}

// ---------- Alertes ----------

export function getAlerts(pays) {
  const params = pays ? { pays } : {};
  return client.get('/alerts', { params }).then((res) => res.data);
}

export function getAlertsCompteurs() {
  return client.get('/alerts/compteurs').then((res) => res.data);
}

export function resolveAlert(pays, id) {
  return client.put(`/alerts/${pays}/${id}/resolve`).then((res) => res.data);
}

// ---------- Timeline ----------

export function getTimeline(pays) {
  const params = pays ? { pays } : {};
  return client.get('/timeline', { params }).then((res) => res.data);
}

export default client;
