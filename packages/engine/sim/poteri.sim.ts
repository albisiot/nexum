// Simulazione dei poteri sulla scala da 1 a 13 (docs/simulazione-poteri.md).
// Per ogni carta con potere confronta quante prese vince col potere e senza, nella scala di oggi (1–99) e in quella
// proposta (1–13): se il potere vale lo stesso nelle due scale, la conversione dei numeri ne ha mantenuto la forza.
// Uso: npm run simula-poteri -w @nexum/engine   (SIM_PLAYS=200 per una prova veloce; SIM_JSON=percorso per i dati grezzi)
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { it } from 'vitest';
import {
  DEFAULT_CATALOG,
  POWERS,
  applyAction,
  chooseCard,
  chooseDecision,
  chooseDiscard,
  chooseOption,
  createGame,
  createRng,
  getCard,
  getView,
  paidPower,
  powerNumbers,
  powerSummary,
  rankedPackCatalog,
  setCatalog,
  shuffle,
} from '../src';
import { valueOnPlay } from '../src/powers';
import type { Action, CardId, CardPlay, Catalog, FactionId, GameState, PowerId } from '../src';

/** Quante volte, in media, ogni carta viene giocata per scala, numero di giocatori e con/senza poteri. */
const PLAYS = Number(process.env.SIM_PLAYS ?? 1500);
const PLAYER_COUNTS = [2, 4, 8] as const;
const REPORT = fileURLToPath(new URL('../../../docs/simulazione-poteri.md', import.meta.url));

type Scale = 'classic' | 'ranked';
const SCALES: Record<Scale, Catalog> = {
  classic: { ...DEFAULT_CATALOG, cards: DEFAULT_CATALOG.packCards!, packCards: DEFAULT_CATALOG.cards },
  ranked: rankedPackCatalog(DEFAULT_CATALOG),
};
const withoutPowers = (catalog: Catalog): Catalog => ({
  ...catalog,
  cards: catalog.cards.map(({ power: _power, ...card }) => ({ ...card, effect: '' })),
});

interface Tally {
  plays: number;
  wins: number;
  active: number;
}
interface Pending {
  cardId: CardId;
  /** Il potere con cui agisce (per Palimpsest, quello copiato). */
  power: PowerId | undefined;
  printed: number;
  /** Il valore appena giocata, prima dei poteri che agiscono a presa completa. */
  onPlay: number;
  active: boolean;
}
interface Totals {
  tricks: number;
  ties: number;
}
type Results = Record<string, Record<number, Record<'on' | 'off', Record<CardId, Tally>>>>;

/** La CPU normale, ma Fury e Ashen pagano sempre il massimo: con "Più prese" non pagherebbero mai. */
function action(s: GameState, rng: () => number): Action {
  if (s.decision) return chooseDecision(getView(s, s.decision.player));
  if (s.phase === 'trickEnd') return { type: 'nextTrick' };
  const view = getView(s, s.turn);
  if (view.discardable.length) return { type: 'discard', player: s.turn, cardId: chooseDiscard(view) };
  const cardId = chooseCard(view, rng);
  const card = getCard(cardId);
  const pay = card.power ? paidPower(card.power) : null;
  return { type: 'play', player: s.turn, cardId, option: pay ? pay.maxTimes : chooseOption(view, cardId) };
}

function simulate(players: number, hands: number): { cards: Record<CardId, Tally>; totals: Totals } {
  const cards: Record<CardId, Tally> = {};
  const totals: Totals = { tricks: 0, ties: 0 };
  const factions = DEFAULT_CATALOG.factions.map((f) => f.id);
  const max = powerNumbers().maxValue;
  for (let h = 0; h < hands; h++) {
    // Stesso seme con e senza poteri: stesse fazioni, stesse mani, stesse scelte a caso della CPU.
    const rng = createRng(1000 + h * 7919 + players);
    const chosen: FactionId[] = shuffle(factions, rng).slice(0, players);
    let s = createGame({
      playerNames: chosen.map((_, i) => `P${i}`),
      factions: chosen,
      contract: 'more',
      seed: Math.floor(rng() * 2 ** 32),
    });
    // Le carte della presa in corso: il valore che avrebbero senza il proprio potere e quello appena giocate.
    let pending: Pending[] = [];
    let closed: Pending[] = [];
    while (s.phase !== 'handEnd') {
      const a = action(s, rng);
      const before = s;
      s = applyAction(s, a);
      if (a.type === 'decide' && before.decision && 'cardId' in before.decision) {
        const id = before.decision.cardId;
        const rec = closed.find((r) => r.cardId === id);
        if (rec && !rec.active) {
          rec.active = true;
          cards[id]!.active++;
        }
      }
      if (a.type === 'play') {
        const p = before.players[a.player]!;
        const card = getCard(a.cardId);
        const base = Math.min(max, Math.max(0, card.value + p.nextModifier + (p.protectNext ? 0 : p.nextPenalty)));
        const trick = (s.history.length > before.history.length ? s.history.at(-1)!.plays : s.plays) as CardPlay[];
        const copied = trick.find((x) => x.cardId === a.cardId)?.copied;
        const power = copied ?? card.power;
        const onPlay = valueOnPlay(before, a.player, card, power, a.option ?? 0);
        pending.push({ cardId: a.cardId, power, printed: card.value, onPlay, active: onPlay !== base });
      }
      if (s.history.length > before.history.length) {
        const t = s.history.at(-1)!;
        totals.tricks++;
        if (t.notes.some((n) => n.type === 'tieBreak')) totals.ties++;
        const n = powerNumbers();
        pending.forEach((rec, i) => {
          const pl = (t.plays as CardPlay[]).find((x) => !x.skipped && x.cardId === rec.cardId);
          if (!pl) return;
          const tally = (cards[rec.cardId] ??= { plays: 0, wins: 0, active: 0 });
          tally.plays++;
          if (t.winningCardId === rec.cardId) tally.wins++;
          // Attivo: ha cambiato il proprio valore, ha lasciato una nota (bonus, punti, valore cambiato…) o è stato pagato.
          rec.active ||= !!pl.paid || t.notes.some((x) => 'cardId' in x && x.cardId === rec.cardId && x.type !== 'shielded');
          // Tre poteri non lasciano note col proprio nome: Vigil conta quando apre la presa, Axiom quando c'è un valore
          // da annullare, Measure quando un valore esce dai suoi limiti.
          const others = pending.filter((x) => x !== rec);
          if (rec.power === 'vigil') rec.active ||= i === 0;
          if (rec.power === 'axiom') rec.active ||= others.some((x) => x.onPlay !== x.printed);
          if (rec.power === 'measure') rec.active ||= others.some((x) => x.onPlay < n.measure.min || x.onPlay > n.measure.max);
          if (rec.active) tally.active++;
        });
        closed = pending;
        pending = [];
      }
    }
  }
  return { cards, totals };
}

it('simulazione dei poteri da 1 a 13', () => {
  const results: Results = {};
  const totals: Record<string, Record<number, Totals>> = {};
  for (const scale of Object.keys(SCALES) as Scale[]) {
    results[scale] = {};
    totals[scale] = {};
    for (const players of PLAYER_COUNTS) {
      const hands = Math.ceil((PLAYS * DEFAULT_CATALOG.factions.length) / players);
      setCatalog(SCALES[scale]);
      const on = simulate(players, hands);
      setCatalog(withoutPowers(SCALES[scale]));
      const off = simulate(players, hands);
      results[scale]![players] = { on: on.cards, off: off.cards };
      totals[scale]![players] = on.totals;
      console.log(`${scale} ${players} giocatori: ${hands} mani`);
    }
  }
  setCatalog(DEFAULT_CATALOG);
  if (process.env.SIM_JSON) writeFileSync(process.env.SIM_JSON, JSON.stringify({ PLAYS, results, totals }, null, 1));
  writeReport(results, totals);
}, 0);

const pct = (n: number, d: number) => (d ? (100 * n) / d : 0);
/** Differenza in punti percentuali, col segno. */
const signed = (x: number) => (Math.round(x) === 0 ? '0' : `${x > 0 ? '+' : '−'}${Math.abs(Math.round(x))}`);

function writeReport(results: Results, totals: Record<string, Record<number, Totals>>): void {
  const ranked = SCALES.ranked.cards.filter((c) => c.power);
  const classicValue = new Map(SCALES.classic.cards.map((c) => [c.id, c.value]));
  const changed = new Set<PowerId>(rankedPowersWithNewNumbers());
  /** Prese in più ogni 100 giocate grazie al potere, e il suo errore statistico. */
  const delta = (scale: Scale, players: number, id: CardId) => {
    const on = results[scale]![players]!.on[id];
    const off = results[scale]![players]!.off[id];
    if (!on || !off) return { value: 0, se: 0 };
    const p1 = on.wins / on.plays;
    const p2 = off.wins / off.plays;
    return { value: 100 * (p1 - p2), se: 100 * Math.sqrt((p1 * (1 - p1)) / on.plays + (p2 * (1 - p2)) / off.plays) };
  };
  const active = (scale: Scale, players: number, id: CardId) => {
    const on = results[scale]![players]!.on[id];
    return on ? Math.round(pct(on.active, on.plays)) : 0;
  };
  const rows = ranked.map((c) => {
    const d = PLAYER_COUNTS.map((p) => [delta('classic', p, c.id), delta('ranked', p, c.id)] as const);
    // Da guardare: la differenza tra le due scale è grande (almeno 8 prese su 100) e non è rumore (oltre 3 errori).
    const look = d.some(([a, b]) => Math.abs(b.value - a.value) >= 8 && Math.abs(b.value - a.value) > 3 * Math.hypot(a.se, b.se));
    const name = `${c.name} (${c.faction} ${classicValue.get(c.id)} → ${c.value})`;
    const mark = changed.has(c.power!) ? '✏️' : '';
    return `| ${name} | ${mark} | ${active('classic', 4, c.id)}% → ${active('ranked', 4, c.id)}% | ${d
      .map(([a, b]) => `${signed(a.value)} → ${signed(b.value)}`)
      .join(' | ')} | ${look ? '⚠️' : ''} |`;
  });
  const ties = (Object.keys(SCALES) as Scale[]).map(
    (scale) =>
      `| ${scale === 'classic' ? '1–99' : '1–13'} | ${PLAYER_COUNTS.map((p) => `${pct(totals[scale]![p]!.ties, totals[scale]![p]!.tricks).toFixed(1).replace('.', ',')}%`).join(' | ')} |`,
  );
  const data = [
    '<!-- dati: generati da packages/engine/sim/poteri.sim.ts, non modificare a mano -->',
    '',
    `Ogni carta è stata giocata in media ${PLAYS} volte per scala, numero di giocatori e con/senza poteri.`,
    '',
    '| Carta (fazione, valore oggi → nuovo numero) | Numeri cambiati | Si attiva, 4 giocatori (1–99 → 1–13) | Prese in più, 2 giocatori | Prese in più, 4 giocatori | Prese in più, 8 giocatori | Da guardare |',
    '|---|---|---|---|---|---|---|',
    ...rows,
    '',
    'Prese decise da un pareggio (vince il valore stampato più basso), con i poteri:',
    '',
    `| Scala | ${PLAYER_COUNTS.map((p) => `${p} giocatori`).join(' | ')} |`,
    `|---|${PLAYER_COUNTS.map(() => '---').join('|')}|`,
    ...ties,
    '',
    '<!-- /dati -->',
  ].join('\n');
  const old = existsSync(REPORT) ? readFileSync(REPORT, 'utf8') : '';
  const start = old.indexOf('<!-- dati');
  const end = old.indexOf('<!-- /dati -->');
  const next =
    start >= 0 && end > start
      ? old.slice(0, start) + data + old.slice(end + '<!-- /dati -->'.length)
      : `# Simulazione: i poteri da 1 a 13\n\n${data}\n`;
  writeFileSync(REPORT, next);
}

/** I poteri il cui testo cambia con la scala da 1 a 13 (quelli con numeri nuovi). */
function rankedPowersWithNewNumbers(): PowerId[] {
  return (Object.keys(POWERS) as PowerId[]).filter((power) => {
    setCatalog(SCALES.ranked);
    const ranked = powerSummary(power);
    setCatalog(DEFAULT_CATALOG);
    return ranked !== POWERS[power]!.summary;
  });
}

