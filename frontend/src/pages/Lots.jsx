import { useState, useEffect, useCallback } from 'react';
import { Plus, Search, Loader2, Package, Pencil, Trash2 } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import StatusBadge from '../components/StatusBadge.jsx';
import Toast from '../components/Toast.jsx';
import { useToast } from '../hooks/useToast.js';
import { usePageTitle } from '../hooks/usePageTitle.jsx';
import { fetchAllLots, submitNewLot, editLot, removeLot } from '../services/lotService.js';
import { COUNTRIES } from '../data/countries.js';
import { formatDate } from '../utils/formatters.js';

const FORM_VIDE = {
  pays: 'brazil', codeLot: '', exploitation: '', entrepot: '',
  quantiteKg: '2500', qualite: '', dateStockage: new Date().toISOString().slice(0, 10),
};

function codePaysDe(nomOuCode) {
  const found = COUNTRIES.find((c) => c.code === nomOuCode || c.nom === nomOuCode);
  return found ? found.code : nomOuCode;
}

/**
 * Page Lots — section "3. Gestion FIFO" du cahier des charges,
 * avec CRUD complet (creer, modifier, supprimer) et notifications
 * toast sur chaque action.
 *
 * Gestion d'etat directe (sans le hook generique useFetch) pour
 * garantir que le tableau reflete immediatement chaque modification :
 * apres un PUT/DELETE/POST reussi, on recharge explicitement la
 * liste ET on met a jour le state local en parallele (double
 * securite contre tout probleme de cache HTTP ou de timing React).
 */
export default function Lots() {
  usePageTitle('Gestion des Lots');

  const [searchParams] = useSearchParams();
  const [filtrePays, setFiltrePays] = useState(searchParams.get('pays') ?? '');
  const [lots, setLots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const { toast, showToast, closeToast } = useToast();

  const [modal, setModal] = useState(false);
  const [editModal, setEditModal] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState(FORM_VIDE);
  const [submitting, setSubmitting] = useState(false);

  const chargerLots = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAllLots(filtrePays || undefined);
      setLots(data);
    } catch (err) {
      setError(err.message || 'Impossible de contacter le backend.');
    } finally {
      setLoading(false);
    }
  }, [filtrePays]);

  useEffect(() => {
    chargerLots();
  }, [chargerLots]);

  const lotsAffiches = lots.filter((l) => l.codeLot.toLowerCase().includes(search.toLowerCase()));

  const handleCreer = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await submitNewLot(form.pays, {
        codeLot: form.codeLot,
        exploitation: form.exploitation || undefined,
        entrepot: form.entrepot,
        quantiteKg: Number(form.quantiteKg),
        qualite: form.qualite,
        dateStockage: form.dateStockage,
      });
      setModal(false);
      setForm(FORM_VIDE);
      showToast(`Lot ${form.codeLot} cree avec succes.`);
      await chargerLots();
    } catch {
      showToast('Impossible de creer ce lot.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const ouvrirEdition = (lot) => {
    setEditModal({
      id: lot.id, pays: lot.pays,
      codeLot: lot.codeLot,
      exploitation: lot.exploitation === 'Non specifie' ? '' : lot.exploitation,
      entrepot: lot.entrepot,
      quantiteKg: String(lot.quantiteKg),
      qualite: lot.qualite,
      dateStockage: lot.dateStockage,
    });
  };

  const handleModifier = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const codeLotModifie = editModal.codeLot;
    try {
      const payload = {
        codeLot: editModal.codeLot,
        exploitation: editModal.exploitation || undefined,
        entrepot: editModal.entrepot,
        quantiteKg: Number(editModal.quantiteKg),
        qualite: editModal.qualite,
        dateStockage: editModal.dateStockage,
      };
      await editLot(codePaysDe(editModal.pays), editModal.id, payload);

      // Mise a jour optimiste immediate du tableau affiche, en plus
      // du rechargement complet : garantit un retour visuel instantane
      // meme si le rechargement reseau est ralenti par un cache
      // intermediaire (proxy, navigateur).
      setLots((prev) => prev.map((l) => (
        l.id === editModal.id
          ? { ...l, ...payload, quantiteKg: Number(editModal.quantiteKg) }
          : l
      )));

      setEditModal(null);
      showToast(`Lot ${codeLotModifie} modifie avec succes.`);
      await chargerLots();
    } catch {
      showToast('Impossible de modifier ce lot.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSupprimer = async () => {
    setSubmitting(true);
    const codeLotSupprime = deleteTarget.codeLot;
    try {
      await removeLot(codePaysDe(deleteTarget.pays), deleteTarget.id);
      setLots((prev) => prev.filter((l) => l.id !== deleteTarget.id));
      showToast(`Lot ${codeLotSupprime} supprime.`);
      setDeleteTarget(null);
      await chargerLots();
    } catch {
      showToast('Impossible de supprimer ce lot.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col">
      {toast && <Toast message={toast.text} type={toast.type} onClose={closeToast} />}

      <main className="flex-1 px-8 py-6 flex flex-col gap-5">
        <div className="flex items-center justify-between">
          <p className="text-sm text-ink-muted flex items-center gap-1.5">
            <Package size={14} /> {lotsAffiches.length} lot{lotsAffiches.length > 1 ? 's' : ''} en stock
          </p>
          <button onClick={() => { setModal(true); setForm(FORM_VIDE); }}
            className="flex items-center gap-2 bg-coffee text-white px-4 py-2.5 rounded-lg text-sm font-semibold hover:bg-coffee-dark transition-colors">
            <Plus size={17} /> Nouveau lot
          </button>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {['', ...COUNTRIES.map((c) => c.code)].map((code) => (
            <button key={code || 'tous'} onClick={() => setFiltrePays(code)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors border ${
                filtrePays === code ? 'bg-coffee text-white border-coffee' : 'bg-surface text-ink border-border hover:border-coffee'
              }`}>
              {code ? COUNTRIES.find((c) => c.code === code).nom : 'Tous'}
            </button>
          ))}
        </div>

        <section className="bg-surface border border-border rounded-xl shadow-card p-5">
          <div className="relative mb-4">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
            <input type="text" placeholder="Rechercher un lot..." value={search}
              onChange={(e) => setSearch(e.target.value)} className="input pl-9 w-full" />
          </div>

          {error && <p className="text-perime text-sm mb-3">{error}</p>}

          <table className="w-full text-sm">
            <thead>
              <tr className="text-left border-b border-border">
                {['ID Lot', 'Pays', 'Exploitation', 'Entrepot', 'Stockage', 'Statut', 'Qualite', 'Quantite (kg)', ''].map((h) => (
                  <th key={h} className="py-2.5 text-xs font-semibold text-ink-muted uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {lotsAffiches.map((lot) => (
                <tr key={lot.id ?? lot.codeLot} className="border-b border-border last:border-0 hover:bg-beige/40 transition-colors">
                  <td className="py-3">
                    <Link to={`/lots/${lot.codeLot}`} className="text-coffee hover:underline font-semibold">{lot.codeLot}</Link>
                  </td>
                  <td className="py-3">{lot.pays}</td>
                  <td className="py-3 text-ink-muted">{lot.exploitation}</td>
                  <td className="py-3">{lot.entrepot}</td>
                  <td className="py-3 text-ink-muted">{formatDate(lot.dateStockage)}</td>
                  <td className="py-3"><StatusBadge statut={lot.statut} /></td>
                  <td className="py-3 text-ink-muted">{lot.qualite}</td>
                  <td className="py-3 text-right font-medium">{Number(lot.quantiteKg).toFixed(2)}</td>
                  <td className="py-3 text-right whitespace-nowrap">
                    <button onClick={() => ouvrirEdition(lot)} title="Modifier"
                      className="p-1.5 rounded hover:bg-beige text-ink-muted hover:text-coffee transition-colors">
                      <Pencil size={15} />
                    </button>
                    <button onClick={() => setDeleteTarget(lot)} title="Supprimer"
                      className="p-1.5 rounded hover:bg-beige text-ink-muted hover:text-perime transition-colors">
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
              {!loading && lotsAffiches.length === 0 && (
                <tr><td colSpan={9} className="py-10 text-center text-ink-muted">Aucun lot ne correspond a ces criteres.</td></tr>
              )}
              {loading && <tr><td colSpan={9} className="py-10 text-center text-ink-muted">Chargement...</td></tr>}
            </tbody>
          </table>
        </section>
      </main>

      {/* Modal creation */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-ink/40" onClick={() => setModal(false)} />
          <form onSubmit={handleCreer} className="relative bg-surface rounded-xl shadow-lg w-full max-w-md mx-4 p-6 flex flex-col gap-4">
            <h2 className="font-display text-lg font-bold">Nouveau lot</h2>
            <Field label="ID Lot">
              <input required value={form.codeLot} onChange={(e) => setForm((p) => ({ ...p, codeLot: e.target.value }))}
                placeholder="FK-BR-001" className="input" />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Pays">
                <select value={form.pays} onChange={(e) => setForm((p) => ({ ...p, pays: e.target.value }))} className="input">
                  {COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.nom}</option>)}
                </select>
              </Field>
              <Field label="Quantite (kg)">
                <input type="number" required value={form.quantiteKg}
                  onChange={(e) => setForm((p) => ({ ...p, quantiteKg: e.target.value }))} className="input" />
              </Field>
            </div>
            <Field label="Exploitation">
              <input value={form.exploitation} onChange={(e) => setForm((p) => ({ ...p, exploitation: e.target.value }))}
                placeholder="ex: Fazenda Aurora" className="input" />
            </Field>
            <Field label="Entrepot">
              <input required value={form.entrepot} onChange={(e) => setForm((p) => ({ ...p, entrepot: e.target.value }))}
                placeholder="ex: Entrepot Sao Paulo" className="input" />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Date de stockage">
                <input type="date" required value={form.dateStockage}
                  onChange={(e) => setForm((p) => ({ ...p, dateStockage: e.target.value }))} className="input" />
              </Field>
              <Field label="Qualite">
                <input required value={form.qualite} onChange={(e) => setForm((p) => ({ ...p, qualite: e.target.value }))}
                  placeholder="ex: Arabica AA" className="input" />
              </Field>
            </div>
            <div className="flex justify-end gap-3 pt-2 border-t border-border">
              <button type="button" onClick={() => setModal(false)} className="text-sm text-ink-muted px-4 py-2">Annuler</button>
              <button type="submit" disabled={submitting}
                className="flex items-center gap-2 bg-coffee text-white px-4 py-2 rounded-lg text-sm font-semibold disabled:opacity-60">
                {submitting && <Loader2 size={15} className="animate-spin" />} Creer
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal edition */}
      {editModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-ink/40" onClick={() => setEditModal(null)} />
          <form onSubmit={handleModifier} className="relative bg-surface rounded-xl shadow-lg w-full max-w-md mx-4 p-6 flex flex-col gap-4">
            <h2 className="font-display text-lg font-bold">Modifier {editModal.codeLot}</h2>
            <Field label="ID Lot">
              <input disabled value={editModal.codeLot} className="input opacity-60 cursor-not-allowed" />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Pays">
                <input disabled value={editModal.pays} className="input opacity-60 cursor-not-allowed" />
              </Field>
              <Field label="Quantite (kg)">
                <input type="number" required value={editModal.quantiteKg}
                  onChange={(e) => setEditModal((p) => ({ ...p, quantiteKg: e.target.value }))} className="input" />
              </Field>
            </div>
            <Field label="Exploitation">
              <input value={editModal.exploitation} onChange={(e) => setEditModal((p) => ({ ...p, exploitation: e.target.value }))} className="input" />
            </Field>
            <Field label="Entrepot">
              <input required value={editModal.entrepot} onChange={(e) => setEditModal((p) => ({ ...p, entrepot: e.target.value }))} className="input" />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Date de stockage">
                <input type="date" required value={editModal.dateStockage}
                  onChange={(e) => setEditModal((p) => ({ ...p, dateStockage: e.target.value }))} className="input" />
              </Field>
              <Field label="Qualite">
                <input required value={editModal.qualite}
                  onChange={(e) => setEditModal((p) => ({ ...p, qualite: e.target.value }))} className="input" />
              </Field>
            </div>
            <div className="flex justify-end gap-3 pt-2 border-t border-border">
              <button type="button" onClick={() => setEditModal(null)} className="text-sm text-ink-muted px-4 py-2">Annuler</button>
              <button type="submit" disabled={submitting}
                className="flex items-center gap-2 bg-coffee text-white px-4 py-2 rounded-lg text-sm font-semibold disabled:opacity-60">
                {submitting && <Loader2 size={15} className="animate-spin" />} Enregistrer
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal suppression */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-ink/40" onClick={() => setDeleteTarget(null)} />
          <div className="relative bg-surface rounded-xl shadow-lg w-full max-w-sm mx-4 p-6 flex flex-col gap-4">
            <h2 className="font-display text-lg font-bold">Supprimer ce lot ?</h2>
            <p className="text-sm text-ink-muted">
              Le lot <strong className="text-ink">{deleteTarget.codeLot}</strong> et ses alertes associees seront supprimes definitivement.
            </p>
            <div className="flex justify-end gap-3 pt-2 border-t border-border">
              <button onClick={() => setDeleteTarget(null)} className="text-sm text-ink-muted px-4 py-2">Annuler</button>
              <button onClick={handleSupprimer} disabled={submitting}
                className="flex items-center gap-2 bg-perime text-white px-4 py-2 rounded-lg text-sm font-semibold disabled:opacity-60">
                {submitting && <Loader2 size={15} className="animate-spin" />} Supprimer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="text-ink-muted font-medium">{label}</span>
      {children}
    </label>
  );
}
