# Briscolatro

La Briscola, giocata come un roguelike: quaranta carte napoletane, Jolly da bisca, Boss che barano. Gira nel browser, si installa come app e funziona senza rete.

Si gioca qui: https://briscolatro.subarubaracca.it/

## Come funziona

- Ogni manche è una vera partita di Briscola: tre carte in mano, venti prese.
- Ogni presa vinta vale **Chips × Mult**. Per passare serve l'obiettivo della manche.
- Un torneo ha otto Ante, ognuno con un Tavolo e un Boss. In mezzo c'è la bottega.
- In bottega si comprano Jolly, Carte Sola, bustine, tagliandi e le **lezioni del Nonno**, che alzano di livello un tipo di presa.
- A manche vinta puoi **alzarti dal tavolo** e incassare, o restare per i punti Briscola.
- La **partita del giorno** ha lo stesso mazzo e le stesse carte per tutti.

## Sviluppo

```bash
npm install
npm run dev        # http://localhost:3000
npm run lint       # controllo dei tipi
npm test           # test del motore
npm run sim        # simulatore di bilanciamento: sei stili di gioco
npm run build
```

La CI usa `bun install --frozen-lockfile`: se cambi le dipendenze, aggiorna anche `bun.lock`.

| Cartella | Contenuto |
| --- | --- |
| `src/game` | Regole, punteggio, AI, salvataggi. Funzioni pure, senza React |
| `src/game/__sim__` | Il simulatore, che usa le stesse funzioni del gioco |
| `src/data` | Jolly, Carte Sola, mazzi, Boss, avversari |
| `scripts/art` | I disegni, scritti in codice: ritratti, Jolly, locali e dorso. `npm run art` li rigenera |
| `src/services` | Suoni e musica. `songs.ts` contiene i brani, una nota alla volta |
| `src/components` | Schermate. `diegetic/` contiene i materiali: carta, scontrini, finestre |
| `src/hooks` | Stato permanente: progressi, albo, impostazioni, salvataggio |

Ogni push su `main` pubblica il sito. Le scelte di bilanciamento sono in `DESIGN.md`.

Il font è [Jersey 15](https://fonts.google.com/specimen/Jersey+15), licenza SIL Open Font License 1.1.
