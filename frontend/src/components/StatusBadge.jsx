import { getStatusStyle } from '../utils/statusUtils.js';

/** Badge de statut (CONFORME / ALERTE / PERIME), couleur semantique uniquement. */
export default function StatusBadge({ statut }) {
  const style = getStatusStyle(statut);
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${style.bg} ${style.text}`}>
      {style.label}
    </span>
  );
}
