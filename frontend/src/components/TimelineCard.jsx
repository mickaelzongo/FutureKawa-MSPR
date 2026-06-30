import { Link } from 'react-router-dom';
import { Thermometer, Package, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { formatDateTime } from '../utils/formatters.js';

const TYPE_CONFIG = {
  MESURE_RECUE:   { icon: Thermometer,   color: 'text-coffee',   bg: 'bg-coffee/10' },
  LOT_CREE:       { icon: Package,       color: 'text-brown',    bg: 'bg-brown/10' },
  ALERTE_CREEE:   { icon: AlertTriangle, color: 'text-alerte',   bg: 'bg-alerte/10' },
  ALERTE_RESOLUE: { icon: CheckCircle2,  color: 'text-conforme', bg: 'bg-conforme/10' },
};

/**
 * Carte d'un evenement pour la page Timeline (mesure recue, lot cree,
 * alerte creee, alerte resolue), affichee dans une frise verticale.
 */
export default function TimelineCard({ evenement }) {
  const config = TYPE_CONFIG[evenement.typeEvenement] ?? TYPE_CONFIG.MESURE_RECUE;
  const Icon = config.icon;

  return (
    <div className="flex gap-4">
      <div className="flex flex-col items-center">
        <span className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${config.bg}`}>
          <Icon size={16} strokeWidth={1.8} className={config.color} />
        </span>
        <span className="w-px flex-1 bg-border mt-1" />
      </div>

      <div className="pb-6 flex-1 min-w-0">
        <div className="flex items-center gap-2 text-xs text-ink-muted mb-1">
          <span>{formatDateTime(evenement.dateEvenement)}</span>
          <span>·</span>
          <span>{evenement.pays}</span>
        </div>
        <p className="text-sm text-ink">{evenement.description}</p>
        {evenement.codeLot && (
          <Link to={`/lots/${evenement.codeLot}`} className="text-xs text-coffee hover:underline">
            {evenement.codeLot}
          </Link>
        )}
      </div>
    </div>
  );
}
