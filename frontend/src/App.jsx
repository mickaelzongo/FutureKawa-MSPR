import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import TopBar from './components/TopBar.jsx';
import { PageTitleProvider } from './hooks/usePageTitle.jsx';

import Dashboard from './pages/Dashboard.jsx';
import Countries from './pages/Countries.jsx';
import CountryDetails from './pages/CountryDetails.jsx';
import Lots from './pages/Lots.jsx';
import PriorityLots from './pages/PriorityLots.jsx';
import Alerts from './pages/Alerts.jsx';
import Timeline from './pages/Timeline.jsx';
import Comparison from './pages/Comparison.jsx';
import LotDetails from './pages/LotDetails.jsx';
import Capteur from './pages/Capteur.jsx';
import Parametres from './pages/Parametres.jsx';

/**
 * Racine de l'application FutureKawa : Navbar fixe + TopBar (titre
 * dynamique via PageTitleProvider) + 11 pages routees.
 */
export default function App() {
  return (
    <PageTitleProvider>
      <div className="flex h-screen overflow-hidden bg-bg">
        <Navbar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <TopBar />
          <div className="flex-1 overflow-y-auto">
            <Routes>
              <Route path="/"               element={<Dashboard />} />
              <Route path="/countries"       element={<Countries />} />
              <Route path="/countries/:code" element={<CountryDetails />} />
              <Route path="/lots"            element={<Lots />} />
              <Route path="/lots/:codeLot"   element={<LotDetails />} />
              <Route path="/priority"        element={<PriorityLots />} />
              <Route path="/alerts"          element={<Alerts />} />
              <Route path="/timeline"        element={<Timeline />} />
              <Route path="/comparison"      element={<Comparison />} />
              <Route path="/capteur"         element={<Capteur />} />
              <Route path="/parametres"      element={<Parametres />} />
            </Routes>
          </div>
        </div>
      </div>
    </PageTitleProvider>
  );
}
