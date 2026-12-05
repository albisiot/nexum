# Simulazione: quante carte per fazione (29 ottobre 2026)

Con 4 giocatori e 4 fazioni da 13 carte, ognuno ha in media 3,25 carte per fazione. Qui si vede come cambia
da 2 a 8 giocatori, e cosa succede da 5 a 8 giocatori se le fazioni crescono fino a 22 carte.

**Come è fatta** (`scripts/simulazione-fazioni.mjs`): una fazione per giocatore e tutte le carte distribuite,
quindi carte in mano = carte per fazione = prese della mano. Per ogni configurazione ci sono 100.000
distribuzioni per le statistiche sulle mani e 20.000 mani giocate per quelle sulle prese.
Le mani sono giocate a caso con il solo obbligo di rispondere alla fazione d'apertura, senza poteri né
Contratti. I numeri sulle mani sono esatti (controllati con il calcolo). Quelli sulle prese sono indicativi,
perché un giocatore vero sceglie quali fazioni svuotare.

**Come leggere le colonne**

- **Media per fazione**: carte in mano ÷ fazioni nel mazzo.
- **0 carte, 1, 2…**: probabilità che un giocatore abbia esattamente quel numero di carte di una certa fazione.
- **Fazioni mancanti per mano**: di quante fazioni, in media, un giocatore non ha nemmeno una carta.
- **Mani con almeno una fazione mancante**: quante mani partono già senza una fazione.
- **Fazione più lunga**: quante carte ha, in media, la fazione più numerosa in mano.
- **Rispondono alla fazione**: quanti giocatori, escluso chi apre, possono rispondere alla fazione d'apertura.
- **Prese in cui rispondono tutti**: nessuno è costretto a scartare.
- **Carte in gara per presa**: carte della fazione d'apertura nella presa, compresa quella di chi apre.
  Sono le sole che possono vincere.
- **Vince chi apre**: quante prese vince chi le apre.

## In sintesi

- **Il riferimento, 4 giocatori × 13 carte**: 3,25 carte a fazione. Solo il 5% delle mani parte senza una
  fazione, alla prima presa rispondono tutti nel 95% dei casi e in una presa sono in gara 3,1 carte su 4.
- **Con 13 carte, da 5 giocatori in su cambia in fretta.** A 6 giocatori il 40% delle mani parte senza una
  fazione, a 8 l'82%. A 8 giocatori alla prima presa rispondono tutti solo nel 18% dei casi.
- **La media non basta.** A parità di media, più fazioni ci sono e più è facile che una manchi:
  5 giocatori × 16 carte (media 3,20) danno l'8,9% di mani senza una fazione, contro il 5,1% di 4 × 13.
- **Chi apre conta di più quando i giocatori sono tanti.** Con 4 giocatori chi apre vince il 38% delle prese
  (la quota "giusta" sarebbe il 25%), con 8 giocatori il 28% (la quota giusta sarebbe il 12,5%):
  molti non possono rispondere e la presa si decide tra poche carte.
- **Fino a 22 carte, 5 e 6 giocatori si avvicinano ai 4, 7 e 8 no.** Con 22 carte, 8 giocatori stanno tra
  i 5 e i 6 giocatori di oggi.

Quante carte per fazione servono per avere mani come con 4 giocatori × 13:

| Giocatori | Per una media di 3,25 | Per avere ≈5% di mani senza una fazione | Mani senza una fazione con 22 carte |
|---|---|---|---|
| 5 | 17 | 19 | 2,0% |
| 6 | 20 | 24 | 7,2% |
| 7 | 23 | 30 | 17,2% |
| 8 | 26 | 36 | 31,5% |

**Quanto costa** aumentare le carte:

- **Mani più lunghe**: 22 carte vogliono dire 22 prese invece di 13, il 70% in più.
- **Più personaggi da disegnare**: ogni fazione può finire in una partita da 8, quindi servono 8 × 22 = 176
  personaggi, 72 più di oggi.
- **Modifiche al gioco**: oggi motore ed Editor richiedono 13 carte per fazione, e i Contratti con intervalli
  di prese ("presa 13", "ultime 3") sono pensati su 13 prese.

## Parte 1 — 13 carte per fazione, da 2 a 8 giocatori

| Giocatori | Media per fazione | 0 carte | 1 | 2 | 3 | 4 | 5 | 6+ | Fazioni mancanti per mano | Mani con almeno una fazione mancante | Fazione più lunga |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 2 | 6,50 | 0,0% | 0,0% | 0,1% | 0,8% | 5,0% | 15,9% | 78,3% | 0,00 | 0,0% | 7,6 |
| 3 | 4,33 | 0,1% | 1,5% | 7,5% | 18,7% | 27,5% | 24,7% | 20,0% | 0,00 | 0,4% | 5,8 |
| **4** | **3,25** | 1,3% | 8,0% | 20,6% | 28,6% | 23,8% | 12,5% | 5,2% | 0,05 | **5,1%** | 4,9 |
| 5 | 2,60 | 3,9% | 16,3% | 28,7% | 27,6% | 16,0% | 5,9% | 1,6% | 0,19 | 18,9% | 4,3 |
| 6 | 2,17 | 7,5% | 23,8% | 31,6% | 23,2% | 10,4% | 2,9% | 0,6% | 0,45 | 40,5% | 4,0 |
| 7 | 1,86 | 11,5% | 29,4% | 31,7% | 18,8% | 6,8% | 1,6% | 0,3% | 0,81 | 63,7% | 3,7 |
| 8 | 1,63 | 15,7% | 33,5% | 30,2% | 15,0% | 4,6% | 0,9% | 0,1% | 1,25 | 82,1% | 3,5 |

| Giocatori | Rispondono alla fazione (1ª presa) | Rispondono (media della mano) | Rispondono tutti (1ª presa) | Rispondono tutti (media della mano) | Carte in gara per presa | Vince chi apre |
|---|---|---|---|---|---|---|
| 2 | 100,0% | 83,6% | 100,0% | 83,6% | 1,8 su 2 | 58,1% |
| 3 | 99,8% | 77,0% | 99,6% | 64,9% | 2,5 su 3 | 44,7% |
| **4** | 98,3% | 71,6% | **94,9%** | 49,1% | 3,1 su 4 | 38,1% |
| 5 | 95,2% | 67,0% | 81,3% | 35,9% | 3,7 su 5 | 34,0% |
| 6 | 91,0% | 62,9% | 59,3% | 25,0% | 4,1 su 6 | 31,4% |
| 7 | 86,6% | 59,2% | 36,0% | 15,1% | 4,6 su 7 | 29,4% |
| 8 | 82,0% | 55,9% | 18,4% | 7,1% | 4,9 su 8 | 28,1% |

## Parte 2 — da 5 a 8 giocatori, da 13 a 22 carte per fazione

Le prime tre tabelle riassumono, le tabelle complete sono in fondo. Piccole differenze rispetto alla
Parte 1 nella colonna da 13 carte sono il margine della simulazione.

**Media di carte per fazione** (4 × 13 = 3,25)

| Giocatori | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 | 21 | 22 |
|---|---|---|---|---|---|---|---|---|---|---|
| 5 | 2,60 | 2,80 | 3,00 | 3,20 | 3,40 | 3,60 | 3,80 | 4,00 | 4,20 | 4,40 |
| 6 | 2,17 | 2,33 | 2,50 | 2,67 | 2,83 | 3,00 | 3,17 | 3,33 | 3,50 | 3,67 |
| 7 | 1,86 | 2,00 | 2,14 | 2,29 | 2,43 | 2,57 | 2,71 | 2,86 | 3,00 | 3,14 |
| 8 | 1,63 | 1,75 | 1,88 | 2,00 | 2,13 | 2,25 | 2,38 | 2,50 | 2,63 | 2,75 |

**Mani con almeno una fazione mancante** (4 × 13 = 5,1%)

| Giocatori | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 | 21 | 22 |
|---|---|---|---|---|---|---|---|---|---|---|
| 5 | 18,7% | 14,7% | 11,6% | 8,9% | 7,0% | 5,5% | 4,3% | 3,3% | 2,6% | 2,0% |
| 6 | 40,5% | 33,9% | 28,2% | 23,5% | 19,2% | 15,9% | 13,0% | 10,7% | 8,8% | 7,2% |
| 7 | 63,7% | 56,2% | 49,2% | 43,0% | 37,2% | 32,0% | 27,6% | 23,6% | 20,1% | 17,2% |
| 8 | 82,0% | 76,0% | 69,6% | 63,4% | 57,0% | 51,1% | 45,6% | 40,4% | 35,7% | 31,5% |

**Alla prima presa rispondono tutti** (4 × 13 = 94,9%)

| Giocatori | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 | 21 | 22 |
|---|---|---|---|---|---|---|---|---|---|---|
| 5 | 81,2% | 85,1% | 88,2% | 91,2% | 93,0% | 94,5% | 95,7% | 96,6% | 97,6% | 98,1% |
| 6 | 59,0% | 66,0% | 71,6% | 76,3% | 81,0% | 84,1% | 86,8% | 88,8% | 91,3% | 93,1% |
| 7 | 36,4% | 43,4% | 51,0% | 57,5% | 63,4% | 67,1% | 72,2% | 76,6% | 79,9% | 82,8% |
| 8 | 17,9% | 24,1% | 30,2% | 36,9% | 42,6% | 48,9% | 54,5% | 59,4% | 64,3% | 68,3% |

### Tabelle complete

| Giocatori | Carte/fazione | Media per fazione | 0 carte | 1 | 2 | 3 | 4 | 5 | 6+ | Fazioni mancanti per mano | Mani con almeno una fazione mancante | Fazione più lunga |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 5 | 13 | 2,60 | 3,8% | 16,3% | 28,7% | 27,6% | 16,0% | 5,9% | 1,6% | 0,19 | 18,7% | 4,3 |
| 5 | 14 | 2,80 | 3,0% | 13,7% | 26,3% | 28,0% | 18,5% | 7,9% | 2,7% | 0,15 | 14,7% | 4,6 |
| 5 | 15 | 3,00 | 2,3% | 11,4% | 23,8% | 28,0% | 20,5% | 9,9% | 4,1% | 0,12 | 11,6% | 4,9 |
| 5 | 16 | 3,20 | 1,8% | 9,5% | 21,3% | 27,3% | 22,2% | 12,0% | 5,9% | 0,09 | 8,9% | 5,1 |
| 5 | 17 | 3,40 | 1,4% | 7,8% | 18,9% | 26,3% | 23,4% | 14,1% | 8,1% | 0,07 | 7,0% | 5,4 |
| 5 | 18 | 3,60 | 1,1% | 6,5% | 16,6% | 24,8% | 24,2% | 16,0% | 10,8% | 0,05 | 5,5% | 5,6 |
| 5 | 19 | 3,80 | 0,9% | 5,3% | 14,5% | 23,3% | 24,4% | 17,7% | 13,9% | 0,04 | 4,3% | 5,9 |
| 5 | 20 | 4,00 | 0,7% | 4,3% | 12,6% | 21,6% | 24,4% | 19,2% | 17,3% | 0,03 | 3,3% | 6,1 |
| 5 | 21 | 4,20 | 0,5% | 3,5% | 10,9% | 19,8% | 23,9% | 20,3% | 21,0% | 0,03 | 2,6% | 6,4 |
| 5 | 22 | 4,40 | 0,4% | 2,9% | 9,3% | 18,0% | 23,2% | 21,2% | 25,0% | 0,02 | 2,0% | 6,6 |
| 6 | 13 | 2,17 | 7,5% | 23,7% | 31,7% | 23,2% | 10,4% | 2,9% | 0,6% | 0,45 | 40,5% | 4,0 |
| 6 | 14 | 2,33 | 6,1% | 21,0% | 30,5% | 24,8% | 12,5% | 4,1% | 1,0% | 0,37 | 33,9% | 4,2 |
| 6 | 15 | 2,50 | 5,0% | 18,4% | 29,0% | 25,9% | 14,6% | 5,4% | 1,7% | 0,30 | 28,2% | 4,4 |
| 6 | 16 | 2,67 | 4,1% | 16,0% | 27,3% | 26,6% | 16,6% | 6,9% | 2,5% | 0,25 | 23,5% | 4,7 |
| 6 | 17 | 2,83 | 3,3% | 14,0% | 25,5% | 26,9% | 18,3% | 8,5% | 3,5% | 0,20 | 19,2% | 4,9 |
| 6 | 18 | 3,00 | 2,7% | 12,1% | 23,6% | 26,8% | 19,8% | 10,1% | 4,8% | 0,16 | 15,9% | 5,1 |
| 6 | 19 | 3,17 | 2,2% | 10,4% | 21,7% | 26,4% | 21,1% | 11,8% | 6,4% | 0,13 | 13,0% | 5,3 |
| 6 | 20 | 3,33 | 1,8% | 9,0% | 19,8% | 25,7% | 22,1% | 13,3% | 8,2% | 0,11 | 10,7% | 5,5 |
| 6 | 21 | 3,50 | 1,5% | 7,7% | 17,9% | 24,8% | 22,9% | 14,8% | 10,3% | 0,09 | 8,8% | 5,8 |
| 6 | 22 | 3,67 | 1,2% | 6,6% | 16,2% | 23,7% | 23,3% | 16,2% | 12,7% | 0,07 | 7,2% | 6,0 |
| 7 | 13 | 1,86 | 11,5% | 29,4% | 31,6% | 18,8% | 6,8% | 1,6% | 0,3% | 0,81 | 63,7% | 3,7 |
| 7 | 14 | 2,00 | 9,7% | 26,9% | 31,5% | 20,7% | 8,5% | 2,3% | 0,5% | 0,68 | 56,2% | 3,9 |
| 7 | 15 | 2,14 | 8,2% | 24,4% | 31,0% | 22,4% | 10,2% | 3,1% | 0,7% | 0,58 | 49,2% | 4,1 |
| 7 | 16 | 2,29 | 7,0% | 22,0% | 30,2% | 23,7% | 11,9% | 4,1% | 1,1% | 0,49 | 43,0% | 4,3 |
| 7 | 17 | 2,43 | 5,9% | 19,8% | 29,1% | 24,8% | 13,7% | 5,1% | 1,6% | 0,41 | 37,2% | 4,5 |
| 7 | 18 | 2,57 | 5,0% | 17,7% | 27,8% | 25,6% | 15,3% | 6,3% | 2,3% | 0,35 | 32,0% | 4,7 |
| 7 | 19 | 2,71 | 4,2% | 15,8% | 26,4% | 26,0% | 16,8% | 7,6% | 3,1% | 0,30 | 27,6% | 4,9 |
| 7 | 20 | 2,86 | 3,6% | 14,1% | 25,0% | 26,2% | 18,2% | 8,9% | 4,2% | 0,25 | 23,6% | 5,1 |
| 7 | 21 | 3,00 | 3,0% | 12,5% | 23,4% | 26,1% | 19,4% | 10,2% | 5,3% | 0,21 | 20,1% | 5,3 |
| 7 | 22 | 3,14 | 2,5% | 11,1% | 21,9% | 25,8% | 20,4% | 11,5% | 6,7% | 0,18 | 17,2% | 5,5 |
| 8 | 13 | 1,63 | 15,6% | 33,6% | 30,2% | 15,0% | 4,6% | 0,9% | 0,1% | 1,25 | 82,0% | 3,5 |
| 8 | 14 | 1,75 | 13,6% | 31,3% | 30,8% | 17,0% | 5,8% | 1,3% | 0,2% | 1,09 | 76,0% | 3,7 |
| 8 | 15 | 1,88 | 11,8% | 29,1% | 31,0% | 18,7% | 7,2% | 1,8% | 0,4% | 0,94 | 69,6% | 3,8 |
| 8 | 16 | 2,00 | 10,2% | 26,9% | 30,8% | 20,4% | 8,6% | 2,5% | 0,6% | 0,82 | 63,4% | 4,0 |
| 8 | 17 | 2,13 | 8,8% | 24,8% | 30,5% | 21,8% | 10,1% | 3,2% | 0,8% | 0,71 | 57,0% | 4,2 |
| 8 | 18 | 2,25 | 7,6% | 22,8% | 29,9% | 23,0% | 11,5% | 4,0% | 1,2% | 0,61 | 51,1% | 4,4 |
| 8 | 19 | 2,38 | 6,6% | 20,8% | 29,1% | 23,9% | 13,0% | 4,9% | 1,7% | 0,53 | 45,6% | 4,6 |
| 8 | 20 | 2,50 | 5,7% | 19,0% | 28,1% | 24,7% | 14,4% | 5,9% | 2,2% | 0,46 | 40,4% | 4,8 |
| 8 | 21 | 2,63 | 5,0% | 17,3% | 27,0% | 25,2% | 15,7% | 6,9% | 2,9% | 0,40 | 35,7% | 4,9 |
| 8 | 22 | 2,75 | 4,3% | 15,7% | 25,8% | 25,5% | 16,9% | 8,0% | 3,7% | 0,35 | 31,5% | 5,1 |

| Giocatori | Carte/fazione | Rispondono alla fazione (1ª presa) | Rispondono (media della mano) | Rispondono tutti (1ª presa) | Rispondono tutti (media della mano) | Carte in gara per presa | Vince chi apre |
|---|---|---|---|---|---|---|---|
| 5 | 13 | 95,2% | 66,9% | 81,2% | 35,8% | 3,7 su 5 | 34,1% |
| 5 | 14 | 96,2% | 68,3% | 85,1% | 38,1% | 3,7 su 5 | 33,4% |
| 5 | 15 | 97,0% | 69,4% | 88,2% | 40,1% | 3,8 su 5 | 32,9% |
| 5 | 16 | 97,8% | 70,4% | 91,2% | 41,8% | 3,8 su 5 | 32,5% |
| 5 | 17 | 98,3% | 71,3% | 93,0% | 43,5% | 3,9 su 5 | 32,0% |
| 5 | 18 | 98,6% | 72,2% | 94,5% | 44,9% | 3,9 su 5 | 31,5% |
| 5 | 19 | 98,9% | 73,0% | 95,7% | 46,5% | 3,9 su 5 | 31,4% |
| 5 | 20 | 99,2% | 73,8% | 96,6% | 47,8% | 4,0 su 5 | 30,8% |
| 5 | 21 | 99,4% | 74,4% | 97,6% | 48,9% | 4,0 su 5 | 30,7% |
| 5 | 22 | 99,5% | 75,0% | 98,1% | 50,0% | 4,0 su 5 | 30,3% |
| 6 | 13 | 90,9% | 62,9% | 59,0% | 24,8% | 4,1 su 6 | 31,4% |
| 6 | 14 | 92,7% | 64,3% | 66,0% | 27,1% | 4,2 su 6 | 30,7% |
| 6 | 15 | 94,0% | 65,6% | 71,6% | 29,3% | 4,3 su 6 | 30,2% |
| 6 | 16 | 95,0% | 66,8% | 76,3% | 31,3% | 4,3 su 6 | 29,6% |
| 6 | 17 | 96,1% | 67,9% | 81,0% | 33,3% | 4,4 su 6 | 29,2% |
| 6 | 18 | 96,7% | 68,7% | 84,1% | 35,0% | 4,4 su 6 | 28,9% |
| 6 | 19 | 97,3% | 69,7% | 86,8% | 36,6% | 4,5 su 6 | 28,4% |
| 6 | 20 | 97,7% | 70,5% | 88,8% | 38,0% | 4,5 su 6 | 28,0% |
| 6 | 21 | 98,2% | 71,3% | 91,3% | 39,5% | 4,6 su 6 | 27,7% |
| 6 | 22 | 98,6% | 72,0% | 93,1% | 40,7% | 4,6 su 6 | 27,4% |
| 7 | 13 | 86,6% | 59,2% | 36,4% | 15,2% | 4,6 su 7 | 29,5% |
| 7 | 14 | 88,6% | 60,7% | 43,4% | 17,8% | 4,6 su 7 | 29,0% |
| 7 | 15 | 90,5% | 62,2% | 51,0% | 20,4% | 4,7 su 7 | 28,1% |
| 7 | 16 | 92,0% | 63,4% | 57,5% | 22,4% | 4,8 su 7 | 27,9% |
| 7 | 17 | 93,2% | 64,6% | 63,4% | 24,4% | 4,9 su 7 | 27,2% |
| 7 | 18 | 94,1% | 65,7% | 67,1% | 26,1% | 4,9 su 7 | 26,8% |
| 7 | 19 | 95,0% | 66,6% | 72,2% | 27,8% | 5,0 su 7 | 26,3% |
| 7 | 20 | 95,9% | 67,5% | 76,6% | 29,4% | 5,1 su 7 | 26,2% |
| 7 | 21 | 96,5% | 68,4% | 79,9% | 31,1% | 5,1 su 7 | 25,7% |
| 7 | 22 | 97,0% | 69,2% | 82,8% | 32,6% | 5,2 su 7 | 25,4% |
| 8 | 13 | 82,1% | 55,9% | 17,9% | 7,1% | 4,9 su 8 | 28,0% |
| 8 | 14 | 84,5% | 57,5% | 24,1% | 9,6% | 5,0 su 8 | 27,4% |
| 8 | 15 | 86,6% | 59,0% | 30,2% | 12,0% | 5,1 su 8 | 26,8% |
| 8 | 16 | 88,4% | 60,4% | 36,9% | 14,4% | 5,2 su 8 | 26,0% |
| 8 | 17 | 89,9% | 61,6% | 42,6% | 16,7% | 5,3 su 8 | 25,7% |
| 8 | 18 | 91,3% | 62,8% | 48,9% | 18,7% | 5,4 su 8 | 25,3% |
| 8 | 19 | 92,4% | 63,8% | 54,5% | 20,5% | 5,5 su 8 | 24,9% |
| 8 | 20 | 93,4% | 64,8% | 59,4% | 22,2% | 5,5 su 8 | 24,4% |
| 8 | 21 | 94,3% | 65,7% | 64,3% | 23,7% | 5,6 su 8 | 24,1% |
| 8 | 22 | 95,0% | 66,6% | 68,3% | 25,1% | 5,7 su 8 | 23,8% |
