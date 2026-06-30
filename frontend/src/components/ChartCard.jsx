import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';

/**
 * Carte contenant une courbe temperature/humidite (Recharts), pour
 * l'historique d'un lot (page LotDetails). Deux axes Y independants
 * car temperature et humidite ont des echelles tres differentes.
 */
export default function ChartCard({ title, data, subtitle }) {
  return (
    <div className="bg-surface border border-border rounded-xl shadow-card p-6">
      <h3 className="font-display text-lg font-semibold text-ink">{title}</h3>
      {subtitle && <p className="text-sm text-ink-muted mt-0.5 mb-4">{subtitle}</p>}

      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E5E1D8" />
          <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#6B7280' }} />
          <YAxis yAxisId="temp" tick={{ fontSize: 11, fill: '#6B7280' }} label={{ value: '°C', position: 'insideTopLeft', fontSize: 11 }} />
          <YAxis yAxisId="hum" orientation="right" tick={{ fontSize: 11, fill: '#6B7280' }} label={{ value: '%', position: 'insideTopRight', fontSize: 11 }} />
          <Tooltip contentStyle={{ borderRadius: 8, borderColor: '#E5E1D8', fontSize: 13 }} />
          <Legend wrapperStyle={{ fontSize: 13 }} />
          <Line yAxisId="temp" type="monotone" dataKey="temperature" name="Temperature (°C)" stroke="#2E7D32" strokeWidth={2} dot={false} />
          <Line yAxisId="hum"  type="monotone" dataKey="humidite"    name="Humidite (%)"     stroke="#5D4037" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
