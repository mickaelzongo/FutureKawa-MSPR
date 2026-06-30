import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Globe2, Package, ListOrdered,
  AlertTriangle, History, BarChart3, Coffee, Cpu, Settings,
} from 'lucide-react';
import { useState } from 'react';
import { usePolling } from '../hooks/usePolling.js';
import { fetchAlertCounters } from '../services/alertService.js';

const NAV_ITEMS = [
  { to: '/',            label: 'Dashboard',   icon: LayoutDashboard },
  { to: '/countries',   label: 'Pays',        icon: Globe2 },
  { to: '/lots',        label: 'Lots',        icon: Package },
  { to: '/priority',    label: 'Prioritaires',icon: ListOrdered },
  { to: '/alerts',      label: 'Alertes',     icon: AlertTriangle, badge: true },
  { to: '/timeline',    label: 'Timeline',    icon: History },
  { to: '/comparison',  label: 'Comparaison', icon: BarChart3 },
  { to: '/capteur',     label: 'Capteur',     icon: Cpu },
  { to: '/parametres',  label: 'Parametres',  icon: Settings },
];

/**
 * Navigation laterale principale, fond vert cafe fonce (palette
 * imposee par le cahier des charges). Badge rouge sur Alertes
 * synchronise avec le compteur d'alertes actives.
 */
export default function Navbar() {
  const [nbAlertes, setNbAlertes] = useState(0);

  usePolling(() => {
    fetchAlertCounters().then((c) => setNbAlertes(c.alertesActives ?? 0)).catch(() => {});
  }, 30000);

  return (
    <aside className="w-60 shrink-0 bg-brown text-white flex flex-col h-screen sticky top-0">
      <div className="flex items-center gap-3 px-6 py-6 border-b border-white/10">
        <div className="w-9 h-9 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
          <Coffee size={18} strokeWidth={2} className="text-alerte" />
        </div>
        <div>
          <h1 className="font-display text-base font-bold leading-tight">FutureKawa</h1>
          <p className="text-[11px] text-white/55">Supervision IoT multi-pays</p>
        </div>
      </div>

      <nav className="flex-1 py-4 px-3">
        {NAV_ITEMS.map(({ to, label, icon: Icon, badge }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              [
                'flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-sm font-medium mb-1 transition-colors',
                isActive ? 'bg-white/15 text-white' : 'text-white/70 hover:text-white hover:bg-white/10',
              ].join(' ')
            }
          >
            {({ isActive }) => (
              <>
                <span className="flex items-center gap-3">
                  <Icon size={18} strokeWidth={1.8} className={isActive ? 'text-alerte' : ''} />
                  {label}
                </span>
                {badge && nbAlertes > 0 && (
                  <span className="bg-perime text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] px-1 flex items-center justify-center">
                    {nbAlertes > 9 ? '9+' : nbAlertes}
                  </span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="px-6 py-4 border-t border-white/10">
        <p className="flex items-center gap-2 text-xs text-white/60 mb-1">
          <span className="w-1.5 h-1.5 rounded-full bg-conforme inline-block" />
          Connecte · API disponible
        </p>
        <p className="text-[11px] text-white/35">FutureKawa v2.0.0</p>
      </div>
    </aside>
  );
}
