// I numeri dei poteri, in due scale.
// - 1–99: quella delle carte dei pacchetti, come nel prototipo v0.9. È l'unica che si usa oggi.
// - 1–13: la proposta del 5 dicembre 2026 per i mazzi da 1 a 13 (docs/poteri.md, sezione 7, e
//   docs/NEXUM_poteri_1-13.xlsx). È programmata ma spenta: vale solo con un catalogo che ha `powerScale: 13`, e nessun
//   catalogo pubblicato ce l'ha. Il nuovo numero di una carta è la sua posizione nella fazione (rankedPackCatalog).
import { getCatalog } from './catalog';
import { POWERS } from './powerList';
import type { PowerId } from './types';

export interface PowerNumbers {
  /** Il valore finale più alto possibile (il più basso è 0). */
  maxValue: number;
  /** Afterimage: bonus se la tua carta precedente valeva almeno `from`. */
  afterimage: { from: number; bonus: number };
  veritas: number;
  invariant: number;
  /** Ascendant: il valore dopo due prese perse di fila. */
  ascendant: number;
  /** Challenger: il valore se prima di lei è uscita una carta stampata oltre `above`. */
  challenger: { above: number; value: number };
  /** Gravemind: il bonus con `played` carte già giocate in questa mano. */
  gravemind(played: number): number;
  /** Balancer e Evenhand: il bonus di chi è ultimo nei punti della mano. */
  lastBonus: number;
  /** Fury: il valore pagando. */
  fury: number;
  /** Ashen: il bonus per ogni punto pagato e quante volte al massimo. */
  ashen: { bonus: number; maxTimes: number };
  shift: number;
  /** Switch: il valore se in presa ci sono una carta di almeno `high` e una di al massimo `low`. */
  switch: { high: number; low: number; value: number };
  /** Equalis: il valore se tra il valore più alto e il più basso della presa ci sono al massimo `range`. */
  equalis: { range: number; value: number };
  /** Symmetra: il valore se tra il valore più alto e il più basso della presa ci sono almeno `range`. */
  symmetra: { range: number; value: number };
  /** Paradox: il valore se almeno `same` carte della presa hanno lo stesso valore finale (lei compresa). */
  paradox: { same: number; value: number };
  /** Measure: i limiti dei valori della presa. */
  measure: { min: number; max: number };
  /** Praetor: il bonus alla tua prossima carta. */
  praetor: number;
  /** Bloodmark: il bonus alla tua prossima carta se perde contro una carta di almeno `from`. */
  bloodmark: { from: number; bonus: number };
  /** Rebel: toglie il punto se chi vince ha almeno questo valore. */
  rebel: number;
  /** Vesper Null: il malus alla prossima carta dell'avversario scelto. */
  vesperNull: number;
  /** Mnemos: il valore più alto della carta catturata che si può riprendere. */
  mnemos: number;
}

const CLASSIC: PowerNumbers = {
  maxValue: 100,
  afterimage: { from: 70, bonus: 20 },
  veritas: 80,
  invariant: 50,
  ascendant: 74,
  challenger: { above: 70, value: 68 },
  gravemind: (played) => Math.min(36, played * 3),
  lastBonus: 15,
  fury: 75,
  ashen: { bonus: 20, maxTimes: 4 },
  shift: 15,
  switch: { high: 80, low: 20, value: 91 },
  equalis: { range: 20, value: 77 },
  symmetra: { range: 40, value: 69 },
  paradox: { same: 2, value: 99 },
  measure: { min: 10, max: 90 },
  praetor: 10,
  bloodmark: { from: 75, bonus: 15 },
  rebel: 80,
  vesperNull: 15,
  mnemos: 20,
};

/** La proposta per la scala da 1 a 13: come è stato convertito ogni numero è spiegato in NEXUM_poteri_1-13.xlsx. */
const RANKED: PowerNumbers = {
  maxValue: 14,
  afterimage: { from: 10, bonus: 2 },
  veritas: 11,
  invariant: 7,
  ascendant: 10,
  challenger: { above: 9, value: 9 },
  gravemind: (played) => Math.min(4, Math.floor(played / 3)),
  lastBonus: 1,
  fury: 10,
  ashen: { bonus: 3, maxTimes: 3 },
  shift: 2,
  switch: { high: 11, low: 3, value: 12 },
  equalis: { range: 3, value: 10 },
  symmetra: { range: 5, value: 9 },
  // Da 1 a 13 tutte le fazioni hanno gli stessi numeri: due carte uguali sono frequenti, tre restano rare come oggi.
  paradox: { same: 3, value: 13 },
  measure: { min: 2, max: 12 },
  praetor: 1,
  bloodmark: { from: 11, bonus: 2 },
  rebel: 11,
  vesperNull: 2,
  mnemos: 3,
};

/** I numeri dei poteri per il catalogo attivo. */
export function powerNumbers(): PowerNumbers {
  return getCatalog().powerScale === 13 ? RANKED : CLASSIC;
}

/** I testi dei poteri che con la scala da 1 a 13 cambiano numeri. */
const RANKED_SUMMARIES: Partial<Record<PowerId, string>> = {
  afterimage: '+2 se la tua carta precedente era 10 o più',
  veritas: 'Vale sempre 11',
  invariant: 'Vale sempre 7',
  ascendant: 'Diventa 10 dopo due prese perse',
  challenger: 'Diventa 9 se prima di lei è uscita una carta di 10 o più',
  gravemind: '+1 ogni 3 carte che hai già giocato (massimo +4)',
  balancer: '+1 se sei l’unico ultimo nei punti della mano',
  evenhand: '+1 se sei ultimo nei punti della mano a pari merito con altri',
  switch: 'Diventa 12 se in presa ci sono un 11+ e un ≤3',
  equalis: 'Diventa 10 se i valori in presa differiscono al massimo di 3',
  symmetra: 'Diventa 9 se i valori in presa differiscono di 5 o più',
  paradox: 'Diventa 13 se tre carte della presa hanno lo stesso valore finale',
  measure: 'Limita i valori della presa tra 2 e 12',
  praetor: 'Se vince la presa: +1 alla tua prossima carta',
  bloodmark: 'Se perde contro un 11+: +2 alla tua prossima carta',
  'vesper-null': 'Se vince la presa: −2 alla prossima carta di un avversario a tua scelta',
  rebel: 'Se non vince e il vincitore ha 11+: il vincitore perde 1 punto',
  fury: 'Quando la giochi puoi pagare 2 punti Contratto: vale 10',
  ashen: 'Quando la giochi puoi pagare 1 punto Contratto per +3, fino a 3 volte',
  shift: 'Quando la giochi scegli se vale +2 o −2',
  mnemos: 'Se vince la presa, puoi prendere in mano una carta catturata di valore 3 o meno, scartandone una tua',
};

/** Il testo della regola di un potere, con i numeri della scala del catalogo attivo. */
export function powerSummary(power: PowerId): string {
  const summary = getCatalog().powerScale === 13 ? RANKED_SUMMARIES[power] : undefined;
  return summary ?? POWERS[power]?.summary ?? '';
}
