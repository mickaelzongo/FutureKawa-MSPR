import { useEffect, useState } from 'react';
import { Send, Thermometer, Droplets, Loader2, ExternalLink } from 'lucide-react';
import Toast from '../components/Toast.jsx';
import { useToast } from '../hooks/useToast.js';
import { usePageTitle } from '../hooks/usePageTitle.jsx';
import { getLots, postMeasure } from '../api/api.js';
import { COUNTRIES, getCountryByCode } from '../data/countries.js';

/** Ports exposes par docker-compose pour chaque backend pays (cf. etape 1). */
const PAYS_PORTS = { brazil: 8001, ecuador: 8002, colombia: 8003 };

/**
 * Page Capteur — banc de test web qui simule l'envoi d'une mesure.
 * En conditions reelles, le capteur Arduino publiera la meme donnee
 * en MQTT vers Mosquitto (deja configure et teste cote backend,
 * MqttConfig + MqttSubscriber) ; ce formulaire appelle l'API REST
 * equivalente pour des demonstrations fiables sans dependance
 * materielle.
 */
export default function Capteur() {
  usePageTitle('Banc de Test Capteur', 'Simulation de mesure IoT — equivalent au flux MQTT Arduino');
  const [pays, setPays] = useState('brazil');
  const [lots, setLots] = useState([]);
  const [codeLot, setCodeLot] = useState('');
  const [capteur, setCapteur] = useState('SIM-01');
  const [temperature, setTemperature] = useState(29);
  const [humidite, setHumidite] = useState(55);
  const [submitting, setSubmitting] = useState(false);
  const { toast, showToast, closeToast } = useToast();
  const [derniere, setDerniere] = useState(null);
  const [historique, setHistorique] = useState([]);

  const meta = getCountryByCode(pays);

  useEffect(() => {
    setCodeLot('');
    getLots(pays)
      .then((data) => { setLots(data); if (data.length > 0) setCodeLot(data[0].codeLot); })
      .catch(() => setLots([]));
  }, [pays]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await postMeasure(pays, { codeLot, capteur, temperature: Number(temperature), humidite: Number(humidite) });
      showToast(`Mesure envoyee pour ${codeLot} : ${temperature}°C / ${humidite}%`);
      const heure = new Date().toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' });
      setDerniere({ temperature, humidite, heure });
      setHistorique((h) => [{ temperature, humidite, heure }, ...h.slice(0, 4)]);
    } catch {
      showToast(`Impossible d'envoyer la mesure. Backend ${meta?.nom} injoignable.`, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const horsPlageTemp = meta && Math.abs(temperature - meta.temperatureIdeale) > meta.toleranceTemperature;
  const horsPlageHum = meta && Math.abs(humidite - meta.humiditeIdeale) > meta.toleranceHumidite;

  return (
    <div className="flex-1 flex flex-col">
      {toast && <Toast message={toast.text} type={toast.type} onClose={closeToast} />}

      <div className="flex items-center justify-end gap-2 px-8 pt-6 pb-4">
        <a href="http://localhost:8000/docs/ui" target="_blank" rel="noreferrer"
          className="flex items-center gap-1.5 text-sm font-semibold border border-border bg-surface px-3 py-1.5 rounded-lg hover:bg-beige transition-colors">
          <ExternalLink size={14} /> Swagger Central
        </a>
        <a href={`http://localhost:${PAYS_PORTS[pays]}/docs/ui`} target="_blank" rel="noreferrer"
          className="flex items-center gap-1.5 text-sm font-semibold bg-coffee text-white px-3 py-1.5 rounded-lg hover:bg-coffee-dark transition-colors">
          <ExternalLink size={14} /> Swagger {meta?.nom}
        </a>
      </div>

      <main className="flex-1 px-8 pb-8 pt-0 grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="col-span-2 flex flex-col gap-5">
          <section className="bg-surface border border-border rounded-xl shadow-card p-6">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold bg-conforme-light text-conforme px-3 py-1 rounded-full mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-conforme" /> Banc de test capteur
            </div>
            <h3 className="font-display text-lg font-semibold">Test local du capteur</h3>
            <p className="text-sm text-ink-muted mt-1 mb-5">
              Choisis le pays, le lot, le capteur, puis envoie une mesure manuelle vers l'API pays.
            </p>

            <div className="grid grid-cols-3 gap-3 mb-5">
              <div className="bg-beige rounded-lg p-4">
                <p className="text-xs text-ink-muted mb-1">Pays</p>
                <p className="font-semibold">{meta?.nom}</p>
                <p className="text-xs text-ink-muted mt-1">Lot : {codeLot || '—'}</p>
              </div>
              <div className={`rounded-lg p-4 border ${horsPlageTemp ? 'bg-alerte-light border-alerte/30' : 'bg-beige border-transparent'}`}>
                <p className="text-xs text-ink-muted mb-1 flex items-center gap-1"><Thermometer size={12} /> Temperature</p>
                <p className="font-display text-2xl font-bold">{Number(temperature).toFixed(1)}°C</p>
                <p className="text-xs text-ink-muted mt-1">{meta?.temperatureIdeale}°C ±{meta?.toleranceTemperature}°C</p>
              </div>
              <div className={`rounded-lg p-4 border ${horsPlageHum ? 'bg-alerte-light border-alerte/30' : 'bg-beige border-transparent'}`}>
                <p className="text-xs text-ink-muted mb-1 flex items-center gap-1"><Droplets size={12} /> Humidite</p>
                <p className="font-display text-2xl font-bold">{Number(humidite).toFixed(1)} %</p>
                <p className="text-xs text-ink-muted mt-1">{meta?.humiditeIdeale}% ±{meta?.toleranceHumidite}%</p>
              </div>
            </div>

            <button onClick={handleSubmit} disabled={submitting || !codeLot}
              className="w-full flex items-center justify-center gap-2 bg-coffee text-white py-3 rounded-lg text-sm font-semibold hover:bg-coffee-dark transition-colors disabled:opacity-60">
              {submitting ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
              Envoyer la mesure
            </button>
          </section>

          <section className="bg-surface border border-border rounded-xl shadow-card p-6">
            <h3 className="font-display text-base font-semibold mb-4">Formulaire de mesure</h3>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-4">
                <Field label="Pays">
                  <select value={pays} onChange={(e) => setPays(e.target.value)} className="input">
                    {COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.nom}</option>)}
                  </select>
                </Field>
                <Field label="Lot">
                  <select value={codeLot} onChange={(e) => setCodeLot(e.target.value)} className="input" required>
                    {lots.length === 0 && <option value="">Aucun lot disponible</option>}
                    {lots.map((l) => <option key={l.codeLot} value={l.codeLot}>{l.codeLot}</option>)}
                  </select>
                </Field>
              </div>
              <Field label="Identifiant capteur">
                <input value={capteur} onChange={(e) => setCapteur(e.target.value)} className="input" required />
              </Field>
              <div className="grid grid-cols-2 gap-6">
                <Slider icon={Thermometer} label="Temperature" unite="°C" value={temperature} onChange={setTemperature} min={-10} max={50} />
                <Slider icon={Droplets} label="Humidite" unite="%" value={humidite} onChange={setHumidite} min={0} max={100} />
              </div>
            </form>
          </section>
        </div>

        <div className="flex flex-col gap-5">
          <section className="bg-surface border border-border rounded-xl shadow-card p-5">
            <h3 className="font-display text-base font-semibold mb-3">Derniere transmission</h3>
            {derniere ? (
              <div className="flex flex-col divide-y divide-border text-sm">
                {[['Temperature', `${derniere.temperature}°C`], ['Humidite', `${derniere.humidite}%`], ['Heure', derniere.heure]].map(([k, v]) => (
                  <div key={k} className="flex justify-between py-2">
                    <span className="text-ink-muted">{k}</span><span className="font-medium">{v}</span>
                  </div>
                ))}
              </div>
            ) : <p className="text-sm text-ink-muted">Aucune mesure envoyee pour le moment.</p>}
          </section>

          <section className="bg-surface border border-border rounded-xl shadow-card p-5">
            <h3 className="font-display text-base font-semibold mb-3">Historique local</h3>
            {historique.length === 0
              ? <p className="text-sm text-ink-muted">Aucune mesure en memoire.</p>
              : historique.map((h, i) => (
                <div key={i} className="text-xs text-ink-muted border-b border-border py-2 last:border-0">
                  {h.heure} — {h.temperature}°C / {h.humidite}%
                </div>
              ))}
          </section>

          <section className="bg-beige border border-border rounded-xl p-5 text-xs text-ink-muted">
            En conditions reelles, le capteur Arduino publie la meme donnee en MQTT vers Mosquitto.
            Le backend traite la mesure de la meme facon dans les deux cas (REST ou MQTT).
          </section>
        </div>
      </main>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="text-ink-muted font-medium">{label}</span>
      {children}
    </label>
  );
}

function Slider({ icon: Icon, label, unite, value, onChange, min, max }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <span className="flex items-center gap-2 text-sm text-ink-muted font-medium"><Icon size={16} /> {label}</span>
        <span className="font-display text-lg font-bold">{Number(value).toFixed(1)}{unite}</span>
      </div>
      <input type="range" min={min} max={max} step={0.1} value={value}
        onChange={(e) => onChange(e.target.value)} className="w-full accent-coffee" />
    </div>
  );
}
