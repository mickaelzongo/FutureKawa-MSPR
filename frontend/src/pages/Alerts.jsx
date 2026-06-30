import { useState } from 'react';
import { RefreshCw, Search, Check, Loader2, AlertTriangle, Thermometer, Droplets, Clock } from 'lucide-react';
import MetricCard from '../components/MetricCard.jsx';
import Toast from '../components/Toast.jsx';
import { Link, useSearchParams } from 'react-router-dom';
import { useFetch } from '../hooks/useFetch.js';
import { useToast } from '../hooks/useToast.js';
import { usePageTitle } from '../hooks/usePageTitle.jsx';
import { fetchAlerts, fetchAlertCounters, markAlertResolved } from '../services/alertService.js';
import { ALERT_TYPE_LABELS } from '../utils/statusUtils.js';
import { formatDateTime } from '../utils/formatters.js';
import { COUNTRIES } from '../data/countries.js';

const TYPE_ICONS = { TEMPERATURE: Thermometer, HUMIDITE: Droplets, PEREMPTION: Clock };

/**
 * Page Alerts — section "5. Alertes automatiques" du cahier des
 * charges : compteurs par type, filtres dedies, tableau dense avec
 * resolution en un clic.
 */
export default function Alerts() {
  usePageTitle("Centre d'Alertes", 'Temperature, humidite, peremption');
  const [searchParams] = useSearchParams();
  const [filtrePays, setFiltrePays] = useState(searchParams.get('pays') ?? '');
  const [filtreType, setFiltreType] = useState('');
  const [filtreResolue, setFiltreResolue] = useState('false');
  const [search, setSearch] = useState('');
  const { data: alertes, loading, error, reload } = useFetch(() => fetchAlerts(filtrePays || undefined), [filtrePays]);
  const { data: compteurs, reload: reloadCompteurs } = useFetch(fetchAlertCounters, []);
  const [resolvingId, setResolvingId] = useState(null);
  const { toast, showToast, closeToast } = useToast();

  const alertesFiltrees = (alertes ?? []).filter((a) => {
    if (filtreType && a.typeAlerte !== filtreType) return false;
    if (filtreResolue === 'true' && !a.resolue) return false;
    if (filtreResolue === 'false' && a.resolue) return false;
    if (search && !a.codeLot.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const handleResolve = async (alerte) => {
    setResolvingId(alerte.id);
    try {
      await markAlertResolved(alerte.codePays, alerte.id);
      showToast(`Alerte ${alerte.codeLot} resolue avec succes.`);
      reload();
      reloadCompteurs();
    } catch {
      showToast("Impossible de resoudre cette alerte.", 'error');
    } finally {
      setResolvingId(null);
    }
  };

  const handleRefresh = () => { reload(); reloadCompteurs(); };

  return (
    <div className="flex-1 flex flex-col">
      {toast && <Toast message={toast.text} type={toast.type} onClose={closeToast} />}

      <div className="flex items-center justify-end px-8 pt-6 pb-4">
        <button onClick={handleRefresh}
          className="flex items-center gap-2 bg-coffee text-white px-4 py-2.5 rounded-lg text-sm font-semibold hover:bg-coffee-dark transition-colors h-fit">
          <RefreshCw size={16} /> Verifier maintenant
        </button>
      </div>

      <main className="flex-1 px-8 pb-8 pt-0 flex flex-col gap-5">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard icon={AlertTriangle} value={compteurs?.alertesActives ?? '–'} label="Alertes actives" tone={compteurs?.alertesActives > 0 ? 'alerte' : 'conforme'} />
          <MetricCard icon={Thermometer}   value={compteurs?.temperature ?? '–'}    label="Temperature" />
          <MetricCard icon={Droplets}      value={compteurs?.humidite ?? '–'}       label="Humidite" />
          <MetricCard icon={Clock}         value={compteurs?.peremption ?? '–'}     label="Peremption" />
        </div>

        <div className="bg-surface border border-border rounded-xl p-4 flex items-center gap-3 flex-wrap">
          <span className="text-sm text-ink-muted font-medium">Filtres :</span>
          <select value={filtrePays} onChange={(e) => setFiltrePays(e.target.value)} className="input w-40">
            <option value="">Tous les pays</option>
            {COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.nom}</option>)}
          </select>
          <select value={filtreType} onChange={(e) => setFiltreType(e.target.value)} className="input w-40">
            <option value="">Tous les types</option>
            <option value="TEMPERATURE">Temperature</option>
            <option value="HUMIDITE">Humidite</option>
            <option value="PEREMPTION">Peremption</option>
          </select>
          <select value={filtreResolue} onChange={(e) => setFiltreResolue(e.target.value)} className="input w-40">
            <option value="false">Non resolues</option>
            <option value="true">Resolues</option>
            <option value="">Toutes</option>
          </select>
        </div>

        <section className="bg-surface border border-border rounded-xl shadow-card p-5">
          <div className="relative mb-4">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
            <input type="text" placeholder="Rechercher un lot..." value={search}
              onChange={(e) => setSearch(e.target.value)} className="input pl-9 w-full" />
          </div>

          {error && <p className="text-perime text-sm mb-3">{error}</p>}

          <table className="w-full text-sm">
            <thead>
              <tr className="text-left border-b border-border">
                {['Lot', 'Type', 'Message', 'Date', 'Pays', 'Statut', ''].map((h) => (
                  <th key={h} className="py-2.5 text-xs font-semibold text-ink-muted uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {alertesFiltrees.map((a) => {
                const Icon = TYPE_ICONS[a.typeAlerte] ?? AlertTriangle;
                return (
                  <tr key={a.id} className="border-b border-border last:border-0 hover:bg-beige/40 transition-colors">
                    <td className="py-3">
                      <Link to={`/lots/${a.codeLot}`} className="text-coffee hover:underline font-semibold">{a.codeLot}</Link>
                    </td>
                    <td className="py-3">
                      <span className="inline-flex items-center gap-1.5 text-ink-muted">
                        <Icon size={14} /> {ALERT_TYPE_LABELS[a.typeAlerte]}
                      </span>
                    </td>
                    <td className="py-3 max-w-xs text-ink-muted truncate">{a.message}</td>
                    <td className="py-3 whitespace-nowrap text-ink-muted text-xs">{formatDateTime(a.dateCreation)}</td>
                    <td className="py-3">{a.pays}</td>
                    <td className="py-3">
                      {a.resolue
                        ? <span className="text-xs font-semibold text-conforme bg-conforme-light px-2.5 py-1 rounded-full">Resolue</span>
                        : <span className="text-xs font-semibold text-alerte bg-alerte-light px-2.5 py-1 rounded-full">Active</span>}
                    </td>
                    <td className="py-3 text-right">
                      {!a.resolue && (
                        <button onClick={() => handleResolve(a)} disabled={resolvingId === a.id}
                          className="flex items-center gap-1 text-xs font-semibold text-coffee hover:text-coffee-dark disabled:opacity-50 ml-auto">
                          {resolvingId === a.id ? <Loader2 size={13} className="animate-spin" /> : <Check size={13} />}
                          Resoudre
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
              {!loading && alertesFiltrees.length === 0 && (
                <tr><td colSpan={7} className="py-10 text-center text-ink-muted">Aucune alerte ne correspond a ces criteres.</td></tr>
              )}
              {loading && <tr><td colSpan={7} className="py-10 text-center text-ink-muted">Chargement...</td></tr>}
            </tbody>
          </table>
        </section>
      </main>
    </div>
  );
}
