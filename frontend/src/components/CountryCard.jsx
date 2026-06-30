import { Link } from 'react-router-dom';
import {
  MapPin, Package, AlertTriangle, Thermometer, Droplets,
  Clock, ArrowRight, CheckCircle2,
} from 'lucide-react';
import StatusBadge from './StatusBadge.jsx';
import { getCountryByCode } from '../data/countries.js';
import { formatValue } from '../utils/formatters.js';

/**
 * Carte de synthese d'un pays pour la page Countries : statut,
 * nombre de lots/alertes, temperature/humidite moyennes, derniere
 * synchronisation, et acces rapide vers les lots/alertes de ce pays.
 *
 * "Derniere synchronisation" reflete le moment du dernier chargement
 * reussi des donnees de ce pays par le frontend (pas un horodatage
 * serveur dedie, qui n'existe pas cote API) — utile pour visualiser
 * concretement la nature distribuee de l'architecture : chaque pays
 * a son propre cycle de vie independant.
 */
export default function CountryCard({ pays }) {
  const meta = getCountryByCode(pays.code);
  const heureSync = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

  return (
    <div
      className={`bg-surface border rounded-xl shadow-card p-6 transition-shadow hover:shadow-md ${
        pays.enLigne ? 'border-border' : 'border-perime/30 bg-perime-light/30'
      }`}
    >
      <Link to={`/countries/${pays.code}`} className="block">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <span className="text-3xl">{meta?.drapeau}</span>
            <div>
              <h3 className="font-display text-lg font-bold text-ink flex items-center gap-1.5">
                <MapPin size={15} strokeWidth={1.8} className="text-coffee" />
                {pays.pays}
              </h3>
              <p className="text-xs text-ink-muted">{pays.enLigne ? 'En ligne' : 'Hors ligne'}</p>
            </div>
          </div>
          <StatusBadge statut={pays.statutGlobal === 'ALERTE' ? 'ALERTE' : pays.statutGlobal === 'HORS_LIGNE' ? 'PERIME' : 'CONFORME'} />
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm mb-4">
          <div className="flex items-center gap-2">
            <Package size={15} strokeWidth={1.8} className="text-ink-muted" />
            <span>{pays.nombreLots} lots</span>
          </div>
          <div className="flex items-center gap-2">
            <AlertTriangle size={15} strokeWidth={1.8} className="text-ink-muted" />
            <span>{pays.nombreAlertes} alertes</span>
          </div>
          <div className="flex items-center gap-2">
            <Thermometer size={15} strokeWidth={1.8} className="text-ink-muted" />
            <span>{formatValue(pays.temperatureMoyenne, '°C')}</span>
          </div>
          <div className="flex items-center gap-2">
            <Droplets size={15} strokeWidth={1.8} className="text-ink-muted" />
            <span>{formatValue(pays.humiditeMoyenne, '%')}</span>
          </div>
        </div>

        {/* Indicateur de situation, base sur le nombre d'alertes actives */}
        <div className={`flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg mb-4 ${
          pays.nombreAlertes > 0 ? 'bg-alerte-light text-alerte' : 'bg-conforme-light text-conforme'
        }`}>
          {pays.nombreAlertes > 0
            ? <><AlertTriangle size={12} /> Necessite une attention</>
            : <><CheckCircle2 size={12} /> Situation stable</>}
        </div>
      </Link>

      <div className="flex items-center justify-between text-[11px] text-ink-muted mb-3 pt-3 border-t border-border">
        <span className="flex items-center gap-1">
          <Clock size={11} /> Sync {pays.enLigne ? heureSync : '—'}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <Link to={`/lots?pays=${pays.code}`}
          className="flex-1 flex items-center justify-center gap-1 text-xs font-semibold border border-border rounded-lg py-2 hover:bg-beige transition-colors">
          Lots <ArrowRight size={12} />
        </Link>
        <Link to={`/alerts?pays=${pays.code}`}
          className="flex-1 flex items-center justify-center gap-1 text-xs font-semibold border border-border rounded-lg py-2 hover:bg-beige transition-colors">
          Alertes <ArrowRight size={12} />
        </Link>
      </div>
    </div>
  );
}
