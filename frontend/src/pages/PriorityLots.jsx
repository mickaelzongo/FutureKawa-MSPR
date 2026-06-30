import { AlertTriangle } from 'lucide-react';
import LotCard from '../components/LotCard.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { usePageTitle } from '../hooks/usePageTitle.jsx';
import { fetchPriorityLots } from '../services/lotService.js';
import { MAX_LOT_AGE_DAYS } from '../data/countries.js';

/**
 * Page PriorityLots — lots prioritaires (cahier des charges
 * "3. Gestion FIFO" : prioriser les plus anciens, et les
 * lots > 365 jours), deja tries FIFO cote backend.
 */
export default function PriorityLots() {
  usePageTitle('Lots prioritaires', `Lots de plus de ${MAX_LOT_AGE_DAYS} jours, tries FIFO`);
  const { data: lots, loading, error } = useFetch(fetchPriorityLots, []);

  return (
    <div className="flex-1 flex flex-col">
      <main className="flex-1 px-8 py-6">
        {error && <p className="text-perime text-sm mb-4">{error}</p>}
        {loading && <p className="text-ink-muted text-sm">Chargement...</p>}

        {!loading && lots?.length === 0 && (
          <div className="bg-conforme-light border border-conforme/20 rounded-xl p-6 text-center">
            <p className="text-conforme font-medium">Aucun lot prioritaire</p>
            <p className="text-sm text-ink-muted mt-1">Tous les lots sont dans la limite des {MAX_LOT_AGE_DAYS} jours.</p>
          </div>
        )}

        {lots?.length > 0 && (
          <div className="flex items-center gap-2 text-sm text-alerte bg-alerte-light border border-alerte/20 rounded-lg px-4 py-3 mb-5">
            <AlertTriangle size={16} />
            {lots.length} lot{lots.length > 1 ? 's' : ''} a traiter en priorite (age &gt; {MAX_LOT_AGE_DAYS} jours)
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {lots?.map((lot) => <LotCard key={lot.codeLot} lot={lot} />)}
        </div>
      </main>
    </div>
  );
}
