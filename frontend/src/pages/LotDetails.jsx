import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Package, Warehouse, Weight, Star, Calendar, Clock, MapPin } from 'lucide-react';
import StatusBadge from '../components/StatusBadge.jsx';
import ChartCard from '../components/ChartCard.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { usePageTitle } from '../hooks/usePageTitle.jsx';
import { fetchLotDetail } from '../services/lotService.js';
import { fetchMeasureHistory, toChartData } from '../services/measureService.js';
import { formatDate } from '../utils/formatters.js';

/**
 * Page LotDetails — section "4. Historique" du cahier des charges :
 * courbe temperature, courbe humidite, pour un lot precis.
 */
export default function LotDetails() {
  const { codeLot } = useParams();
  usePageTitle(codeLot, 'Detail du lot');
  const { data: lot, loading: loadingLot, error: errorLot } = useFetch(() => fetchLotDetail(codeLot), [codeLot]);
  const { data: mesures, loading: loadingMesures } = useFetch(() => fetchMeasureHistory(codeLot), [codeLot]);

  const chartData = mesures ? toChartData(mesures) : [];

  return (
    <div className="flex-1 flex flex-col">
      <main className="flex-1 px-8 py-6 flex flex-col gap-6">
        <Link to="/lots" className="flex items-center gap-1.5 text-sm text-ink-muted hover:text-coffee w-fit">
          <ArrowLeft size={15} /> Retour aux lots
        </Link>

        {errorLot && (
          <div className="bg-perime-light border border-perime/20 text-perime text-sm rounded-xl p-4">
            Lot introuvable ou backend injoignable.
          </div>
        )}
        {loadingLot && <p className="text-ink-muted text-sm">Chargement...</p>}

        {lot && (
          <>
            <section className="bg-surface border border-border rounded-xl shadow-card p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-xl font-bold">{lot.codeLot}</h2>
                <StatusBadge statut={lot.statut} />
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 text-sm">
                <Info icon={MapPin}    label="Pays / Exploitation" value={`${lot.pays} — ${lot.exploitation}`} />
                <Info icon={Warehouse} label="Entrepot"           value={lot.entrepot} />
                <Info icon={Weight}    label="Quantite"           value={`${lot.quantiteKg?.toFixed(2)} kg`} />
                <Info icon={Star}      label="Qualite"            value={lot.qualite} />
                <Info icon={Calendar} label="Date de stockage"    value={formatDate(lot.dateStockage)} />
                <Info icon={Clock}    label="Jours de stockage"   value={`${lot.joursDeStockage} jours`} />
              </div>
            </section>

            {loadingMesures && <p className="text-ink-muted text-sm">Chargement de l'historique...</p>}

            {!loadingMesures && chartData.length > 0 && (
              <ChartCard title="Historique des mesures" subtitle="Temperature et humidite" data={chartData} />
            )}

            {!loadingMesures && chartData.length === 0 && (
              <div className="bg-beige border border-dashed border-border rounded-xl p-8 text-center text-sm text-ink-muted">
                Aucune mesure enregistree pour ce lot.
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

function Info({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-2">
      <Icon size={15} strokeWidth={1.8} className="text-ink-muted mt-0.5 flex-shrink-0" />
      <div>
        <p className="text-xs text-ink-muted">{label}</p>
        <p className="font-medium">{value}</p>
      </div>
    </div>
  );
}
