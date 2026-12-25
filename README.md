# Delitto a Villa Corvo

Gioco investigativo da tavolo in stile giallo, da giocare nel browser **online con gli amici** oppure **contro il computer**. Basta aprire il link da telefono, tablet o PC. Se vuoi, puoi anche **installarlo come un'app**, con la sua icona nella schermata Home.

> Il conte Corvo è stato assassinato. Chi è stato, con quale arma e in quale stanza?

**Gioca qui:** https://fgiuri.github.io/noalibi/

---

## Caratteristiche

- Tabellone con 9 stanze, corridoi, porte e passaggi segreti
- 6 sospettati, 6 armi e 9 stanze, con le regole classiche del genere: dadi, ipotesi, smentite e accusa finale
- **Multigiocatore online** da 3 a 6 giocatori, ognuno dal proprio dispositivo, con un codice partita di 5 lettere
- **Funziona anche tra reti diverse**: ognuno può usare i propri dati (4G/5G) o una Wi-Fi diversa
- Le carte restano segrete: ognuno vede solo le proprie
- Se le carte non si dividono in parti uguali, quelle in più vanno **a rotazione**: ogni partita tocca a giocatori diversi
- Il **codice partita** resta visibile anche durante il gioco, con il pulsante per copiare il link
- **Giocatori del computer** per riempire i posti liberi. Ragionano sulle ipotesi degli altri e accusano solo quando sono sicuri
- Taccuino dell'investigatore che si aggiorna da solo, con segni personali (✗ ? ✓). Si azzera a ogni nuova partita e compare anche nelle finestre di ipotesi e accusa
- **Avvisi sonori** (e vibrazione sul telefono) quando tocca a te e quando devi smentire. Si spengono con il pulsante 🔊 in alto
- Cronaca di tutte le mosse
- Regole complete dentro il gioco (pulsante **Come si gioca**)
- **Installabile come app** su Android, iPhone, iPad e PC, e giocabile contro il computer anche senza internet
- Nessun server da gestire

## Come si gioca online

1. Chi organizza apre il gioco, scrive il proprio nome e preme **Crea una partita**.
2. Manda agli amici il **codice di 5 lettere** oppure il **link d'invito**.
3. Gli amici aprono il link, scrivono il loro nome e premono **Entra**.
4. Ognuno sceglie il proprio personaggio. Chi organizza può aggiungere giocatori del computer: servono almeno 3 giocatori, al massimo 6.
5. Chi organizza preme **Inizia la partita**.

**Cose da sapere**
- La partita gira sul dispositivo di chi l'ha creata: **deve tenere la pagina aperta** fino alla fine.
- Non serve stare sulla stessa Wi-Fi. Se il collegamento diretto non riesce (succede spesso con i dati del telefono), dopo qualche secondo il gioco passa da solo al **ponte**: entrare richiede circa 4 secondi in più, poi si gioca normalmente.
- **Rientrare è sempre possibile**, anche a partita iniziata. Se riapri il gioco sullo stesso telefono rientri da solo, senza scrivere niente. Da un altro telefono basta scrivere **lo stesso nome** e il codice, che resta visibile nel riquadro *Giocatori*.
- Se il telefono va in standby o cambi app, al ritorno il gioco **si ricollega da solo**. Chi è disconnesso ha 30 secondi per tornare, poi il computer gioca al posto suo finché non rientra.
- Se chi ha creato la partita chiude il gioco, riaprendolo trova il pulsante **Riprendi la tua partita**: la partita riparte da dove era e gli altri si ricollegano da soli.
- Durante la partita lo schermo resta acceso, dove il browser lo permette.

## Installare il gioco come app

- **Android (Chrome):** apri il link e premi **Installa il gioco** in alto, oppure dal menu ⋮ scegli **Installa app** / **Aggiungi a schermata Home**.
- **iPhone e iPad:** apri il link con **Safari**, tocca **Condividi** (il quadrato con la freccia in su) e poi **Aggiungi alla schermata Home**.
- **PC (Chrome o Edge):** premi **Installa il gioco** in alto, oppure l'icona di installazione a destra nella barra degli indirizzi.

Una volta installato si apre a schermo intero dalla sua icona. Senza internet puoi giocare contro il computer; per giocare con gli amici serve la connessione.

## Regole in breve

- All'inizio un sospettato, un'arma e una stanza finiscono nella **busta**: sono la soluzione. Le altre carte vengono distribuite ai giocatori.
- Nel tuo turno **tiri i dadi** e ti muovi nei corridoi fino al numero uscito, senza diagonali e senza passare sulle altre pedine. Per entrare in una stanza basta raggiungere una porta, segnata dal bordo rosso.
- Dalle stanze d'angolo puoi usare il **passaggio segreto** (Studio ↔ Cucina, Salotto ↔ Serra) al posto dei dadi.
- Appena entri in una stanza fai un'**ipotesi**: sospettato + arma + la stanza in cui sei. Gli altri giocatori, in ordine, devono mostrarti una carta che la smentisce. La vedi solo tu.
- Chi viene trascinato in una stanza da un'ipotesi può farne una da lì al turno successivo, senza muoversi.
- Quando pensi di sapere la soluzione fai l'**accusa**. Ognuno può accusare una sola volta: se è giusta vinci, se è sbagliata sei eliminato ma continui a mostrare le carte.

Le regole complete sono nel gioco, con il pulsante **Come si gioca**.

## Come funziona

- **File:** il gioco (HTML, CSS e JavaScript) sta tutto in `index.html`. `manifest.webmanifest` e `sw.js` lo rendono installabile; `icons` contiene le icone, `fonts` i caratteri e `lib` la libreria PeerJS e il ponte per reti diverse.
- **Service worker:** salva i file sul dispositivo. Scarica sempre la versione più recente quando c'è internet e usa quella salvata quando sei offline.
- **Connessione tra giocatori:** usa [PeerJS](https://peerjs.com/) (v1.5.4, inclusa in `lib/`). I dispositivi si collegano direttamente tra loro con WebRTC, e il server pubblico gratuito di PeerJS serve solo a farli trovare.
- **Ponte per reti diverse:** con i dati mobili il collegamento diretto spesso è bloccato dall'operatore. In quel caso i messaggi passano da un server MQTT pubblico e gratuito (`broker.emqx.io`, oppure `broker.hivemq.com` se il primo non risponde). Sono **cifrati da un capo all'altro** (ECDH + AES-GCM): il server vede solo dati illeggibili, quindi le carte restano segrete. Il codice è in `lib/ponte.js`.
- **Architettura:** il dispositivo di chi crea la partita fa da "arbitro". Tiene la soluzione e le carte di tutti, applica le regole, muove i giocatori del computer e manda a ogni giocatore solo le informazioni che può vedere.
- **Salvataggi locali:** il nome, i segni del taccuino e la scelta del suono restano salvati nel browser (`localStorage`). I segni del taccuino sono legati alla partita: se ricarichi la pagina restano, con una nuova partita si azzerano.
- **Suoni:** sono generati dal browser (Web Audio), senza file audio. Sul telefono c'è anche una breve vibrazione.

## Note

Gioco amatoriale non ufficiale, ispirato ai classici giochi di deduzione. Personaggi, nomi e grafica sono originali e non hanno legami con marchi registrati.
