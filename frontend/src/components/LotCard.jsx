import { Link } from 'react-router-dom';
import { Package, Calendar, Clock } from 'lucide-react';
import StatusBadge from './StatusBadge.jsx';
import { formatDate } from '../utils/formatters.js';

/**
 * Carte d'un lot pour les vues en grille (Lots, PriorityLots).
 * Met en evidence l'age du lot pour la lecture FIFO.
 */
export default function LotCard({ lot }) {
  const ageAlerte = lot.joursDeStockage > 365;

  return (
    <Link
      to={`/lots/${lot.codeLot}`}
      className="block bg-surface border border-border rounded-xl shadow-card p-5 hover:shadow-md transition-shadow"
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <p className="font-display font-bold text-ink">{lot.codeLot}</p>
          <p className="text-xs text-ink-muted">{lot.pays} · {lot.entrepot}</p>
        </div>
        <StatusBadge statut={lot.statut} />
      </div>

      <div className="flex flex-col gap-1.5 text-sm text-ink-muted">
        <span className="flex items-center gap-2">
          <Package size={14} strokeWidth={1.8} />
          {lot.quantiteKg?.toFixed(0)} kg · {lot.qualite}
        </span>
        <span className="flex items-center gap-2">
          <Calendar size={14} strokeWidth={1.8} />
          Stocke le {formatDate(lot.dateStockage)}
        </span>
        <span className={`flex items-center gap-2 ${ageAlerte ? 'text-perime font-medium' : ''}`}>
          <Clock size={14} strokeWidth={1.8} />
          {lot.joursDeStockage} jours {ageAlerte && '(> 365j)'}
        </span>
      </div>
    </Link>
  );
}
