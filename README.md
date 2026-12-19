# Delitto a Villa Corvo

Gioco investigativo da tavolo in stile giallo, da giocare nel browser **online con gli amici** oppure **contro il computer**. Non serve installare niente: basta aprire il link da telefono, tablet o PC.

> Il conte Corvo è stato assassinato. Chi è stato, con quale arma e in quale stanza?

**Gioca qui:** https://TUO-UTENTE.github.io/noalibi/

---

## Caratteristiche

- Tabellone con 9 stanze, corridoi, porte e passaggi segreti
- 6 sospettati, 6 armi e 9 stanze, con le regole classiche del genere: dadi, ipotesi, smentite e accusa finale
- **Multigiocatore online** da 3 a 6 giocatori, ognuno dal proprio dispositivo, con un codice partita di 5 lettere
- Le carte restano segrete: ognuno vede solo le proprie
- **Giocatori del computer** per riempire i posti liberi. Ragionano sulle ipotesi degli altri e accusano solo quando sono sicuri
- Taccuino dell'investigatore che si aggiorna da solo, con segni personali (✗ ? ✓)
- Cronaca di tutte le mosse
- Regole complete dentro il gioco (pulsante **Come si gioca**)
- Un solo file HTML, nessun server da gestire

## Come si gioca online

1. Chi organizza apre il gioco, scrive il proprio nome e preme **Crea una partita**.
2. Manda agli amici il **codice di 5 lettere** oppure il **link d'invito**.
3. Gli amici aprono il link, scrivono il loro nome e premono **Entra**.
4. Ognuno sceglie il proprio personaggio. Chi organizza può aggiungere giocatori del computer: servono almeno 3 giocatori, al massimo 6.
5. Chi organizza preme **Inizia la partita**.

**Cose da sapere**
- La partita gira sul dispositivo di chi l'ha creata: **deve tenere la pagina aperta** fino alla fine.
- Se un giocatore perde la connessione, il computer gioca al posto suo. Può rientrare ricaricando la pagina con **lo stesso nome e lo stesso codice**.

## Regole in breve

- All'inizio un sospettato, un'arma e una stanza finiscono nella **busta**: sono la soluzione. Le altre carte vengono distribuite ai giocatori.
- Nel tuo turno **tiri i dadi** e ti muovi nei corridoi fino al numero uscito, senza diagonali e senza passare sulle altre pedine. Per entrare in una stanza basta raggiungere una porta, segnata dal bordo rosso.
- Dalle stanze d'angolo puoi usare il **passaggio segreto** (Studio ↔ Cucina, Salotto ↔ Serra) al posto dei dadi.
- Appena entri in una stanza fai un'**ipotesi**: sospettato + arma + la stanza in cui sei. Gli altri giocatori, in ordine, devono mostrarti una carta che la smentisce. La vedi solo tu.
- Chi viene trascinato in una stanza da un'ipotesi può farne una da lì al turno successivo, senza muoversi.
- Quando pensi di sapere la soluzione fai l'**accusa**. Ognuno può accusare una sola volta: se è giusta vinci, se è sbagliata sei eliminato ma continui a mostrare le carte.

Le regole complete sono nel gioco, con il pulsante **Come si gioca**.

## Pubblicazione su GitHub Pages

1. Carica `index.html` (e questo `README.md`) nella radice del repository `noalibi`.
2. Vai su **Settings → Pages**.
3. In **Source** scegli *Deploy from a branch*, branch `main`, cartella `/ (root)`, poi premi **Save**.
4. Dopo un paio di minuti il gioco è online su `https://TUO-UTENTE.github.io/noalibi/`.

## Come funziona

- **Tutto in un file:** HTML, CSS e JavaScript stanno insieme in `index.html`.
- **Connessione tra giocatori:** usa [PeerJS](https://peerjs.com/) (v1.5.4, caricato da unpkg). I dispositivi si collegano direttamente tra loro con WebRTC, e il server pubblico gratuito di PeerJS serve solo a farli trovare.
- **Architettura:** il dispositivo di chi crea la partita fa da "arbitro". Tiene la soluzione e le carte di tutti, applica le regole, muove i giocatori del computer e manda a ogni giocatore solo le informazioni che può vedere.
- **Salvataggi locali:** il nome e i segni del taccuino restano salvati nel browser (`localStorage`).

## Note

Gioco amatoriale non ufficiale, ispirato ai classici giochi di deduzione. Personaggi, nomi e grafica sono originali e non hanno legami con marchi registrati.
