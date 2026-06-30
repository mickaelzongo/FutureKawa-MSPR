import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw, Loader2, Bell, Thermometer, Droplets, Clock, AlertTriangle } from 'lucide-react';
import { fetchAlerts, fetchAlertCounters } from '../services/alertService.js';
import { getDashboard } from '../api/api.js';
import { usePolling } from '../hooks/usePolling.js';
import { usePageTitleContext } from '../hooks/usePageTitle.jsx';

const TYPE_ICONS = { TEMPERATURE: Thermometer, HUMIDITE: Droplets, PEREMPTION: Clock };

/**
 * Barre superieure : titre de la page courante + date (lus depuis
 * le contexte PageTitle, mis a jour par chaque page via usePageTitle),
 * statut de connexion, bouton de synchronisation, et cloche de
 * notifications avec dropdown des dernieres alertes actives.
 */
export default function TopBar() {
  const { title, subtitle } = usePageTitleContext();
  const [enLigne, setEnLigne] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [nbAlertes, setNbAlertes] = useState(0);
  const [dernieresAlertes, setDernieresAlertes] = useState([]);
  const [ouvert, setOuvert] = useState(false);
  const menuRef = useRef(null);

  const today = new Date().toLocaleDateString('fr-FR', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });

  usePolling(() => {
    fetchAlertCounters().then((c) => setNbAlertes(c.alertesActives ?? 0)).catch(() => {});
    fetchAlerts().then((a) => setDernieresAlertes(a.filter((x) => !x.resolue).slice(0, 5))).catch(() => {});
  }, 30000);

  useEffect(() => {
    const onClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setOuvert(false);
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const handleSync = async () => {
    setSyncing(true);
    try {
      await getDashboard();
      setEnLigne(true);
    } catch {
      setEnLigne(false);
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="flex items-center justify-between gap-3 px-8 py-4 border-b border-border bg-surface">
      <div>
        <h1 className="font-display text-xl font-bold text-ink">{title}</h1>
        <p className="text-sm text-ink-muted mt-0.5 capitalize">{subtitle ?? today}</p>
      </div>

      <div className="flex items-center gap-3 flex-shrink-0">
        <span className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border ${
          enLigne ? 'text-conforme bg-conforme-light border-conforme/20' : 'text-perime bg-perime-light border-perime/20'
        }`}>
          <span className={`w-1.5 h-1.5 rounded-full ${enLigne ? 'bg-conforme' : 'bg-perime'}`} />
          {enLigne ? 'En ligne' : 'Hors ligne'}
        </span>

        <button onClick={handleSync} disabled={syncing}
          className="flex items-center gap-1.5 text-sm font-semibold border border-border bg-surface px-3 py-1.5 rounded-lg hover:bg-beige transition-colors disabled:opacity-60">
          {syncing ? <Loader2 size={15} className="animate-spin" /> : <RefreshCw size={15} />}
          Sync
        </button>

        <div className="relative" ref={menuRef}>
          <button onClick={() => setOuvert((o) => !o)}
            className={`relative p-2 rounded-lg transition-colors ${
              ouvert ? 'bg-alerte-light text-alerte' : 'text-ink-muted hover:bg-beige'
            }`} aria-label="Notifications">
            <Bell size={19} strokeWidth={1.8} />
            {nbAlertes > 0 && (
              <span className="absolute top-0.5 right-0.5 bg-perime text-white text-[10px] font-bold rounded-full min-w-[16px] h-4 px-1 flex items-center justify-center">
                {nbAlertes > 9 ? '9+' : nbAlertes}
              </span>
            )}
          </button>

          {ouvert && (
            <div className="absolute right-0 mt-2 w-80 bg-surface border border-border rounded-xl shadow-lg z-50">
              <div className="flex items-center justify-between px-4 py-3 border-b border-border">
                <h3 className="font-display text-sm font-semibold">Notifications</h3>
                {nbAlertes > 0 && (
                  <span className="text-xs font-semibold text-perime bg-perime-light px-2 py-0.5 rounded-full">
                    {nbAlertes} active{nbAlertes > 1 ? 's' : ''}
                  </span>
                )}
              </div>
              <div className="max-h-80 overflow-y-auto">
                {dernieresAlertes.length === 0 ? (
                  <p className="text-sm text-ink-muted text-center py-6">Aucune alerte active</p>
                ) : (
                  dernieresAlertes.map((a) => {
                    const Icon = TYPE_ICONS[a.typeAlerte] ?? AlertTriangle;
                    return (
                      <Link key={a.id} to={`/lots/${a.codeLot}`} onClick={() => setOuvert(false)}
                        className="flex items-start gap-3 px-4 py-3 border-b border-border last:border-0 hover:bg-beige transition-colors">
                        <span className="w-8 h-8 rounded-lg bg-alerte-light flex items-center justify-center flex-shrink-0 mt-0.5">
                          <Icon size={16} strokeWidth={1.8} className="text-alerte" />
                        </span>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{a.codeLot}</p>
                          <p className="text-xs text-ink-muted line-clamp-2">{a.message}</p>
                        </div>
                      </Link>
                    );
                  })
                )}
              </div>
              <Link to="/alerts" onClick={() => setOuvert(false)}
                className="block text-center text-xs font-semibold text-coffee hover:underline px-4 py-3 border-t border-border">
                Voir toutes les alertes
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
