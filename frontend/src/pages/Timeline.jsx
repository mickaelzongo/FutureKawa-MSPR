import { useState } from 'react';
import TimelineCard from '../components/TimelineCard.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { usePageTitle } from '../hooks/usePageTitle.jsx';
import { fetchTimeline, groupByDay } from '../services/timelineService.js';
import { COUNTRIES } from '../data/countries.js';

/**
 * Page Timeline — section "6. Timeline" du cahier des charges :
 * mesure recue, lot cree, alerte creee, alerte resolue, groupes par jour.
 */
export default function Timeline() {
  usePageTitle('Timeline', 'Historique des evenements');
  const [filtrePays, setFiltrePays] = useState('');
  const { data: evenements, loading, error } = useFetch(() => fetchTimeline(filtrePays || undefined), [filtrePays]);

  const groupes = evenements ? groupByDay(evenements) : {};

  return (
    <div className="flex-1 flex flex-col">
      <main className="flex-1 px-8 py-6 flex flex-col gap-6">
        <select value={filtrePays} onChange={(e) => setFiltrePays(e.target.value)}
          className="border border-border rounded-lg px-3 py-2.5 text-sm bg-surface w-fit">
          <option value="">Tous les pays</option>
          {COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.nom}</option>)}
        </select>

        {error && <p className="text-perime text-sm">{error}</p>}
        {loading && <p className="text-ink-muted text-sm">Chargement...</p>}

        {Object.entries(groupes).map(([jour, evs]) => (
          <section key={jour}>
            <h3 className="text-xs font-semibold text-ink-muted uppercase tracking-wide mb-3 capitalize">{jour}</h3>
            <div className="bg-surface border border-border rounded-xl p-5">
              {evs.map((ev, i) => <TimelineCard key={ev.id ?? i} evenement={ev} />)}
            </div>
          </section>
        ))}

        {!loading && evenements?.length === 0 && (
          <p className="text-sm text-ink-muted">Aucun evenement pour le moment.</p>
        )}
      </main>
    </div>
  );
}
