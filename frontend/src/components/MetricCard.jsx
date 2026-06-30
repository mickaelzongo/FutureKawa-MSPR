/**
 * Carte de metrique chiffree (icone + valeur + label), utilisee
 * sur le Dashboard et les pages de detail pays pour les totaux
 * (lots, alertes, temperature moyenne, humidite moyenne).
 */
export default function MetricCard({ icon: Icon, value, label, tone = 'default' }) {
  const tones = {
    default:  { bg: 'bg-beige',         icon: 'text-brown' },
    conforme: { bg: 'bg-conforme-light', icon: 'text-conforme' },
    alerte:   { bg: 'bg-alerte-light',   icon: 'text-alerte' },
    perime:   { bg: 'bg-perime-light',   icon: 'text-perime' },
  };
  const t = tones[tone] ?? tones.default;

  return (
    <div className="bg-surface border border-border rounded-xl shadow-card p-5 flex flex-col gap-3">
      <div className={`w-11 h-11 rounded-lg ${t.bg} flex items-center justify-center`}>
        {Icon && <Icon size={22} strokeWidth={1.8} className={t.icon} />}
      </div>
      <div>
        <p className="font-display text-3xl font-bold text-ink">{value ?? '–'}</p>
        <p className="text-sm text-ink-muted mt-0.5">{label}</p>
      </div>
    </div>
  );
}
