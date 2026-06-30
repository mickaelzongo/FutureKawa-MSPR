import { useParams, Link } from 'react-router-dom';
import { Package, AlertTriangle, Thermometer, Droplets, ArrowLeft, MapPin } from 'lucide-react';
import MetricCard from '../components/MetricCard.jsx';
import LotCard from '../components/LotCard.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { usePageTitle } from '../hooks/usePageTitle.jsx';
import { fetchCountryDetail } from '../services/countryService.js';
import { getCountryByCode } from '../data/countries.js';
import { formatValue } from '../utils/formatters.js';

/**
 * Page CountryDetails — section "2. Detail pays" du cahier des
 * charges : exploitation, entrepots, liste des lots, mesures, alertes.
 */
export default function CountryDetails() {
  const { code } = useParams();
  const meta = getCountryByCode(code);
  usePageTitle(meta?.nom ?? code, 'Detail du pays');
  const { data, loading, error } = useFetch(() => fetchCountryDetail(code), [code]);

  return (
    <div className="flex-1 flex flex-col">
      <main className="flex-1 px-8 py-6 flex flex-col gap-6">
        <Link to="/countries" className="flex items-center gap-1.5 text-sm text-ink-muted hover:text-coffee w-fit">
          <ArrowLeft size={15} /> Retour aux pays
        </Link>

        {error && (
          <div className="bg-perime-light border border-perime/20 text-perime text-sm rounded-xl p-4">
            Impossible de contacter le backend {meta?.nom ?? code}.
          </div>
        )}
        {loading && <p className="text-ink-muted text-sm">Chargement...</p>}

        {data && (
          <>
            <div className="flex items-center gap-3">
              <span className="text-4xl">{meta?.drapeau}</span>
              <div>
                <h2 className="font-display text-2xl font-bold text-ink flex items-center gap-2">
                  <MapPin size={18} className="text-coffee" /> {data.pays}
                </h2>
                <p className="text-sm text-ink-muted">
                  Seuils : {meta?.temperatureIdeale}°C ±{meta?.toleranceTemperature}°C · {meta?.humiditeIdeale}% ±{meta?.toleranceHumidite}%
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <MetricCard icon={Package}       value={data.totalLots}      label="Total lots" />
              <MetricCard icon={AlertTriangle} value={data.alertesActives} label="Alertes actives" tone={data.alertesActives > 0 ? 'alerte' : 'conforme'} />
              <MetricCard icon={Thermometer}   value={formatValue(data.temperatureMoyenne, '°C')} label="Temperature moy." />
              <MetricCard icon={Droplets}      value={formatValue(data.humiditeMoyenne, '%')}     label="Humidite moy." />
            </div>

            <section>
              <h3 className="font-display text-lg font-bold text-ink mb-4">Lots ({data.lots?.length ?? 0})</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {data.lots?.map((lot) => <LotCard key={lot.codeLot} lot={lot} />)}
                {data.lots?.length === 0 && <p className="text-sm text-ink-muted">Aucun lot pour ce pays.</p>}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
