import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useFetch } from '../hooks/useFetch.js';
import { usePageTitle } from '../hooks/usePageTitle.jsx';
import { fetchCountryList } from '../services/countryService.js';
import { formatValue } from '../utils/formatters.js';

/**
 * Page Comparison — comparaison des 3 pays entre eux (lots, alertes,
 * temperature/humidite moyennes), nommee explicitement dans le
 * cahier des charges sans description detaillee ailleurs : on
 * couvre les axes de comparaison les plus pertinents pour un
 * responsable qualite multi-sites.
 */
export default function Comparison() {
  usePageTitle('Comparaison', 'Bresil vs Equateur vs Colombie');
  const { data: pays, loading, error } = useFetch(fetchCountryList, []);

  const chartData = (pays ?? []).map((p) => ({
    nom: p.pays,
    lots: p.nombreLots,
    alertes: p.nombreAlertes,
  }));

  return (
    <div className="flex-1 flex flex-col">
      <main className="flex-1 px-8 py-6 flex flex-col gap-6">
        {error && <p className="text-perime text-sm">{error}</p>}
        {loading && <p className="text-ink-muted text-sm">Chargement...</p>}

        {pays && (
          <>
            <div className="bg-surface border border-border rounded-xl shadow-card p-6">
              <h3 className="font-display text-lg font-semibold mb-4">Lots et alertes par pays</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E1D8" />
                  <XAxis dataKey="nom" tick={{ fontSize: 12, fill: '#6B7280' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#6B7280' }} />
                  <Tooltip contentStyle={{ borderRadius: 8, borderColor: '#E5E1D8', fontSize: 13 }} />
                  <Legend wrapperStyle={{ fontSize: 13 }} />
                  <Bar dataKey="lots" name="Lots" fill="#4F7942" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="alertes" name="Alertes" fill="#B5651D" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-surface border border-border rounded-xl shadow-card overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left bg-beige">
                    {['Pays', 'Lots', 'Alertes', 'Temp. moy.', 'Humidite moy.', 'Statut'].map((h) => (
                      <th key={h} className="px-5 py-3 text-xs font-semibold text-ink-muted uppercase">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {pays.map((p) => (
                    <tr key={p.code} className="border-t border-border">
                      <td className="px-5 py-3 font-medium">{p.pays}</td>
                      <td className="px-5 py-3">{p.nombreLots}</td>
                      <td className="px-5 py-3">{p.nombreAlertes}</td>
                      <td className="px-5 py-3">{formatValue(p.temperatureMoyenne, '°C')}</td>
                      <td className="px-5 py-3">{formatValue(p.humiditeMoyenne, '%')}</td>
                      <td className="px-5 py-3">{p.enLigne ? 'En ligne' : 'Hors ligne'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
