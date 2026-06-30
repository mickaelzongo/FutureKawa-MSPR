import { Globe2 } from 'lucide-react';
import CountryCard from '../components/CountryCard.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { usePageTitle } from '../hooks/usePageTitle.jsx';
import { fetchCountryList } from '../services/countryService.js';

/** Page Countries — liste des 3 pays avec leur statut consolide. */
export default function Countries() {
  usePageTitle('Pays', 'Bresil, Equateur, Colombie');
  const { data: pays, loading, error } = useFetch(fetchCountryList, []);

  const totalLots    = (pays ?? []).reduce((s, p) => s + (p.nombreLots    ?? 0), 0);
  const totalAlertes = (pays ?? []).reduce((s, p) => s + (p.nombreAlertes ?? 0), 0);
  const enLigne      = (pays ?? []).filter((p) => p.enLigne).length;

  return (
    <div className="flex-1 flex flex-col">
      <main className="flex-1 px-8 py-6 flex flex-col gap-6">
        {error && (
          <div className="bg-perime-light border border-perime/20 text-perime text-sm rounded-xl p-4">
            {error}
          </div>
        )}

        {/* Résumé global */}
        {!loading && pays && (
          <div className="bg-surface border border-border rounded-xl shadow-card px-6 py-4 flex items-center gap-8">
            <span className="flex items-center gap-2 text-sm">
              <Globe2 size={16} className="text-coffee" />
              <span className="font-semibold text-ink">{enLigne}</span>
              <span className="text-ink-muted">/ {pays.length} pays connectes</span>
            </span>
            <span className="w-px h-4 bg-border" />
            <span className="text-sm">
              <span className="font-semibold text-ink">{totalLots}</span>
              <span className="text-ink-muted ml-1">lots en stock</span>
            </span>
            <span className="w-px h-4 bg-border" />
            <span className="text-sm">
              <span className={`font-semibold ${totalAlertes > 0 ? 'text-alerte' : 'text-conforme'}`}>
                {totalAlertes}
              </span>
              <span className="text-ink-muted ml-1">alerte{totalAlertes > 1 ? 's' : ''} active{totalAlertes > 1 ? 's' : ''}</span>
            </span>
          </div>
        )}

        {loading && <p className="text-ink-muted text-sm">Chargement...</p>}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {pays?.map((p) => <CountryCard key={p.code} pays={p} />)}
        </div>
      </main>
    </div>
  );
}
