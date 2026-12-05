// Simulazione di come si distribuiscono le fazioni nelle mani di NEXUM.
// Mazzo = una fazione per giocatore, C carte per fazione, tutte distribuite (C carte a testa, C prese).
// Le partite sono giocate a caso rispettando solo l'obbligo di rispondere alla fazione d'apertura:
// niente poteri né Contratti, conta solo chi può rispondere e chi vince la presa.
// Uso: node scripts/simulazione-fazioni.mjs

const DEALS = 100_000; // distribuzioni per configurazione (statistiche sulle mani)
const HANDS = 20_000; // mani giocate per configurazione (statistiche sulle prese)

function createRng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(arr, rng) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const pick = (arr, rng) => arr[Math.floor(rng() * arr.length)];

/** n giocatori, c carte per fazione. La carta `id` è della fazione floor(id / c) e ha rango id % c. */
function simulate(n, c, seed) {
  const rng = createRng(seed);
  const deck = Array.from({ length: n * c }, (_, i) => i);
  const faction = (id) => Math.floor(id / c);

  // Mani: quante carte di ogni fazione riceve un giocatore.
  const dist = new Array(7).fill(0); // 0, 1, 2, 3, 4, 5, 6+
  let voids = 0;
  let handsWithVoid = 0;
  let maxLen = 0;
  for (let d = 0; d < DEALS; d++) {
    shuffle(deck, rng);
    for (let p = 0; p < n; p++) {
      const counts = new Array(n).fill(0);
      for (let k = p * c; k < (p + 1) * c; k++) counts[faction(deck[k])]++;
      let v = 0;
      for (const x of counts) {
        dist[Math.min(x, 6)]++;
        if (x === 0) v++;
      }
      voids += v;
      if (v > 0) handsWithVoid++;
      maxLen += Math.max(...counts);
    }
  }
  const pairs = DEALS * n * n;
  const handsDealt = DEALS * n;

  // Prese: chi riesce a rispondere alla fazione d'apertura.
  let follows = 0;
  let followsFirst = 0;
  let allFollow = 0;
  let allFollowFirst = 0;
  let contenders = 0;
  let leaderWins = 0;
  for (let h = 0; h < HANDS; h++) {
    shuffle(deck, rng);
    const hands = Array.from({ length: n }, (_, p) => deck.slice(p * c, (p + 1) * c));
    let leader = Math.floor(rng() * n);
    for (let t = 0; t < c; t++) {
      const lead = pick(hands[leader], rng);
      hands[leader].splice(hands[leader].indexOf(lead), 1);
      const lf = faction(lead);
      let best = lead;
      let winner = leader;
      let followed = 0;
      for (let i = 1; i < n; i++) {
        const p = (leader + i) % n;
        const legal = hands[p].filter((id) => faction(id) === lf);
        const card = pick(legal.length ? legal : hands[p], rng);
        hands[p].splice(hands[p].indexOf(card), 1);
        if (legal.length) {
          followed++;
          if (card > best) {
            best = card;
            winner = p;
          }
        }
      }
      follows += followed;
      contenders += followed + 1;
      if (followed === n - 1) allFollow++;
      if (t === 0) {
        followsFirst += followed;
        if (followed === n - 1) allFollowFirst++;
      }
      if (winner === leader) leaderWins++;
      leader = winner;
    }
  }
  const tricks = HANDS * c;

  return {
    n,
    c,
    avg: c / n,
    dist: dist.map((x) => x / pairs),
    voids: voids / handsDealt,
    handsWithVoid: handsWithVoid / handsDealt,
    maxLen: maxLen / handsDealt,
    follow: follows / (tricks * (n - 1)),
    followFirst: followsFirst / (HANDS * (n - 1)),
    allFollow: allFollow / tricks,
    allFollowFirst: allFollowFirst / HANDS,
    contenders: contenders / tricks,
    leaderWins: leaderWins / tricks,
  };
}

const pct = (x) => `${(x * 100).toFixed(1).replace('.', ',')}%`;
const num = (x, d = 2) => x.toFixed(d).replace('.', ',');

function handTable(rows) {
  const out = [
    '| Giocatori | Carte/fazione | Media per fazione | 0 carte | 1 | 2 | 3 | 4 | 5 | 6+ | Fazioni mancanti per mano | Mani con almeno una fazione mancante | Fazione più lunga |',
    '|---|---|---|---|---|---|---|---|---|---|---|---|---|',
  ];
  for (const r of rows) {
    out.push(
      `| ${r.n} | ${r.c} | ${num(r.avg)} | ${r.dist.map(pct).join(' | ')} | ${num(r.voids)} | ${pct(r.handsWithVoid)} | ${num(r.maxLen, 1)} |`,
    );
  }
  return out.join('\n');
}

function trickTable(rows) {
  const out = [
    '| Giocatori | Carte/fazione | Prese per mano | Rispondono alla fazione (1ª presa) | Rispondono (media mano) | Prese in cui rispondono tutti (1ª presa) | Prese in cui rispondono tutti (media mano) | Carte in gara per presa | Vince chi apre |',
    '|---|---|---|---|---|---|---|---|---|',
  ];
  for (const r of rows) {
    out.push(
      `| ${r.n} | ${r.c} | ${r.c} | ${pct(r.followFirst)} | ${pct(r.follow)} | ${pct(r.allFollowFirst)} | ${pct(r.allFollow)} | ${num(r.contenders, 1)} su ${r.n} | ${pct(r.leaderWins)} |`,
    );
  }
  return out.join('\n');
}

const base = [];
for (let n = 2; n <= 8; n++) base.push(simulate(n, 13, 1000 + n));

const larger = [];
for (let n = 5; n <= 8; n++) {
  for (let c = 13; c <= 22; c++) larger.push(simulate(n, c, 2000 + n * 100 + c));
}

console.log(`## Parte 1 — 13 carte per fazione\n\n${handTable(base)}\n\n${trickTable(base)}\n`);
console.log(`## Parte 2 — da 5 a 8 giocatori, da 13 a 22 carte per fazione\n\n${handTable(larger)}\n\n${trickTable(larger)}`);
