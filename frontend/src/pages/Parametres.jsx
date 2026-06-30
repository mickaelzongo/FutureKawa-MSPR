import { useEffect, useState } from 'react';
import { Wifi, CheckCircle2, XCircle, RefreshCw, Loader2, Mail, Clock } from 'lucide-react';
import { usePageTitle } from '../hooks/usePageTitle.jsx';
import { COUNTRIES } from '../data/countries.js';
import client from '../api/api.js';

/**
 * Page Parametres — seuils climatiques, etat des services,
 * et configuration email Gmail (SMTP reel pour la demo).
 */
export default function Parametres() {
  usePageTitle('Parametres', 'Etat des services — architecture distribuee');
  const [statuts, setStatuts] = useState({});
  const [syncing, setSyncing] = useState(false);

  const charger = () => {
    setSyncing(true);
    client.get('/dashboard')
      .then((res) => {
        const map = { central: true };
        res.data.pays.forEach((p) => { map[p.code] = p.enLigne; });
        setStatuts(map);
      })
      .catch(() => setStatuts({ central: false }))
      .finally(() => setSyncing(false));
  };

  useEffect(charger, []);

  return (
    <div className="flex-1 flex flex-col">
      <main className="flex-1 px-8 py-6 flex flex-col gap-5">

        {/* Ligne 1 : Seuils + Email */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">

          {/* Seuils climatiques */}
          <section className="bg-surface border border-border rounded-xl shadow-card p-6">
            <h3 className="font-display text-lg font-semibold mb-1">Seuils climatiques par pays</h3>
            <p className="text-sm text-ink-muted mb-4">
              Configures cote backend — non modifiables depuis cette interface.
            </p>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left border-b border-border">
                  {['Pays', 'Temp. ideale', 'Tolerance', 'Hum. ideale', 'Tolerance', 'Plage temp.', 'Plage hum.'].map((h) => (
                    <th key={h} className="py-2 text-xs font-semibold text-ink-muted uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COUNTRIES.map((c) => (
                  <tr key={c.code} className="border-b border-border last:border-0">
                    <td className="py-2.5 font-medium">{c.nom}</td>
                    <td className="py-2.5">{c.temperatureIdeale}°C</td>
                    <td className="py-2.5">±{c.toleranceTemperature}°C</td>
                    <td className="py-2.5">{c.humiditeIdeale}%</td>
                    <td className="py-2.5">±{c.toleranceHumidite}%</td>
                    <td className="py-2.5 text-ink-muted">
                      {c.temperatureIdeale - c.toleranceTemperature}–{c.temperatureIdeale + c.toleranceTemperature}°C
                    </td>
                    <td className="py-2.5 text-ink-muted">
                      {c.humiditeIdeale - c.toleranceHumidite}–{c.humiditeIdeale + c.toleranceHumidite}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="text-xs text-ink-muted mt-3 italic">
              Ces seuils sont configures par le responsable exploitation. Contactez l'administrateur pour les modifier.
            </p>
          </section>

          {/* Configuration email Gmail */}
          <section className="bg-surface border border-border rounded-xl shadow-card p-6">
            <div className="flex items-center gap-2 mb-4">
              <Mail size={17} className="text-coffee" />
              <h3 className="font-display text-lg font-semibold">Configuration email</h3>
            </div>

            <div className="flex flex-col divide-y divide-border text-sm">
              <ConfigRow label="Serveur SMTP"    value="smtp.gmail.com" />
              <ConfigRow label="Port"            value="587 (TLS)" />
              <ConfigRow label="Compte expediteur" value="futurekawa.demo@gmail.com" />
              <ConfigRow label="Authentification" value="Mot de passe d'application Google" />
            </div>

            <div className="mt-4 border-t border-border pt-4 flex flex-col gap-2 text-sm">
              {COUNTRIES.map((c) => (
                <div key={c.code} className="flex items-center justify-between">
                  <span className="text-ink-muted flex items-center gap-1.5">
                    <span>{c.drapeau}</span> Destinataire {c.nom}
                  </span>
                  <span className="text-ink font-medium text-xs">
                    {c.code === 'brazil'   && 'alerts@fazenda-aurora.br'}
                    {c.code === 'ecuador'  && 'alerts@hacienda-loja.ec'}
                    {c.code === 'colombia' && 'alerts@finca-huila.co'}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-4 border-t border-border pt-4 flex items-center gap-2 text-sm text-ink-muted">
              <Clock size={14} />
              <span>Verification automatique toutes les <strong className="text-ink">5 minutes</strong></span>
            </div>

            <div className="mt-3 bg-conforme-light border border-conforme/20 rounded-lg px-4 py-2.5 text-xs text-conforme flex items-center gap-2">
              <CheckCircle2 size={13} />
              Configuration active — emails reels via Gmail SMTP
            </div>
          </section>
        </div>

        {/* Ligne 2 : Etat des services (pleine largeur) */}
        <section className="bg-surface border border-border rounded-xl shadow-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-lg font-semibold">Etat des services</h3>
            <button onClick={charger} disabled={syncing}
              className="flex items-center gap-1.5 text-xs font-semibold border border-border px-3 py-1.5 rounded-lg hover:bg-beige transition-colors disabled:opacity-60">
              {syncing ? <Loader2 size={13} className="animate-spin" /> : <RefreshCw size={13} />} Actualiser
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8">
            <div className="flex flex-col divide-y divide-border">
              <ServiceRow nom="Backend Central (siege)" ok={statuts.central} />
              {COUNTRIES.map((c) => (
                <ServiceRow key={c.code} nom={`Backend ${c.nom}`} ok={statuts[c.code]} />
              ))}
            </div>
            <div className="flex flex-col divide-y divide-border">
              {COUNTRIES.map((c) => (
                <ServiceRow key={`mqtt-${c.code}`} nom={`MQTT ${c.nom}`} ok={statuts[c.code]} />
              ))}
            </div>
            <div className="flex flex-col divide-y divide-border">
              {COUNTRIES.map((c) => (
                <ServiceRow key={`db-${c.code}`} nom={`PostgreSQL ${c.nom}`} ok={statuts[c.code]} />
              ))}
            </div>
          </div>

          <div className="bg-beige border border-border rounded-lg p-4 text-xs text-ink-muted mt-5">
            Chaque backend pays est independant (sa propre base PostgreSQL, son propre broker MQTT).
            Si un pays est hors ligne, le backend central continue de fonctionner pour les autres pays.
          </div>
        </section>

      </main>
    </div>
  );
}

function ServiceRow({ nom, ok }) {
  return (
    <div className="flex items-center justify-between py-2.5 text-sm">
      <span className="flex items-center gap-2 text-ink-muted">
        <Wifi size={14} /> {nom}
      </span>
      {ok === undefined ? (
        <span className="text-xs text-ink-muted">Verification...</span>
      ) : ok ? (
        <span className="flex items-center gap-1.5 text-conforme text-xs font-semibold">
          <CheckCircle2 size={13} /> En ligne
        </span>
      ) : (
        <span className="flex items-center gap-1.5 text-perime text-xs font-semibold">
          <XCircle size={13} /> Hors ligne
        </span>
      )}
    </div>
  );
}

function ConfigRow({ label, value }) {
  return (
    <div className="flex items-center justify-between py-2.5">
      <span className="text-ink-muted">{label}</span>
      <span className="font-medium text-ink text-right">{value}</span>
    </div>
  );
}
