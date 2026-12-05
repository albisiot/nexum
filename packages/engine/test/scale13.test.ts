// I poteri sulla scala da 1 a 13 (powerNumbers.ts): programmati ma spenti, valgono solo con `powerScale: 13`.
// Le carte dei pacchetti diventano i mazzi e ognuna vale la sua posizione nella fazione: `Fazione-i` vale 13 − i.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  DEFAULT_CATALOG,
  IllegalActionError,
  POWERS,
  applyAction,
  chooseOption,
  createGame,
  getCatalog,
  getView,
  powerNumbers,
  powerSummary,
  rankedPackCatalog,
  setCatalog,
  validateCatalog,
} from '../src';
import type { CardPlay, Catalog, GameState } from '../src';
import { createRng, play, playOut, randomConfig, withHands } from './helpers';

const RANKED = rankedPackCatalog(DEFAULT_CATALOG);
const finalOf = (plays: unknown[], cardId: string) => (plays as CardPlay[]).find((p) => p.cardId === cardId)!.final;
const opt = (s: GameState, cardId: string, option: number) => applyAction(s, { type: 'play', player: s.turn, cardId, option });

describe('il catalogo con i poteri da 1 a 13', () => {
  it('le carte dei pacchetti diventano i mazzi, ognuna con la sua posizione nella fazione', () => {
    expect(validateCatalog(RANKED)).toEqual([]);
    expect(RANKED.powerScale).toBe(13);
    expect(RANKED.cards).toHaveLength(8 * 13);
    for (const f of RANKED.factions) {
      const own = RANKED.cards.filter((c) => c.faction === f.id);
      expect(own.map((c) => c.value).sort((a, b) => a - b)).toEqual(Array.from({ length: 13 }, (_, i) => i + 1));
      // L'ordine resta quello dei valori di oggi.
      const before = new Map(DEFAULT_CATALOG.packCards!.map((c) => [c.id, c.value]));
      const byRank = [...own].sort((a, b) => a.value - b.value).map((c) => before.get(c.id)!);
      expect(byRank).toEqual([...byRank].sort((a, b) => a - b));
    }
    expect(RANKED.cards.filter((c) => c.power)).toHaveLength(44);
    expect(RANKED.cards.find((c) => c.id === 'Axiomata-11')).toMatchObject({ name: 'Invariant', value: 2 });
    expect(RANKED.packCards).toEqual(DEFAULT_CATALOG.cards);
  });

  it('non cambia il catalogo da cui parte, e la scala accetta solo 13', () => {
    expect(DEFAULT_CATALOG.powerScale).toBeUndefined();
    expect(DEFAULT_CATALOG.packCards!.find((c) => c.id === 'Axiomata-11')!.value).toBe(8);
    expect(validateCatalog({ ...DEFAULT_CATALOG, powerScale: 99 } as unknown as Catalog)).toContain(
      'La scala dei poteri può essere solo 13.',
    );
  });

  it('il catalogo di oggi usa ancora i numeri da 1 a 99', () => {
    expect(getCatalog().powerScale).toBeUndefined();
    expect(powerNumbers().invariant).toBe(50);
    expect(powerSummary('invariant')).toBe(POWERS.invariant!.summary);
  });
});

describe('i poteri con la scala da 1 a 13', () => {
  beforeEach(() => setCatalog(RANKED));
  afterEach(() => setCatalog(DEFAULT_CATALOG));

  it('i testi hanno i numeri nuovi, e nessuno supera il valore massimo', () => {
    expect(powerSummary('invariant')).toBe('Vale sempre 7');
    for (const card of RANKED.cards.filter((c) => c.power)) {
      const numbers = (powerSummary(card.power!).match(/\d+/g) ?? []).map(Number);
      expect(numbers.every((n) => n <= powerNumbers().maxValue), `${card.name}: ${powerSummary(card.power!)}`).toBe(true);
    }
  });

  it('Veritas vale sempre 11, anche con un bonus in sospeso', () => {
    const s = withHands([['Axiomata-2'], ['Axiomata-0']]);
    s.players[0]!.nextModifier = 1;
    expect(finalOf(play(s, 'Axiomata-2').plays, 'Axiomata-2')).toBe(11);
  });

  it('Invariant vale 7 e a pari valore batte il 7 stampato; Axiom la riporta a 2', () => {
    const tie = play(withHands([['Axiomata-11'], ['Axiomata-6']]), 'Axiomata-11', 'Axiomata-6');
    expect(finalOf(tie.history[0]!.plays, 'Axiomata-11')).toBe(7);
    expect(finalOf(tie.history[0]!.plays, 'Axiomata-6')).toBe(7);
    expect(tie.history[0]!.winningCardId).toBe('Axiomata-11');

    const axiom = play(withHands([['Axiomata-11'], ['Axiomata-5']]), 'Axiomata-11', 'Axiomata-5');
    expect(finalOf(axiom.history[0]!.plays, 'Axiomata-11')).toBe(2);
    expect(axiom.history[0]!.winningCardId).toBe('Axiomata-5');
  });

  it('Gravemind prende +1 ogni 3 carte già giocate, fino a +4', () => {
    const s = withHands([['Nullarii-7'], ['Nullarii-0']]);
    s.players[0]!.played = ['Custodes-0', 'Custodes-1'];
    expect(finalOf(play(s, 'Nullarii-7').plays, 'Nullarii-7')).toBe(6);
    s.players[0]!.played = ['Custodes-0', 'Custodes-1', 'Custodes-2'];
    expect(finalOf(play(s, 'Nullarii-7').plays, 'Nullarii-7')).toBe(7);
    s.players[0]!.played = Array.from({ length: 12 }, (_, i) => `Custodes-${i}`);
    expect(finalOf(play(s, 'Nullarii-7').plays, 'Nullarii-7')).toBe(10);
  });

  it('Balancer prende +1 solo se sei l’unico ultimo nei punti', () => {
    const s = withHands([['Concordia-3'], ['Concordia-0'], ['Concordia-1']]);
    expect(finalOf(play(s, 'Concordia-3').plays, 'Concordia-3')).toBe(10);
    s.players[0]!.score = -1;
    expect(finalOf(play(s, 'Concordia-3').plays, 'Concordia-3')).toBe(11);
  });

  it('Afterimage, Ascendant e Challenger', () => {
    const after = withHands([['Reliquiae-6'], ['Reliquiae-0']]);
    after.players[0]!.played = ['Custodes-3']; // la 10 di Custodes
    expect(finalOf(play(after, 'Reliquiae-6').plays, 'Reliquiae-6')).toBe(9);
    after.players[0]!.played = ['Custodes-4']; // la 9
    expect(finalOf(play(after, 'Reliquiae-6').plays, 'Reliquiae-6')).toBe(7);

    const asc = withHands([['Dominari-12'], ['Dominari-0']]);
    asc.players[0]!.recentResults = [false, false];
    expect(finalOf(play(asc, 'Dominari-12').plays, 'Dominari-12')).toBe(10);

    expect(finalOf(play(withHands([['Dominari-3'], ['Dominari-9']]), 'Dominari-3', 'Dominari-9').plays, 'Dominari-9')).toBe(9);
    expect(finalOf(play(withHands([['Dominari-4'], ['Dominari-9']]), 'Dominari-4', 'Dominari-9').plays, 'Dominari-9')).toBe(4);
  });

  it('Fury pagando vale 10; Ashen +3 per punto, fino a 3 volte', () => {
    const fury = play(opt(withHands([['Dominari-10'], ['Dominari-5']]), 'Dominari-10', 1), 'Dominari-5');
    expect(finalOf(fury.history[0]!.plays, 'Dominari-10')).toBe(10);
    expect(fury.history[0]!.winner).toBe(0);
    expect(fury.players[0]!.score).toBe(-2 + 1);

    const ashen = opt(withHands([['Nullarii-10'], ['Nullarii-0']]), 'Nullarii-10', 3);
    expect(finalOf(ashen.plays, 'Nullarii-10')).toBe(3 + 9);
    expect(ashen.players[0]!.score).toBe(-3);
    expect(() => opt(withHands([['Nullarii-10'], ['Nullarii-0']]), 'Nullarii-10', 4)).toThrow(IllegalActionError);
  });

  it('Shift vale +2 o −2', () => {
    expect(finalOf(opt(withHands([['Conflux-3'], ['Conflux-0']]), 'Conflux-3', 0).plays, 'Conflux-3')).toBe(12);
    expect(finalOf(opt(withHands([['Conflux-3'], ['Conflux-0']]), 'Conflux-3', 1).plays, 'Conflux-3')).toBe(8);
  });

  it('nessun valore supera 14', () => {
    const s = withHands([['Axiomata-0'], ['Axiomata-1']]);
    s.players[0]!.nextModifier = 5;
    expect(finalOf(play(s, 'Axiomata-0').plays, 'Axiomata-0')).toBe(14);
  });

  it('Switch diventa 12 se in presa ci sono un 11+ e un ≤3', () => {
    const s = play(withHands([['Conflux-6'], ['Conflux-1'], ['Custodes-10']]), 'Conflux-6', 'Conflux-1', 'Custodes-10');
    expect(finalOf(s.history[0]!.plays, 'Conflux-6')).toBe(12);
    const no = play(withHands([['Conflux-6'], ['Conflux-4'], ['Custodes-10']]), 'Conflux-6', 'Conflux-4', 'Custodes-10'); // il più alto è 9
    expect(finalOf(no.history[0]!.plays, 'Conflux-6')).toBe(7);
  });

  it('Equalis diventa 10 se i valori differiscono al massimo di 3; Symmetra 9 se di 5 o più', () => {
    const eq = play(withHands([['Concordia-11'], ['Concordia-9']]), 'Concordia-11', 'Concordia-9'); // 2 e 4
    expect(finalOf(eq.history[0]!.plays, 'Concordia-11')).toBe(10);
    const wide = play(withHands([['Concordia-11'], ['Concordia-7']]), 'Concordia-11', 'Concordia-7'); // 2 e 6
    expect(finalOf(wide.history[0]!.plays, 'Concordia-11')).toBe(2);

    const sym = play(withHands([['Concordia-7'], ['Dominari-2']]), 'Concordia-7', 'Dominari-2'); // 6 e 11
    expect(finalOf(sym.history[0]!.plays, 'Concordia-7')).toBe(9);
    const narrow = play(withHands([['Concordia-7'], ['Concordia-5']]), 'Concordia-7', 'Concordia-5'); // 6 e 8
    expect(finalOf(narrow.history[0]!.plays, 'Concordia-7')).toBe(6);
  });

  it('Paradox diventa 13 con tre carte dello stesso valore finale, non con due', () => {
    // Faded One vale 2 come Paradox: due uguali non bastano.
    const two = play(withHands([['Nullarii-11'], ['Reliquiae-11']]), 'Nullarii-11', 'Reliquiae-11');
    expect(finalOf(two.history[0]!.plays, 'Nullarii-11')).toBe(2);

    const s = withHands([['Nullarii-11'], ['Reliquiae-11'], ['Custodes-8']]);
    s.players[2]!.nextModifier = -3; // la 5 di Custodes vale 2
    const three = play(s, 'Nullarii-11', 'Reliquiae-11', 'Custodes-8');
    expect(finalOf(three.history[0]!.plays, 'Nullarii-11')).toBe(13);
    expect(three.history[0]!.winner).toBe(0);
  });

  it('Measure limita i valori tra 2 e 12', () => {
    const s = play(withHands([['Axiomata-7'], ['Axiomata-0'], ['Axiomata-12']]), 'Axiomata-7', 'Axiomata-0', 'Axiomata-12');
    expect(finalOf(s.history[0]!.plays, 'Axiomata-0')).toBe(12);
    expect(finalOf(s.history[0]!.plays, 'Axiomata-12')).toBe(2);
  });

  it('Praetor che vince dà +1; Bloodmark che perde contro un 11+ dà +2; Vesper Null −2', () => {
    const praetor = play(withHands([['Dominari-2'], ['Dominari-5']]), 'Dominari-2', 'Dominari-5');
    expect(praetor.players[0]!.nextModifier).toBe(1);

    const blood = play(withHands([['Dominari-8'], ['Dominari-2']]), 'Dominari-8', 'Dominari-2');
    expect(blood.players[0]!.nextModifier).toBe(2);
    const soft = play(withHands([['Dominari-8'], ['Dominari-3']]), 'Dominari-8', 'Dominari-3');
    expect(soft.players[0]!.nextModifier).toBe(0);

    const vesper = play(withHands([['Nullarii-1'], ['Nullarii-5']]), 'Nullarii-1', 'Nullarii-5');
    expect(vesper.players[1]!.nextPenalty).toBe(-2);
  });

  it('Rebel toglie il punto solo se il vincitore ha 11 o più', () => {
    const hit = play(withHands([['Dominari-11'], ['Dominari-2']]), 'Dominari-11', 'Dominari-2');
    expect(hit.players[1]!.score).toBe(1 - 1);
    const miss = play(withHands([['Dominari-11'], ['Dominari-3']]), 'Dominari-11', 'Dominari-3');
    expect(miss.players[1]!.score).toBe(1);
  });

  it('la CPU paga Fury solo se le conviene, con i numeri nuovi', () => {
    const fury = play(withHands([['Dominari-5'], ['Dominari-10']]), 'Dominari-5');
    expect(chooseOption(getView(fury, 1), 'Dominari-10')).toBe(0);
  });

  it('la CPU sa che a pari valore vince il numero stampato più basso: Archivist prende 13 contro un 13', () => {
    const s = play(withHands([['Reliquiae-0'], ['Reliquiae-5']]), 'Reliquiae-0');
    expect(chooseOption(getView(s, 1), 'Reliquiae-5')).toBe(13);
    const after = opt(s, 'Reliquiae-5', 13);
    expect(after.history[0]!.winningCardId).toBe('Reliquiae-5');
  });

  it('200 mani complete con la CPU: regole rispettate e valori tra 0 e 14', () => {
    const rng = createRng(13);
    for (let g = 0; g < 200; g++) {
      const end = playOut(createGame(randomConfig(rng)), rng);
      expect(end.decision).toBeNull();
      for (const t of end.history) {
        for (const pl of t.plays as CardPlay[]) {
          if (pl.final === undefined) continue;
          expect(pl.final).toBeGreaterThanOrEqual(0);
          expect(pl.final).toBeLessThanOrEqual(14);
        }
      }
    }
  }, 60_000);
});
