import { Link } from 'react-router-dom';
import { Thermometer, Droplets, Clock, Check, Loader2 } from 'lucide-react';
import { formatDateTime } from '../utils/formatters.js';
import { ALERT_TYPE_LABELS } from '../utils/statusUtils.js';

const TYPE_ICONS = { TEMPERATURE: Thermometer, HUMIDITE: Droplets, PEREMPTION: Clock };

/**
 * Carte d'alerte pour la page Alerts : type, message, lot concerne,
 * et action de resolution.
 */
export default function AlertCard({ alerte, onResolve, resolving }) {
  const Icon = TYPE_ICONS[alerte.typeAlerte] ?? Thermometer;

  return (
    <div className={`flex items-start gap-4 p-4 rounded-xl border ${
      alerte.resolue ? 'border-border bg-surface' : 'border-alerte/25 bg-alerte-light'
    }`}>
      <span className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
        alerte.resolue ? 'bg-beige text-ink-muted' : 'bg-alerte/15 text-alerte'
      }`}>
        <Icon size={18} strokeWidth={1.8} />
      </span>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <Link to={`/lots/${alerte.codeLot}`} className="font-semibold text-ink hover:text-coffee text-sm">
            {alerte.codeLot}
          </Link>
          <span className="text-xs text-ink-muted">· {alerte.pays} · {ALERT_TYPE_LABELS[alerte.typeAlerte]}</span>
        </div>
        <p className="text-sm text-ink-muted">{alerte.message}</p>
        <p className="text-xs text-ink-muted mt-1">{formatDateTime(alerte.dateCreation)}</p>
      </div>

      {!alerte.resolue && onResolve && (
        <button
          onClick={() => onResolve(alerte)}
          disabled={resolving}
          className="flex items-center gap-1.5 text-xs font-semibold text-coffee hover:text-coffee-dark disabled:opacity-50 flex-shrink-0"
        >
          {resolving ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
          Resoudre
        </button>
      )}
    </div>
  );
}
