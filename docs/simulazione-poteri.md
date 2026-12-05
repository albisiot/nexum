# Simulazione: i poteri da 1 a 13 (5 dicembre 2026)

I 44 poteri delle carte dei pacchetti hanno numeri pensati per valori da 1 a 99. La proposta in
`NEXUM_poteri_1-13.xlsx` (e in `poteri.md`, sezione 7) li porta sulla scala da 1 a 13: ogni carta vale la sua
posizione nella fazione e i numeri dei poteri sono convertiti di conseguenza. Questa simulazione controlla se, con i
numeri nuovi, ogni potere vale quanto oggi.

I poteri sulla scala da 1 a 13 sono programmati nel motore ma **spenti**: valgono solo con un catalogo che ha
`powerScale: 13`, e nessun catalogo pubblicato ce l'ha. Nelle partite vere non cambia niente.

**Come è fatta** (`packages/engine/sim/poteri.sim.ts`, si lancia con `npm run simula-poteri -w @nexum/engine`):

- Due scale: **oggi** (le carte dei pacchetti con i valori da 1 a 99, come nel prototipo) e **1–13** (le stesse carte,
  ognuna col numero della sua posizione nella fazione, e i poteri con i numeri nuovi).
- Le stesse mani giocate due volte, **con i poteri e senza** (la carta resta col suo numero ma senza potere). La
  differenza tra le prese vinte è quanto vale il potere.
- 2, 4 e 8 giocatori, Contratto “Più prese” (tutti cercano di vincere), giocano tutti la CPU normale.
- Fury e Ashen pagano sempre il massimo: con “Più prese” pagare non conviene mai e la CPU non pagherebbe.

**Come leggere le colonne**

- **Numeri cambiati** ✏️: il potere ha numeri nuovi nella proposta.
- **Si attiva**: quante volte su 100 il potere fa qualcosa (cambia il valore, dà un bonus o dei punti, fa scegliere o
  vedere carte). Vigil conta quando apre la presa, Axiom quando c'è un valore da annullare, Measure quando un valore
  esce dai suoi limiti.
- **Prese in più**: prese vinte in più (o in meno, col −) ogni 100 volte che la carta è giocata, quando i poteri
  sono accesi. “+5 → +18” vuol dire: oggi +5, con la proposta +18. Contano anche i poteri delle altre carte: un
  numero negativo di solito vuol dire che le altre carte della stessa fazione diventano più forti (Nullchild perde
  prese perché nelle prese di Nullarii incontra Gravemind che cresce, Ashen e i malus di Vesper Null), non che il
  potere fa male. Per questo il numero va letto confrontando le due scale, non da solo.
- **Da guardare** ⚠️: nelle due scale il potere vale diversamente, di almeno 8 prese su 100, e non per caso (la
  differenza supera tre volte l'errore statistico).

**Limiti**

- La CPU non conosce i poteri: sceglie guardando il numero stampato. Non sa che Invariant vale sempre 7 o che Paradox
  può diventare 13, quindi i poteri valgono un po' meno di quanto varrebbero in mano a una persona. Il limite è lo
  stesso nelle due scale, quindi il confronto regge.
- Le prese vinte non dicono tutto: i poteri che danno punti (Origin, Zero, Maledict…) o fanno vedere carte (Second
  Sight, The Witness) valgono più di quanto mostrano. I loro numeri però non cambiano con la proposta.

## In sintesi

- **La conversione regge.** Nessuno dei 44 poteri cambia forza in modo chiaro con i numeri nuovi: in ogni riga le
  due scale danno risultati vicini, anche per i 21 poteri con numeri cambiati.
- **Da tenere d'occhio, sotto la soglia:**
  - **Paradox** resta un potere raro e debole in tutte e due le scale. Con “tre carte uguali” si attiva un po' meno
    di oggi: con 4 giocatori 1 volta su 200 (oggi 1 su 50), con 8 giocatori 10 volte su 100 (oggi 17). Con “due
    carte uguali” sulla scala 1–13 scatterebbe invece quasi sempre (vedi `NEXUM_poteri_1-13.xlsx`, foglio
    Riferimento): la proposta a tre resta la più vicina a oggi.
  - **Equalis** con 2 giocatori si attiva un po' più di oggi (29 volte su 100 invece di 20) e vince qualche presa
    in più (+17 invece di +10).
  - **Gravemind** si attiva meno spesso (+1 ogni 3 carte: le prime due non prendono niente), ma vince le prese
    come oggi.
- **I pareggi crescono:** le prese decise dal valore stampato più basso passano dall'1% al 4% con 4 giocatori e
  dall'1% al 7% con 8. La regola del pareggio conta di più (decisione 2 del foglio Decisioni generali).
- **La CPU ora conosce la regola del pareggio** quando sceglie Archivist, Fury e Ashen: prima prendeva in prestito o
  pagava solo per *superare* la carta migliore, non per pareggiarla e vincere col numero stampato più basso. Con la
  scala 1–13 questo faceva sembrare Archivist molto più debole di oggi (+41 invece di +56 con 4 giocatori); con la
  correzione è come oggi. Nelle partite di oggi non cambia niente, perché le carte con potere non sono nei mazzi.

## Risultati

<!-- dati: generati da packages/engine/sim/poteri.sim.ts, non modificare a mano -->

Ogni carta è stata giocata in media 1500 volte per scala, numero di giocatori e con/senza poteri.

| Carta (fazione, valore oggi → nuovo numero) | Numeri cambiati | Si attiva, 4 giocatori (1–99 → 1–13) | Prese in più, 2 giocatori | Prese in più, 4 giocatori | Prese in più, 8 giocatori | Da guardare |
|---|---|---|---|---|---|---|
| Origin (Custodes 3 → 1) |  | 2% → 2% | 0 → −1 | 0 → 0 | 0 → 0 |  |
| The Witness (Custodes 12 → 2) |  | 71% → 74% | +1 → 0 | 0 → 0 | 0 → 0 |  |
| Anchor (Custodes 21 → 3) |  | 2% → 2% | −1 → 0 | −1 → 0 | 0 → 0 |  |
| Second Sight (Custodes 29 → 4) |  | 100% → 100% | +1 → +3 | +1 → 0 | 0 → 0 |  |
| Reversal (Custodes 44 → 6) |  | 98% → 99% | +3 → +1 | +1 → −1 | 0 → 0 |  |
| Vigil (Custodes 76 → 11) |  | 22% → 22% | −2 → 0 | −1 → −3 | 0 → −1 |  |
| Aegiron (Custodes 84 → 12) |  | 69% → 68% | 0 → +1 | −2 → −1 | −1 → 0 |  |
| Zero (Nullarii 1 → 1) |  | 1% → 0% | −5 → −5 | −1 → −1 | 0 → 0 |  |
| Paradox (Nullarii 9 → 2) | ✏️ | 2% → 0% | −4 → −7 | 0 → −1 | +6 → +3 |  |
| Ashen (Nullarii 17 → 3) | ✏️ | 100% → 100% | +57 → +56 | +41 → +44 | +12 → +14 |  |
| Morrowshade (Nullarii 25 → 4) |  | 48% → 46% | −10 → −10 | −2 → −2 | 0 → −1 |  |
| Gravemind (Nullarii 41 → 6) | ✏️ | 93% → 78% | +2 → +2 | +4 → +1 | +1 → +1 |  |
| Nullchild (Nullarii 49 → 7) |  | 3% → 4% | −17 → −17 | −6 → −5 | −1 → −1 |  |
| Black Echo (Nullarii 65 → 9) |  | 45% → 45% | −10 → −11 | −6 → −4 | 0 → 0 |  |
| Maledict (Nullarii 73 → 10) |  | 64% → 61% | −5 → −6 | −6 → −6 | −1 → 0 |  |
| Oblivion (Nullarii 81 → 11) |  | 27% → 29% | −4 → −7 | −7 → −9 | −3 → −4 |  |
| Vesper Null (Nullarii 88 → 12) | ✏️ | 61% → 60% | −7 → −8 | −12 → −13 | −6 → −5 |  |
| Faded One (Reliquiae 9 → 2) |  | 0% → 0% | +1 → −2 | −1 → 0 | 0 → 0 |  |
| Unwritten (Reliquiae 15 → 3) |  | 0% → 0% | −8 → −6 | −3 → −3 | 0 → 0 |  |
| Afterimage (Reliquiae 46 → 7) | ✏️ | 23% → 28% | −5 → −6 | −4 → −3 | −1 → −2 |  |
| Archivist (Reliquiae 54 → 8) |  | 78% → 75% | +34 → +38 | +61 → +60 | +54 → +55 |  |
| Mnemos (Reliquiae 69 → 10) | ✏️ | 12% → 10% | −14 → −12 | −18 → −13 | −4 → −5 |  |
| Echo Prime (Reliquiae 77 → 11) |  | 48% → 47% | −4 → −3 | −6 → −7 | +1 → +1 |  |
| Palimpsest (Reliquiae 84 → 12) |  | 46% → 45% | −6 → −5 | −14 → −14 | −5 → −7 |  |
| Ascendant (Dominari 4 → 1) | ✏️ | 46% → 45% | +4 → +5 | +4 → +5 | +1 → +2 |  |
| Rebel (Dominari 12 → 2) | ✏️ | 67% → 71% | +1 → −1 | 0 → −1 | 0 → 0 |  |
| Fury (Dominari 20 → 3) | ✏️ | 100% → 100% | +26 → +27 | +14 → +14 | +4 → +4 |  |
| Challenger (Dominari 28 → 4) | ✏️ | 52% → 52% | −6 → −5 | 0 → −1 | +1 → 0 |  |
| Bloodmark (Dominari 35 → 5) | ✏️ | 67% → 63% | −6 → −4 | −1 → −2 | 0 → −1 |  |
| Ravager (Dominari 74 → 10) |  | 25% → 26% | −7 → −7 | −8 → −6 | −3 → −2 |  |
| Praetor (Dominari 82 → 11) | ✏️ | 50% → 49% | +1 → +1 | +2 → +1 | −1 → 0 |  |
| Equalis (Concordia 7 → 2) | ✏️ | 0% → 1% | +10 → +16 | 0 → +1 | 0 → 0 |  |
| Pax (Concordia 15 → 3) |  | 0% → 0% | −7 → −6 | 0 → 0 | 0 → 0 |  |
| Symmetra (Concordia 39 → 6) | ✏️ | 83% → 88% | −2 → 0 | +5 → +6 | +3 → +1 |  |
| Evenhand (Concordia 47 → 7) | ✏️ | 29% → 29% | +3 → +1 | −2 → −2 | 0 → 0 |  |
| Balancer (Concordia 71 → 10) | ✏️ | 13% → 14% | +1 → +4 | −1 → +1 | 0 → +1 |  |
| Invariant (Axiomata 8 → 2) | ✏️ | 100% → 100% | +11 → +11 | +3 → +4 | +1 → +1 |  |
| Measure (Axiomata 39 → 6) | ✏️ | 45% → 43% | −5 → −5 | −2 → −1 | 0 → −1 |  |
| Axiom (Axiomata 55 → 8) |  | 24% → 25% | +1 → +3 | −1 → −2 | 0 → −1 |  |
| Veritas (Axiomata 80 → 11) | ✏️ | 2% → 2% | +1 → +1 | −2 → −1 | −1 → 0 |  |
| Wildcard (Conflux 11 → 2) |  | 99% → 99% | +70 → +67 | 0 → 0 | 0 → 0 |  |
| Metamorph (Conflux 27 → 4) |  | 79% → 77% | +14 → +16 | +13 → +15 | +8 → +7 |  |
| Switch (Conflux 51 → 7) | ✏️ | 36% → 36% | −7 → −8 | +15 → +16 | +12 → +13 |  |
| Shift (Conflux 75 → 10) | ✏️ | 100% → 100% | +13 → +15 | +19 → +21 | +7 → +9 |  |

Prese decise da un pareggio (vince il valore stampato più basso), con i poteri:

| Scala | 2 giocatori | 4 giocatori | 8 giocatori |
|---|---|---|---|
| 1–99 | 0,8% | 0,9% | 1,4% |
| 1–13 | 1,5% | 3,8% | 6,8% |

<!-- /dati -->
