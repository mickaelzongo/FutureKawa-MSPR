/** En-tete de page simple : titre + sous-titre + date du jour. */
export default function Header({ title, subtitle }) {
  const today = new Date().toLocaleDateString('fr-FR', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });

  return (
    <div className="px-8 pt-6 pb-2">
      <h1 className="font-display text-2xl font-bold text-ink">{title}</h1>
      <p className="text-sm text-ink-muted mt-1 capitalize">{subtitle ?? today}</p>
    </div>
  );
}
