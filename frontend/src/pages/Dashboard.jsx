import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Package, AlertTriangle, Globe2, ArrowRight, Search,
  Thermometer, Droplets, Clock,
} from 'lucide-react';
import MetricCard from '../components/MetricCard.jsx';
import CountryCard from '../components/CountryCard.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { usePageTitle } from '../hooks/usePageTitle.jsx';
import { fetchGlobalOverview } from '../services/countryService.js';
import { fetchAllLots } from '../services/lotService.js';
import { fetchAlerts } from '../services/alertService.js';
import { formatDate, formatDateTime } from '../utils/formatters.js';
import { ALERT_TYPE_LABELS } from '../utils/statusUtils.js';

const ALERT_TYPE_ICONS = { TEMPERATURE: Thermometer, HUMIDITE: Droplets, PEREMPTION: Clock };

/**
 * Page Dashboard — vue globale (section "1. Vue globale" du cahier
 * des charges) : Bresil / Equateur / Colombie avec leurs totaux,
 * plus deux sections complementaires utiles a une vue d'ensemble :
 * tous les lots existants (tries FIFO, avec recherche) et les
 * alertes recentes non resolues.
 */
export default function Dashboard() {
  usePageTitle('Dashboard', 'Vue globale de la supervision IoT multi-pays');

  const { data, loading, error } = useFetch(fetchGlobalOverview, []);
  const { data: lots, loading: loadingLots } = useFetch(() => fetchAllLots(), []);
  const { data: alertes, loading: loadingAlertes } = useFetch(() => fetchAlerts(), []);

  const [search, setSearch] = useState('');

  const lotsAffiches = (lots ?? []).filter((l) =>
    l.codeLot.toLowerCase().includes(search.toLowerCase())
  );
  const alertesRecentes = (alertes ?? []).filter((a) => !a.resolue).slice(0, 5);

  return (
    <div className="flex-1 flex flex-col">
      <main className="flex-1 px-8 py-6 flex flex-col gap-6">
        {error && (
          <div className="bg-perime-light border border-perime/20 text-perime text-sm rounded-xl p-4">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <MetricCard icon={Package}       value={data?.totalLots ?? '–'}     label="Total lots"      tone="default"  />
          <MetricCard icon={AlertTriangle} value={data?.totalAlertes ?? '–'}  label="Alertes actives" tone={data?.totalAlertes > 0 ? 'alerte' : 'conforme'} />
          <MetricCard icon={Globe2}        value={data?.paysConnectes ?? '–'} label="Pays connectes"  tone="conforme" />
        </div>

        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-bold text-ink">Statut par pays</h2>
            <Link to="/countries" className="text-sm text-coffee hover:underline flex items-center gap-1">
              Voir tous les pays <ArrowRight size={14} />
            </Link>
          </div>

          {loading && <p className="text-ink-muted text-sm">Chargement...</p>}

          <div className="grid grid-cols-3 gap-4">
            {data?.pays?.map((p) => <CountryCard key={p.code} pays={p} />)}
          </div>
        </section>

        <div className="grid grid-cols-3 gap-4">
          {/* Tous les lots existants */}
          <section className="col-span-2 bg-surface border border-border rounded-xl shadow-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-semibold">Tous les lots existants</h3>
              <span className="text-xs font-medium text-ink-muted bg-bg border border-border px-2.5 py-1 rounded-full">
                {lotsAffiches.length} lots
              </span>
            </div>

            <div className="relative mb-4">
              <Search size={16} strokeWidth={1.5} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
              <input
                type="text"
                placeholder="Rechercher un lot..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="input pl-9 w-full"
              />
            </div>

            <table className="w-full text-sm">
              <thead>
                <tr className="text-left border-b border-border">
                  {['Lot', 'Pays', 'Exploitation', 'Entrepot', 'Stockage', 'Statut', 'Quantite (kg)'].map((h) => (
                    <th key={h} className="py-2.5 text-xs font-semibold text-ink-muted uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {lotsAffiches.map((lot) => (
                  <tr key={lot.id ?? lot.codeLot} className="border-b border-border last:border-0 hover:bg-beige/40 transition-colors">
                    <td className="py-3">
                      <Link to={`/lots/${lot.codeLot}`} className="text-coffee hover:underline font-semibold">
                        {lot.codeLot}
                      </Link>
                    </td>
                    <td className="py-3">{lot.pays}</td>
                    <td className="py-3 text-ink-muted">{lot.exploitation}</td>
                    <td className="py-3">{lot.entrepot}</td>
                    <td className="py-3 text-ink-muted">{formatDate(lot.dateStockage)}</td>
                    <td className="py-3"><StatusBadge statut={lot.statut} /></td>
                    <td className="py-3 text-right font-medium">{Number(lot.quantiteKg).toFixed(2)}</td>
                  </tr>
                ))}
                {!loadingLots && lotsAffiches.length === 0 && (
                  <tr><td colSpan={7} className="py-10 text-center text-ink-muted">Aucun lot disponible.</td></tr>
                )}
                {loadingLots && (
                  <tr><td colSpan={7} className="py-10 text-center text-ink-muted">Chargement...</td></tr>
                )}
              </tbody>
            </table>
          </section>

          {/* Alertes recentes */}
          <section className="bg-surface border border-border rounded-xl shadow-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-semibold">Alertes recentes</h3>
              <Link to="/alerts" className="text-xs text-coffee hover:underline flex items-center gap-1">
                Voir tout <ArrowRight size={12} />
              </Link>
            </div>

            {loadingAlertes && <p className="text-ink-muted text-sm">Chargement...</p>}

            <div className="flex flex-col gap-3">
              {alertesRecentes.map((a) => {
                const Icon = ALERT_TYPE_ICONS[a.typeAlerte] ?? AlertTriangle;
                return (
                  <Link key={a.id} to={`/lots/${a.codeLot}`}
                    className="flex items-start gap-3 p-3 rounded-lg border border-border hover:bg-beige/40 transition-colors">
                    <span className="w-8 h-8 rounded-lg bg-alerte-light flex items-center justify-center flex-shrink-0">
                      <Icon size={16} strokeWidth={1.8} className="text-alerte" />
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="text-sm font-semibold truncate">{a.codeLot}</p>
                        <span className="text-xs text-ink-muted">· {ALERT_TYPE_LABELS[a.typeAlerte]}</span>
                      </div>
                      <p className="text-xs text-ink-muted line-clamp-2 mt-0.5">{a.message}</p>
                      <p className="text-[11px] text-ink-muted mt-1">{formatDateTime(a.dateCreation)}</p>
                    </div>
                  </Link>
                );
              })}
              {!loadingAlertes && alertesRecentes.length === 0 && (
                <p className="text-sm text-ink-muted text-center py-6">Aucune alerte active</p>
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
