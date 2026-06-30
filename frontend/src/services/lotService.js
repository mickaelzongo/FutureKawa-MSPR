import { getLots, getLotsPrioritaires, getLot, createLot, updateLot, deleteLot } from '../api/api.js';

/** Couche service pour les lots : tri FIFO et regroupement par pays. */
export async function fetchAllLots(pays) {
  const lots = await getLots(pays);
  return [...lots].sort((a, b) => new Date(a.dateStockage) - new Date(b.dateStockage));
}

export async function fetchPriorityLots() {
  return getLotsPrioritaires();
}

export async function fetchLotDetail(codeLot) {
  return getLot(codeLot);
}

export async function submitNewLot(pays, lotRequest) {
  return createLot(pays, lotRequest);
}

export async function editLot(pays, id, lotRequest) {
  return updateLot(pays, id, lotRequest);
}

export async function removeLot(pays, id) {
  return deleteLot(pays, id);
}

export function groupByCountry(lots) {
  return lots.reduce((acc, lot) => {
    (acc[lot.pays] ??= []).push(lot);
    return acc;
  }, {});
}
