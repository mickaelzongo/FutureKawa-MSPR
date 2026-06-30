import { useEffect } from 'react';
import { CheckCircle2, XCircle, X } from 'lucide-react';

/**
 * Notification temporaire en haut a droite de l'ecran, fermee
 * automatiquement apres 4 secondes ou au clic sur X. Utilisee pour
 * confirmer les actions (creation/modification/suppression de lot,
 * envoi de mesure, resolution d'alerte).
 */
export default function Toast({ message, type = 'success', onClose }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const styles = {
    success: 'bg-conforme-light border-conforme/30 text-conforme',
    error:   'bg-perime-light border-perime/30 text-perime',
  };
  const Icon = type === 'success' ? CheckCircle2 : XCircle;

  return (
    <div className={`fixed top-5 right-5 z-[100] flex items-center gap-3 px-4 py-3 rounded-xl border shadow-lg text-sm font-medium max-w-sm ${styles[type]}`}>
      <Icon size={18} strokeWidth={1.8} className="flex-shrink-0" />
      <span className="flex-1">{message}</span>
      <button onClick={onClose} className="flex-shrink-0 opacity-60 hover:opacity-100">
        <X size={16} strokeWidth={2} />
      </button>
    </div>
  );
}
