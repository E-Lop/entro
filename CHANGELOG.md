# Changelog

Tutte le modifiche rilevanti al progetto Entro sono documentate in questo file.

Il formato segue [Keep a Changelog](https://keepachangelog.com/it/1.1.0/)
e il progetto aderisce al [Semantic Versioning](https://semver.org/lang/it/).

## [1.25.15] - 2027-01-02

### Changed
- **«Dati da Open Food Facts» resta anche se modifichi il nome o le note trovati** ([entro-mobile#415](https://github.com/E-Lop/entro-mobile/issues/415), gemella nell'app nativa). La riga spariva appena nessun campo aveva più il valore esatto della ricerca: se il nome era l'ultimo dato rimasto, cambiare «Piselli» in «Piselli surgelati» la toglieva. Le condizioni di Open Food Facts la chiedono anche per le opere derivate, quindi ora il nome e le note riempiti dall'ultima ricerca contano se non sono vuoti, anche riscritti. Per quantità e categoria non cambia niente.

## [1.25.14] - 2027-01-02

### Fixed
- **Al primo utilizzo il suggerimento dello swipe non sposta più una card che stai usando** ([#345](https://github.com/E-Lop/entro/issues/345)). Due secondi dopo la comparsa della lista la prima card fa un piccolo movimento. Lo faceva anche se l'avevi già aperta, e tornava chiusa sopra l'editor della quantità. Ora il primo swipe sulla card lo annulla, e da lì in poi vale come visto.

## [1.25.13] - 2027-01-02

### Fixed
- **Con la card aperta, la quantità segue ciò che cambia su un altro dispositivo** ([#348](https://github.com/E-Lop/entro/issues/348)). Dopo un tuo salvataggio l'editor restava fermo sul tuo numero finché non chiudevi la card: «+» e «−» partivano da lì, e la quantità scritta da un altro membro andava persa. Una modifica non ancora salvata resta tua, a meno che tu non torni al numero di partenza.

## [1.25.12] - 2027-01-02

### Fixed
- **Se più modifiche in fila allo stesso alimento non si salvano, la lista torna a ciò che il server ha davvero** ([#346](https://github.com/E-Lop/entro/issues/346)). Con il server irraggiungibile poteva restare un valore mai salvato finché la lista non si rileggeva: la foto cambiata offline lasciava un riferimento a un'immagine che sul telefono non c'è più, e un alimento creato ed eliminato offline ricompariva. Scrivendo due volte la stessa quantità, se falliva la prima spariva anche la seconda, ancora da salvare.

## [1.25.11] - 2027-01-02

### Security
- **`ws` portato da 8.23.1 a 8.23.4 e `js-yaml` da 4.3.2 a 4.3.3** ([#353](https://github.com/E-Lop/entro/issues/353)). Chiudono quattro advisory di `ws` ([GHSA-rx28-c24h-x234](https://github.com/advisories/GHSA-rx28-c24h-x234), [GHSA-w7p6-25gg-jppr](https://github.com/advisories/GHSA-w7p6-25gg-jppr), [GHSA-8862-65x6-997w](https://github.com/advisories/GHSA-8862-65x6-997w), [GHSA-25qv-j4h4-x525](https://github.com/advisories/GHSA-25qv-j4h4-x525)) e una di `js-yaml` ([GHSA-2xrw-5p2q-h55j](https://github.com/advisories/GHSA-2xrw-5p2q-h55j)). Nell'app pubblicata non cambia niente: `ws` arriva da `@supabase/realtime-js` ma non entra nella build, perché il browser usa il suo `WebSocket`, e `js-yaml` lo usa solo il lint. `npm update ws js-yaml` cambia nel lock solo quelle due voci.
- **Due advisory nuove di `glob` entrano fra quelle accettate** in `scripts/weekly-audit.mjs`: [GHSA-ph72-6qx5-m2gq](https://github.com/advisories/GHSA-ph72-6qx5-m2gq) e [GHSA-w4g8-mp59-hhc3](https://github.com/advisories/GHSA-w4g8-mp59-hhc3). La correzione è solo nella serie 15, e `workbox-build` chiede la 11. Le condizioni per sfruttarle qui mancano: la valutazione è nella [#253](https://github.com/E-Lop/entro/issues/253).

## [1.25.10] - 2027-01-02

### Fixed
- **Ciò che hai appena fatto resta in lista anche se la lista si aggiorna mentre si salva** ([#349](https://github.com/E-Lop/entro/issues/349)). Con la connessione lenta, tornare sull'app o una modifica di un altro membro riportava la quantità vecchia, faceva ricomparire un alimento eliminato e nascondeva quello creato offline. Salvando il modulo in quel momento, la quantità vecchia tornava davvero. Le modifiche degli altri continuano ad arrivare.

## [1.25.9] - 2027-01-02

### Changed
- **Di un E2E fallito e poi passato a un nuovo tentativo restano la traccia e i log** ([#336](https://github.com/E-Lop/entro/issues/336)). La corsa resta verde e carica lo stesso artifact di una rossa, con il tentativo fallito; prima non restava niente. Registrare tutti i test allunga il passo degli E2E di 49 secondi: da 235 a 284, mediana di 5 corse. Le tracce non hanno la sequenza di immagini, che ne costava altri 29.

## [1.25.8] - 2027-01-02

### Fixed
- **Due modifiche ravvicinate non tornano più alla prima mentre la seconda si salva** ([#343](https://github.com/E-Lop/entro/issues/343)). Con la connessione lenta la lista mostrava per un po' la quantità di mezzo. Riaprendo la card in quel momento, «Modifica completa» partiva da quella, e salvando il modulo l'ultima andava persa.

## [1.25.7] - 2027-01-01

### Fixed
- **Se il salvataggio della quantità fallisce, l'editor rapido torna a quella salvata, e riscrivere lo stesso numero funziona** ([#342](https://github.com/E-Lop/entro/issues/342)). Il numero non salvato restava nell'editor come se lo fosse, e il secondo tentativo andava perso senza avviso. Se mentre arriva l'errore stai già scrivendo un altro numero, il tuo resta e si salva.
- **L'editor rapido aperto segue la quantità cambiata da un altro dispositivo**, finché non la modifichi tu ([#342](https://github.com/E-Lop/entro/issues/342)). Mostrava quella di quando l'avevi aperto.

## [1.25.6] - 2027-01-01

### Fixed
- **Aprendo una card con lo swipe, l'editor della quantità resta aperto e si vede tutto, ovunque sia la card** ([#339](https://github.com/E-Lop/entro/issues/339)). Se non era tutta visibile si richiudeva da sola appena aperta: il browser faceva scorrere la pagina verso l'editor, e lo scroll chiude la card. Ora la pagina si sposta quanto basta a mostrarla tutta, e la card si chiude solo se scorri tu. Resta aperta anche mentre scrivi, se la tastiera lascia poco spazio. Grazie a [Yheo-Nr1](https://github.com/Yheo-Nr1), che ha aperto la correzione da cui parte questa ([#341](https://github.com/E-Lop/entro/pull/341)).

## [1.25.5] - 2027-01-01

### Fixed
- **L'editor rapido salva il numero che stai scrivendo, comunque si chiuda la card** ([#338](https://github.com/E-Lop/entro/issues/338)). Chiudendola con lo swipe, aprendone un'altra o scorrendo la lista mentre scrivevi, il numero andava perso senza avviso.
- **«Modifica completa» apre il modulo con la quantità appena cambiata** ([#338](https://github.com/E-Lop/entro/issues/338)). Si apriva con quella di prima, e salvando il modulo la quantità vecchia tornava al posto della nuova.
- **Un campo lasciato vuoto non aggiunge più una quantità a un alimento che non ce l'ha** ([#338](https://github.com/E-Lop/entro/issues/338)). Prima diventava il minimo dell'unità, per esempio 1.

## [1.25.4] - 2026-12-30

### Fixed
- **Dopo una scansione, chiudere il form chiede sempre conferma** ([#331](https://github.com/E-Lop/entro/issues/331)). Per un istante, appena i dati del prodotto comparivano nei campi, Esc chiudeva il form senza chiedere niente e i dati andavano persi.

## [1.25.3] - 2026-12-30

### Changed
- **La scansione legge solo i codici dei prodotti: EAN-13, EAN-8 e UPC-A** ([#330](https://github.com/E-Lop/entro/issues/330)). Un QR o un'etichetta di magazzino inquadrati per sbaglio finivano nell'alimento come codice a barre. Ora lo scanner li ignora e continua a cercare. Non si leggono più nemmeno i codici a 14 cifre dei cartoni.

### Fixed
- **La ricerca su Open Food Facts parte solo con 8, 12 o 13 cifre**, tolti spazi e trattini ([#330](https://github.com/E-Lop/entro/issues/330)). Prima accettava qualunque testo da 8 caratteri in su e lo metteva nell'indirizzo com'era.

## [1.25.2] - 2026-12-30

### Changed
- **In CI gli E2E partono prima: il job passa da 429 a 350-359 secondi.** Lo stack Supabase si avvia mentre `npm ci` installa, senza il `db reset` che ripeteva le migrazioni appena applicate e senza cinque servizi che nessun test usa. Le librerie di sistema del browser si scaricano solo se ne manca una.

### Fixed
- **Due merge vicini su `main` si verificano tutti e due.** La corsa del secondo annullava quella del primo, che restava senza verifica.

## [1.25.1] - 2026-12-30

### Changed
- **Il test che nega un invito per email destinato a un'altra persona ora sa fallire.** L'utente di prova aveva già una lista, e la funzione lo rifiutava per quello: con il filtro sull'email tolto dalla funzione, nel database locale, il test restava verde. Ora l'utente parte senza lista, e senza il filtro il test è rosso. La funzione non aveva difetti e non cambia.

### Removed
- **Cinque funzioni che l'app non chiamava più**, con i loro test: `registerPendingInvite` (dalla [#165](https://github.com/E-Lop/entro/issues/165) la sostituisce il trigger alla registrazione), `getSignedImageUrl` (dalla [#119](https://github.com/E-Lop/entro/issues/119) c'è la versione al plurale), `isIntegerUnit`, `useFoodById` e `getFoodById`.

## [1.25.0] - 2026-12-28

### Added
- **«Dati da Open Food Facts. Controllali prima di salvare.»** ([#327](https://github.com/E-Lop/entro/issues/327)). La riga sta in fondo al form, sopra i pulsanti, finché nel form resta un dato di Open Food Facts, e il nome apre il loro sito. Lo chiede la licenza ODbL dei dati.

### Changed
- **La scansione riempie solo i campi vuoti** ([#327](https://github.com/E-Lop/entro/issues/327)). Prima riscriveva nome, quantità e note anche se li avevi già compilati. Ora ciò che hai scritto resta, anche se l'hai scritto durante la ricerca: il campo del nome non si blocca più. Se non c'è niente da riempire si legge «Prodotto trovato. Nessun campo da compilare.».
- **Una seconda scansione sostituisce solo i dati della prima** ([#327](https://github.com/E-Lop/entro/issues/327)). I valori che non hai cambiato si svuotano appena parte la nuova ricerca, e restano vuoti se il prodotto non si trova. Prima la quantità del primo prodotto poteva finire nella riga del secondo.

### Fixed
- **Chiudere il form dopo una scansione chiede conferma** ([#327](https://github.com/E-Lop/entro/issues/327)). I campi riempiti non contavano come modifiche, e il form si chiudeva senza avvisare.
- **Se le note superano i 500 caratteri, si apre la sezione che le contiene** ([#327](https://github.com/E-Lop/entro/issues/327)). Succede appena una scansione le scrive, e di nuovo al salvataggio se l'hai richiusa. Se è troppo lungo il nome si apre invece «Dati alimento», e il nome ha la precedenza. Prima il salvataggio si fermava senza dire perché.
- **L'unità di una scansione non resta sola alla scansione dopo** ([#327](https://github.com/E-Lop/entro/issues/327)). Se cancelli la quantità di una scansione e il prodotto dopo non ne ha una, si svuota anche l'unità.

## [1.24.11] - 2026-12-23

### Security
- **`postcss-selector-parser` portato da 6.1.5 a 6.1.6 per [GHSA-67xj-gfww-g738](https://github.com/advisories/GHSA-67xj-gfww-g738)** ([#326](https://github.com/E-Lop/entro/issues/326)). L'advisory è di gravità media: un selettore CSS costruito apposta può occupare la CPU per secondi. Qui il rischio è quasi nullo, perché il pacchetto lo usa solo Tailwind sul nostro CSS, durante il build. `npm update postcss-selector-parser` cambia solo il lock, e ne esce anche `cssesc`, che la 6.1.6 sostituisce con una copia interna.

  L'app non cambia: il build prima e dopo l'aggiornamento produce gli stessi 62 file, byte per byte.

## [1.24.10] - 2026-12-23

### Fixed
- **La scansione propone la quantità giusta** ([#321](https://github.com/E-Lop/entro/issues/321)). La quantità si ricavava dal testo della confezione, e sbagliava: «250 ml» diventava 250 l, «33 cl» 33 l, «1,5 l» 1 l, «6 x 330 ml» 6 l. Ora si legge dai campi `product_quantity` e `product_quantity_unit` di Open Food Facts, già in grammi o millilitri. Da 1000 in su si passa a kg o l, e per una confezione multipla vale il totale. Se il dato manca, la scansione non propone nessuna quantità. Le righe già salvate non cambiano.
- **Un prodotto assente e una ricerca fallita si distinguono, in italiano** ([#321](https://github.com/E-Lop/entro/issues/321)). Per un codice che Open Food Facts non conosce si leggeva «HTTP error! status: 404». Ora si legge «Prodotto non trovato nel database Open Food Facts», e quando la richiesta non riesce «Ricerca del prodotto non riuscita. Controlla la connessione e riprova.». Il codice si salva in tutti e due i casi.

### Changed
- **La ricerca usa l'API v3 di Open Food Facts** al posto della v2, che la documentazione dichiara deprecata ([#321](https://github.com/E-Lop/entro/issues/321)).

## [1.24.9] - 2026-12-23

### Fixed
- **La CI non esce più rossa con tutti i test passati per un timer di Radix** ([#323](https://github.com/E-Lop/entro/issues/323)). Quando un dialog si smonta, `FocusScope` lascia in sospeso un `setTimeout(0)`. Se Vitest toglieva jsdom prima che scattasse, il timer lanciava «parameter 1 is not of type 'Event'», e la corsa falliva: è successo il 22 dic nella PR #322, con 1108 test passati su 1108. Ora `src/test/setup.ts` aspetta un giro di timer alla fine di ogni file di test con jsdom.

  L'app non cambia: la modifica riguarda solo i test.

## [1.24.8] - 2026-12-22

### Changed
- **Il build e i test non mostrano più gli avvisi di deprecazione che dipendono dalla nostra configurazione** ([#315](https://github.com/E-Lop/entro/issues/315)). In `vite.config.ts` i gruppi di chunk passano da `advancedChunks`, deprecato in Rolldown, a `codeSplitting`, con gli stessi nomi e le stesse espressioni. Le configurazioni di Vite e di Vitest usano `import.meta.dirname` al posto di `__dirname`, e gli import relativi hanno l'estensione `.ts`: è ciò che chiede `configLoader: 'native'`, che Vite prevede di rendere predefinito in una futura versione maggiore. Con una configurazione in TypeScript quel caricamento vuole Node 22.18 o successivo; per ora resta attivo quello di oggi.

  L'app non cambia: a parità di commit dichiarato in `version.json`, il build produce gli stessi file, byte per byte. Resta l'avviso su `inlineDynamicImports`, che viene da `vite-plugin-pwa` ([#319](https://github.com/E-Lop/entro/issues/319)).

## [1.24.7] - 2026-12-22

### Changed
- **`postcss` esce dagli `overrides`, e Vite riceve la versione che dichiara** ([#316](https://github.com/E-Lop/entro/issues/316)). L'override `^8.5.26` era della 1.11.10, quando `tailwindcss` portava con sé una `postcss` vulnerabile. Teneva però la 8.5.26 in tutto l'albero, mentre `vite` 8.4.3 chiede `^8.5.35`. Oggi basta la dipendenza di sviluppo diretta: il suo minimo è lo stesso `^8.5.26` dell'override, sopra tutte le versioni vulnerabili note, e tiene una copia sola. Nel lock `postcss` passa da 8.5.26 a 8.5.35, `nanoid` da 3.3.18 a 3.3.20 e `source-map-js` da 1.2.2 a 1.3.0.

  L'app non cambia: a parità di commit dichiarato in `version.json`, il build produce gli stessi file, byte per byte.

## [1.24.6] - 2026-12-22

### Security
- **`parse5` portato da 8.0.0 a 8.1.1 per [GHSA-wp8c-jm64-5g84](https://github.com/advisories/GHSA-wp8c-jm64-5g84)** ([#317](https://github.com/E-Lop/entro/issues/317)). L'advisory è di gravità alta: due low surrogate consecutivi nel testo da leggere fanno lanciare al parser un'eccezione non gestita. L'unica copia arriva da `jsdom`, l'ambiente dei test. `npm update parse5` cambia nel lock solo `parse5` e la sua dipendenza `entities`, da 6.0.1 a 9.0.0; `package.json` cambia solo nella versione, perché `jsdom` accetta già la correzione.
- **La segnalazione di `glob` [GHSA-c6wh-w8c3-cv3g](https://github.com/advisories/GHSA-c6wh-w8c3-cv3g) esce da quelle accettate** in `scripts/weekly-audit.mjs`. L'advisory ora riguarda solo la serie 14, dalla 14.0.0 alla 14.0.5, e qui è installata la 11.1.0. Le altre tre accettate restano, con la valutazione nella [#253](https://github.com/E-Lop/entro/issues/253).

  L'app non cambia: `parse5` è solo una dipendenza di sviluppo.

## [1.24.5] - 2026-12-21

### Security
- **`vite` portato da 8.3.4 a 8.4.3 per [GHSA-p4f5-76q4-ffq7](https://github.com/advisories/GHSA-p4f5-76q4-ffq7)** ([#312](https://github.com/E-Lop/entro/issues/312)). L'advisory, pubblicata il 16 dic 2026 e di gravità critica, riguarda il server di sviluppo esposto in rete: una richiesta HTTP può leggere file fuori dalla lista consentita ed eseguire codice sul server. La 8.3.4 era nel range vulnerabile `>= 8.3.0, < 8.3.7`. Con `vite.config.ts` e lo script `dev` di entro il server ascolta solo in locale; era esposto chi lanciava `npm run dev -- --host`, per esempio per provare la PWA da un telefono. `npm update vite` porta con sé `rolldown` da 1.2.14 a 1.4.0 con i suoi binari per piattaforma e `@oxc-project/types`, e aggiunge due pacchetti opzionali: in tutto 20 voci del lock. `package.json` cambia solo nella versione: il range `^8.0.16` accetta già la 8.4.3. La 1.24.4 dava per valutate tutte le altre segnalazioni di `npm audit`, compresa questa di `vite`: era un errore, perché il confronto era sui nomi dei pacchetti e non sulle advisory.

  Il comportamento dell'app non cambia: la PWA servita è un build statico, che l'advisory non tocca. Il build con la 8.4.3 produce lo stesso elenco di file, lo stesso precache del service worker e un manifest identico; i chunk JavaScript cambiano di pochi byte ciascuno, e il totale scende dello 0,02%.

## [1.24.4] - 2026-12-21

### Security
- **`semver` portato alle versioni corrette per [GHSA-rfgr-cjwv-66j6](https://github.com/advisories/GHSA-rfgr-cjwv-66j6)** ([#310](https://github.com/E-Lop/entro/issues/310)). L'advisory, pubblicata il 15 dic 2026, è un ReDoS nel parsing dei range, di gravità media. Il lock installava `semver` 7.8.5 in radice, chiesto da `@typescript-eslint/typescript-estree` e `sharp`, e sei copie 6.3.1 annidate sotto Babel. `npm update semver` le porta a 7.8.6 e 6.3.2: nel lock cambiano solo quelle sette voci, e `package.json` resta com'è, perché ogni chiamante accetta la correzione con il caret che già dichiara. `npm audit` non elenca più `semver`; le altre undici segnalazioni, già valutate, restano identiche.

  Tocca solo gli strumenti di sviluppo: `npm ls semver --omit=dev --all` non trova nessuna copia, e la PWA servita non cambia.

## [1.24.3] - 2026-12-14

### Changed
- **Nel job «Guardiani di famiglia» la CI legge entro-mobile dal ramo con lo stesso nome della PR, se esiste, altrimenti da `main`** ([entro-family#96](https://github.com/E-Lop/entro-family/issues/96)). I guardiani di parità confrontano file di entro con i loro gemelli in entro-mobile, e il checkout di entro-mobile leggeva sempre `main`. Una modifica fatta ai due lati con due PR aperte insieme rendeva rossa la CI di tutte e due, perché ciascuna si confrontava con il `main` vecchio dell'altra: è successo il 7, il 18 e il 29 settembre. Ora un passo prima del checkout controlla con `git ls-remote` se in entro-mobile c'è un ramo con il nome della PR e lo legge solo se il nome restituito è esattamente `refs/heads/<ramo>`, perché il pattern di `ls-remote` si confronta con la coda del ref e un ramo `archive/refs/heads/topic` passerebbe per `topic`; altrimenti legge `main`, e lo fa anche sul `push` a `main`. Il log dice il ramo della PR e quello letto. Se `ls-remote` fallisce per un altro motivo, il job si ferma invece di passare. Il nome del ramo entra nello script da `env:`, perché GitHub lo considera un valore non fidato. Prima del controllo sul nome esatto, provato con una coppia di PR di prova, chiuse senza merge, con la stessa modifica ai due lati di un file sotto guardiano: senza ramo gemello la CI di entro legge `main` ed è rossa, con il ramo gemello è verde in tutte e due le repo.

  L'app non cambia: nessun file che il browser scarica è stato toccato.

## [1.24.2] - 2026-12-11

### Security
- **L'estensione `pg_graphql` è spenta per scelta in ogni ambiente in cui girano le migrazioni, e un test impedisce di riaccenderla per sbaglio** ([entro-family#91](https://github.com/E-Lop/entro-family/issues/91)). Nessun client di entro usa GraphQL: la PWA ed entro-mobile parlano con la Data API REST e con le RPC. Con l'estensione accesa, `/graphql/v1` risponde alle query GraphQL, che nessuno fa. Senza estensione l'endpoint risponde solo «pg_graphql extension is not enabled.». Fino a questa release nessuna migrazione accendeva o spegneva l'estensione, quindi lo stato di un ambiente dipendeva dal default dell'immagine di Supabase. La migrazione `20261210120000_disable_pg_graphql.sql` la toglie con `drop extension if exists`, che funziona sia dove l'estensione c'è sia dove non c'è. In un progetto nuovo o con un'immagine che la accenda di default ci pensa la migrazione. Il test pgTAP `supabase/tests/pg_graphql_absent.test.sql` gira in CI e in locale, dopo le migrazioni. Fallisce se una migrazione successiva riaccende l'estensione. Se questa migrazione sparisce, fallisce solo dove l'estensione è accesa comunque, come uno stack di sviluppo che l'ha già installata: altrove controlla soltanto che l'estensione manchi. Riaccenderla resta una decisione del maintainer, con l'introspezione spenta. I tipi generati non cambiano.

  L'app non cambia: REST, RPC, Auth e Storage restano come sono.

## [1.24.1] - 2026-12-11

### Fixed
- **Gli script di gara sul database fissano l'ordine delle due chiamate con un cancello, non con un'attesa a tempo** ([#301](https://github.com/E-Lop/entro/issues/301)). Il 7 dicembre, in CI, un giro di `remove_list_member_race.sh` è risultato KO con lo stato finale corretto: la seconda chiamata aveva preso il lock prima della prima, perché fra le due c'era solo uno `sleep 0.2`, e su un runner lento la prima sessione non arrivava in tempo. Ora un file comune, `supabase/tests/concurrency/race_gate.sh`, tiene ferma la prima sessione su un advisory lock dopo la sua chiamata, aspetta di vederla in coda in `pg_stat_activity`, avvia la seconda, aspetta che `pg_blocking_pids()` la dia bloccata dalla prima, e solo allora apre il cancello. Lo usano i quattro script di `supabase/tests/concurrency/`. Fa eccezione `race_gated()` di `join_list_via_invite_race.sh`: lì il cancello è un `FOR UPDATE` sulle righe di `list_members`, e si apre quando tutte e due le chiamate risultano in attesa di un lock. Nel caso 2 di `join_list_via_invite_race.sh` lo script si aspetta un solo esito per ordine, invece di accettarli tutti e due. Se una condizione non si avvera entro 15 secondi, lo script si ferma con un errore che dice a quale passo. Provato sullo stack locale: con la prima sessione rallentata di 1 secondo le versioni vecchie di `remove_list_member_race.sh` e `leave_list_race.sh` falliscono in ogni giro, e i quattro script nuovi passano; senza il `for update` in `remove_list_member()` lo script nuovo fallisce.

  L'app e il database non cambiano: cambiano solo i test di concorrenza della CI.

## [1.24.0] - 2026-12-10

### Added
- **Quando gli E2E falliscono in CI, i log dei container Supabase e il rapporto di Playwright restano in un artifact per 14 giorni** ([#292](https://github.com/E-Lop/entro/issues/292)). Il 1° dicembre il gateway locale ha risposto «An invalid response was received from the upstream server» alle chiamate allo Storage, e al secondo tentativo il job è passato. Non era rimasto niente per cercare la causa. Ora, solo se un passo del job E2E fallisce, due passi raccolgono il log di ogni container dello stack e il rapporto di Playwright, con le tracce del secondo tentativo, e li caricano come artifact `e2e-failure-diagnostics-attempt-N`. Un nuovo tentativo dello stesso job ha un nome suo e non sovrascrive il precedente. I container si trovano dall'etichetta che la CLI di Supabase mette su ognuno, non da nomi scritti a mano. entro è pubblico, e l'artifact lo può scaricare chiunque abbia accesso in lettura: nel job non ci sono secret di produzione, ma solo le chiavi dello stack locale e la password degli E2E, che è già nel repo. Le funzioni di supporto degli E2E non fanno nuovi tentativi, perché nasconderebbero il difetto. Il passo degli E2E ha ora un limite suo di 9 minuti, sotto i 16 del job: uno stack bloccato fa fallire il passo, e la raccolta parte, invece di far annullare il job senza raccogliere niente.

  L'app non cambia: nessun file che il browser scarica è stato toccato.

## [1.23.0] - 2026-12-10

### Added
- **Un controllo settimanale della scadenza dei token della CI** ([#297](https://github.com/E-Lop/entro/issues/297)). La CI estrae i repo privati `entro-family` ed `entro-mobile` con due PAT fine-grained a 90 giorni, e la data stava solo in un commento di `ci.yml`: a novembre `ENTRO_FAMILY_TOKEN` è arrivato a tre giorni dalla scadenza senza che nessuno lo sapesse ([#289](https://github.com/E-Lop/entro/issues/289)). Ora ogni lunedì il workflow «Scadenza dei token della CI» chiede a GitHub, con ciascun token, il repo che quel token deve aprire, e legge la scadenza dall'intestazione `github-authentication-token-expiration`. Va in rosso quando mancano meno di 21 giorni, cioè tre lunedì prima, e anche quando la risposta non è 200 o l'intestazione manca: GitHub non la documenta, e un controllo che non vede la data non deve passare. Ogni token ha la sua riga nel log, con la data e i giorni che mancano, mai il valore. Il messaggio rosso dice quale secret rinnovare, in quali repo riscriverlo e dove aggiornare la data. È separato dal controllo settimanale delle dipendenze, perché un rosso dentro una corsa già rossa non si vede. Cosa fare quando è rosso sta in `CONTRIBUTING.md`.

  L'app non cambia: nessun file che il browser scarica è stato toccato.

## [1.22.5] - 2026-12-07

### Fixed
- **I guardiani su nomi, email e confine dei test di famiglia vedono anche i file nuovi non ancora aggiunti** ([#294](https://github.com/E-Lop/entro/issues/294)). Elencavano i file con `git ls-files`, che restituisce solo quelli nell'indice. Così un file nuovo con un nome italiano, un indirizzo su un dominio registrabile o un test che legge i repo affiancati senza chiamarsi `*.family.test.*` passava in locale e faceva fallire la CI dopo il commit. Ora i tre guardiani usano `git ls-files --cached --others --exclude-standard`: controllano anche i file non tracciati e saltano quelli ignorati. Una bozza che deve restare locale va quindi nel `.gitignore`. Entra nel `.gitignore` anche `.entro-mobile/`, la cartella in cui la CI estrae i file di entro-mobile, altrimenti i guardiani li leggerebbero come file di questo repo. `tests/claudeSettings.test.ts` continua a usare il solo indice, perché deve controllare ciò che finisce nel repo. Provato con tre file di prova non tracciati: prima della modifica i guardiani erano verdi, dopo sono rossi e nominano il file. Con gli stessi file nel `.gitignore` sono verdi.
- **Il commento della Edge Function delle notifiche di scadenza dice l'orario vero** ([#296](https://github.com/E-Lop/entro/issues/296)). Diceva che pg_cron la lancia alle 9:00 UTC. La migrazione `20260329_fix_cron_timezone.sql` la programma invece alle 8:00 UTC, cioè alle 9:00 ora italiana d'inverno e alle 10:00 d'estate, e nessuna migrazione successiva cambia l'orario. Ora il commento dice 8:00 UTC e nomina quella migrazione. Cambiano solo righe di commento.

## [1.22.4] - 2026-12-06

### Security
- **Il controllo settimanale delle dipendenze torna verde: `cross-spawn`, `ws` e `terser` salgono nel lock, e due advisory si aggiungono alle accettate** ([#290](https://github.com/E-Lop/entro/issues/290)). Salgono `cross-spawn` da 7.0.6 a 7.1.2, `ws` da 8.21.0 a 8.23.1 e `terser` da 5.44.1 a 5.51.4, ciascuno dentro la sua serie e pubblicato da almeno sette giorni. Così escono le tre advisory di `cross-spawn`, che riguardano solo Windows, e quelle di `ws` e `terser`. `cross-spawn` ha aspettato la fine della quarantena, senza eccezioni. Nessuno dei tre pacchetti arriva nel browser: `cross-spawn` è solo negli strumenti, `ws` lo dichiara `@supabase/realtime-js` ma non lo importa, e Vite minifica con esbuild.

  Si aggiungono alle accettate, con la valutazione della [#253](https://github.com/E-Lop/entro/issues/253), `GHSA-c859-jr93-m5j4` (`minimatch`) e `GHSA-c6wh-w8c3-cv3g` (`glob`). La prima riguarda solo `escape()`, che nessun pacchetto installato chiama. Per la seconda, il codice vulnerabile nasce con `glob` 14.0.0, mentre l'unica copia installata è la 11.1.0. Per tutte e due la correzione è in una major che nessun chiamante accetta. Fra le versioni corrette di `GHSA-3g3m-2fjr-6pw4` si aggiunge la 13.0.7, che a `workbox-build` non arriva.

### Changed
- **Le scadenze dei token della CI sono di nuovo vere** ([#289](https://github.com/E-Lop/entro/issues/289)). Il commento del passo che estrae entro-mobile dava come scadenza il 10 dicembre 2026. I token sono stati rinnovati il 27 novembre per 90 giorni, e ora i due passi di checkout danno il 25 febbraio 2027. Cambiano solo righe di commento.

## [1.22.3] - 2026-12-01

### Security
- **`react-router` e `react-router-dom` passano dalla 7.18.2 alla 7.18.6, per tre advisory del 1° dicembre** ([#290](https://github.com/E-Lop/entro/issues/290)): GHSA-2rq8-3rm6-2w8f e GHSA-qhgm-jj2j-75wj (high), GHSA-mjj8-rxh9-q8f5 (moderate). Dalle advisory, Entro non risulta esposta: riguardano le modalità Framework e RSC, mentre l'app usa `<BrowserRouter>`, cioè la modalità Declarative.

  La 7.18.6 controlla anche le destinazioni nel browser: `navigate()` e `<Navigate>` rifiutano un indirizzo esterno. Entro naviga solo verso percorsi interni. Le destinazioni di login, registrazione e invito, provate sulla libreria anche con codici d'invito ostili, passano tutte. Resta aperta `cross-spawn`, che aspetta la fine della quarantena.

## [1.22.2] - 2026-11-26

### Fixed
- **I giri di smoke pianificati contro la produzione li avvia Netlify, perché lo `schedule` di GitHub non li faceva partire** ([#286](https://github.com/E-Lop/entro/issues/286)). Dal merge della v1.22.0 GitHub ha fatto partire 2 giri orari su 22, ore dopo l'orario, e nessun giro giornaliero. Lo stesso sintomo è segnalato nella community di GitHub dal 26 ago 2026, senza una risposta ufficiale, e nei dati del repo non c'è nessuna corsa cancellata o nascosta. Healthchecks avvisava a ogni giro mancato. Il controllo giornaliero invece non ha mai ricevuto un segnale, quindi non poteva avvisare.

  Due Netlify Scheduled Function, al minuto 17 di ogni ora e alle 05:43 UTC, chiedono a GitHub un `workflow_dispatch` dei due workflow su `main`. Lo `schedule` esce dai workflow, così un segnale mancato ha una causa sola da cercare. Una chiamata fallita non si ripete: la funzione fallisce, il log dice il codice di GitHub e il workflow, mai il token, e il giro mancato lo segnala Healthchecks. Il token è un fine-grained PAT sul solo repo, con il solo permesso *Actions: write*. Scade dopo un anno e sta in una variabile d'ambiente segreta di Netlify, con un valore solo nel contesto Production, quindi le anteprime delle pull request non la ricevono. Sul piano gratuito la vede anche la build di produzione: il rischio è scritto e accettato in `CONTRIBUTING.md`, che dice anche come rinnovare il token e come leggere un avviso. ESLint controlla anche i file `.mts`, perché le due funzioni non restino fuori dal lint.

## [1.22.1] - 2026-11-25

### Security
- **`deepmerge` (GHSA-gcqx-w48m-w2h4) esce dalle accettate: l'advisory è stata ritirata il 16 nov** ([#253](https://github.com/E-Lop/entro/issues/253)). Da allora non compare più in `npm audit`, e il controllo settimanale del 23 nov è uscito rosso con «va tolta da ACCEPTED», come vuole la procedura di `CONTRIBUTING.md`. Restano accettate `glob` e `minimatch`, con la valutazione della #253. Provato in locale con lo stesso comando del workflow: sul codice di prima esce 1 con quel messaggio, dopo esce 0 con «2 segnalazioni, tutte già valutate». Le dipendenze non cambiano.

## [1.22.0] - 2026-11-25

### Added
- **La suite di smoke gira da sola contro la produzione, e Healthchecks avvisa quando fallisce o non parte** ([#190](https://github.com/E-Lop/entro/issues/190)). Durante la [#179](https://github.com/E-Lop/entro/issues/179) le letture in produzione sono state rotte per circa 41 ore, e se n'è accorto un utente. Tre workflow nuovi. `smoke-hourly.yml` lancia il livello (a), in sola lettura, ogni ora al minuto 17. `smoke-daily.yml` fa il giro giornaliero della [#191](https://github.com/E-Lop/entro/issues/191): ripristino dei dati noti, poi la suite nel browser su entroapp.it. `smoke-deploy.yml` parte a ogni push su `main`: aspetta che il sito serva il commit, poi lancia ripristino, livelli a, b e c, ripristino e la suite nel browser. Lo stesso giro si lancia a mano dopo un push dello schema, ed è l'ultimo passo della procedura in «Migrazioni in produzione». Netlify non manda a GitHub un evento di deploy di produzione: per questo la build scrive `/version.json` con lo SHA del commit, e il workflow lo interroga per dieci minuti al massimo. I due giri pianificati mandano a Healthchecks il segnale d'inizio, di successo e di fallimento. Quando il maintainer avrà creato i due controlli (orario con 30 minuti di tolleranza, giornaliero con 2 ore), con gli avvisi su Pushover, un avviso arriverà anche quando un giro non parte. Le corse contro la produzione si mettono in fila in un gruppo solo. I secret vengono dal solo Environment `production`, che il maintainer legherà a `main` nella #189 prima di metterci i secret, e ogni passo riceve solo quelli che usa. I log contengono nomi di test e categorie, mai valori dal database né gli indirizzi dei controlli. Finché i secret della [#189](https://github.com/E-Lop/entro/issues/189) non esistono, ogni giro si ferma al primo passo, verde, e nomina quelli che mancano; lanciato a mano dopo un push dello schema, invece, senza secret è rosso. La guida dice cosa fare per ogni tipo di avviso.

  L'app non cambia: il sito pubblica un file in più, `/version.json`, che la PWA non legge e il service worker non mette in cache.

## [1.21.1] - 2026-11-24

### Fixed
- **`foods.image_url` accetta solo un percorso d'archivio, e la PWA smette di trattare gli URL interi** ([#230](https://github.com/E-Lop/entro/issues/230)). La colonna era `text` senza vincoli, e in una lista condivisa ogni membro scrive le righe degli alimenti: un client poteva leggere qualunque forma l'avesse scritta un altro. Un valore che cominciava con `http` la PWA lo metteva com'era nell'immagine della card, quindi un membro poteva far caricare ai browser degli altri un indirizzo qualunque. Ora il vincolo `foods_image_url_is_archive_path` rifiuta, in insert e in update, ogni valore non `null` che non sia `{uuid minuscolo}/{nome senza «/»}`, la forma che le policy di `storage.objects` leggono. Il conteggio in produzione del 20 ott ha trovato 14 valori, tutti percorsi, quindi il vincolo entra in un passo solo e non c'è niente da riscrivere. La PWA perde i rami per gli URL interi: il percorso ricavato da un URL, l'URL usato com'era al posto della firma, il filtro della cancellazione dell'account e la riduzione del token nei log, che non ha più niente da ridurre. Sui percorsi non cambia niente. L'app nativa scrive solo percorsi (verificato il 23 nov nella [entro-mobile#354](https://github.com/E-Lop/entro-mobile/issues/354)), e il suo ramo legacy si toglie lì. Il guardiano `foods_image_url_path_only.test.sql` prova nove forme rifiutate in insert e in update, e che la cancellazione dell'account di chi ha alimenti in una lista condivisa riesce ancora.

## [1.21.0] - 2026-11-23

### Added
- **La suite di smoke nel browser** ([#191](https://github.com/E-Lop/entro/issues/191)). La suite API prova il database; questa prova la schermata. Entra come la sentinella A e controlla che la dashboard mostri i cinque alimenti noti, ciascuno con la sua etichetta di scadenza, e niente altro. «Scade oggi» è il controllo decisivo: il giorno dopo diventa «Scaduto», quindi distingue una schermata viva da una vecchia. Durante la [#179](https://github.com/E-Lop/entro/issues/179) l'API rispondeva 404 e la PWA mostrava una dispensa vuota: qui la schermata d'errore e la dispensa vuota sono rosse, ciascuna col suo nome. È in sola lettura, e il suo output contiene solo nomi di test e categorie d'errore: nessun testo delle card, perché girerà anche contro entroapp.it e i log di questo repo sono pubblici. Non lascia tracce, video né scatti. In locale e in CI gira con `npm run smoke:browser:local`, dopo il ripristino dei dati noti. Contro un sito si lancia `npm run smoke:browser` con `SMOKE_SITE_URL`, subito dopo `npm run smoke:restore`. La prima corsa su entroapp.it aspetta gli account sentinella della [#189](https://github.com/E-Lop/entro/issues/189); quando gira e chi avvisa è la [#190](https://github.com/E-Lop/entro/issues/190).

  L'app non cambia: nessun file che il browser scarica è stato toccato.

## [1.20.4] - 2026-11-19

### Changed
- **Comincia la prova di Modern Web Guidance, e la politica di supporto dei browser è scritta** ([#263](https://github.com/E-Lop/entro/issues/263)). Modern Web Guidance è un pacchetto di guide per agenti mantenuto dai team di Chrome, Edge, Firefox e MDN: per ogni pattern dice quale API della piattaforma usare. Il plugin è abilitato solo in questo repo, in `.claude/settings.json`, con la telemetria spenta (`DISABLE_TELEMETRY=1`): la CLI altrimenti manda a Google le query di ricerca. La regola che lascia partire la CLI senza conferma sta solo nelle impostazioni locali, perché tracciata farebbe partire su ogni macchina anche una versione uscita da poche ore. Lo controlla `tests/claudeSettings.test.ts`. La prova dura cinque PR che toccano l'interfaccia, o fino al 31 gennaio 2027, e il plugin resta solo se cambia il codice in meglio. La politica dei browser, in `CLAUDE.md`, è Baseline Widely available, cioè quella che la build già seguiva col target di default di Vite.

  L'app non cambia: nessun file che il browser scarica è stato toccato.

## [1.20.3] - 2026-11-13

### Security
- **`authenticated` non ha più `TRUNCATE`, `REFERENCES`, `TRIGGER` e `MAINTAIN` sulle relazioni, né le scritture su `categories`, e i default non glieli danno più** ([#271](https://github.com/E-Lop/entro/issues/271)). La causa è la stessa della v1.20.2: i default di Supabase per le tabelle nate prima dell'opt-in, e un opt-in che ne toglieva solo una parte. `TRUNCATE` non passa dalla RLS, e avrebbe svuotato le righe di tutti gli utenti. Oggi non lo raggiungeva nessuno, perché PostgREST non lo espone. Nessun percorso usava i privilegi tolti: i client su `categories` leggono soltanto, le funzioni che `authenticated` chiama come RPC sono `SECURITY DEFINER`, e le Edge Function usano la `service_role`. Tutti gli altri privilegi di `authenticated` restano com'erano. Il guardiano `relation_grants.test.sql` ora controlla anche `authenticated`: i quattro privilegi su relazioni e colonne, le scritture su `categories`, le relazioni nuove, i privilegi che i client usano, e che `truncate` e un insert su `categories` falliscano per il permesso sulla tabella.

## [1.20.2] - 2026-11-13

### Security
- **`anon` non ha più privilegi sulle relazioni che non usa, e i privilegi di default non glieli danno più** ([#267](https://github.com/E-Lop/entro/issues/267)). Le tabelle nate prima dell'opt-in al Data API hardening avevano preso i default di Supabase: `anon` aveva `SELECT`, `TRIGGER` e `MAINTAIN` su `foods`, `lists`, `list_members` e `categories`, e tutti i privilegi su `notification_preferences` e `push_subscriptions`. In più l'opt-in aveva tolto dai default solo `select, insert, update, delete`, quindi ogni tabella nuova nasceva ancora con `TRUNCATE`, `REFERENCES`, `TRIGGER` e `MAINTAIN` per `anon` (`inherited_food_images`), e ogni sequenza con `UPDATE`. Le righe le proteggeva la RLS, e nessun client legge queste tabelle senza sessione. Ma un errore in una policy sarebbe stato raggiungibile senza accesso. La migrazione revoca tutto ad `anon` e a `PUBLIC` su tutte le relazioni di `public`, e chiude i default per tabelle e sequenze, con e senza `in schema public`. Resta il `SELECT` su `categories`, che il bundle di dominio dichiara a lettura pubblica. Il guardiano `relation_grants.test.sql` controlla sul database i privilegi effettivi di `anon` su relazioni, colonne e sequenze, le relazioni nuove create da `postgres`, e che senza sessione la lettura fallisca per il permesso sulla tabella.

## [1.20.1] - 2026-11-13

### Fixed
- **In CI le prove del database non si fermano più per apt né per un solo registro di immagini** ([#250](https://github.com/E-Lop/entro/issues/250)). Nel job E2E i passi di Playwright che installano le librerie di sistema con apt venivano prima dello stack Supabase. Quando apt non rispondeva (un mirror lento il 22 e il 26 ott, il DNS di Canonical giù l'11 nov) scadevano a 5 minuti, e pgTAP, gli script di gara e lo smoke restavano «skipped», anche nelle PR di migrazione che dovevano provare. Ora vengono dopo, e un apt che non risponde fa fallire solo l'E2E nel browser. Inoltre `supabase/setup-cli` imponeva `SUPABASE_INTERNAL_IMAGE_REGISTRY=ghcr.io`, e la CLI scaricava ogni immagine dal solo ghcr.io: il 22 e il 27 ott ha risposto `toomanyrequests`, una volta all'avvio dello stack e una scaricando `pg_prove`. Ora i passi che lanciano la CLI tolgono la variabile, e la CLI usa la sua catena: public.ecr.aws, poi ghcr.io, poi Docker Hub. Un passo nuovo elenca le immagini scaricate, con il loro registro. Un altro riserva le porte dello stack locale (54320-54329), che stanno nell'intervallo delle porte effimere di Linux: in una corsa della PR una connessione in uscita aveva preso la 54324 prima di mailpit.

## [1.20.0] - 2026-11-12

### Added
- **Le derive dichiarate fra il repo e la produzione** ([#182](https://github.com/E-Lop/entro/issues/182)): `scripts/prepush/declared-drift.json` elenca ciò che è proprio dell'ambiente e non entra nelle migrazioni, una voce per oggetto con la ragione. Oggi sono tre: le estensioni `pg_cron` e `pg_net`, accese dalla dashboard, e il job `send-expiry-notifications`, che contiene l'URL del progetto.

### Changed
- **Il diff del pre-push blocca** ([#182](https://github.com/E-Lop/entro/issues/182)). Il passo 3 di `npm run db:prepush` confrontava la produzione con le migrazioni del ramo, e stampava il risultato senza fermarsi: dal 25 settembre era il controllo che avrebbe dovuto prendere una deriva come quella della [#179](https://github.com/E-Lop/entro/issues/179), ma la deriva di partenza lo rendeva illeggibile. Con la v1.19.9 la deriva è chiusa, e ora il passo blocca: tolte le derive dichiarate, qualunque differenza ferma il comando e viene elencata. Il confronto parte dalle migrazioni di `main`, cioè tutte tranne quelle del ramo: altrimenti il diff mostrerebbe sempre ciò che il ramo porta, e il pre-push della v1.19.9 si sarebbe fermato sui cinque `COMMENT` che stava per cambiare. Una voce dichiarata che non compare più nel diff viene segnalata. La guida spiega come si aggiunge una deriva dichiarata.

## [1.19.9] - 2026-11-12

### Fixed
- **Lo schema che producono le migrazioni e quello di produzione coincidono nel corpo di `update_updated_at_column()` e nei `COMMENT`** ([#182](https://github.com/E-Lop/entro/issues/182)). Il diff fra le migrazioni e la produzione, misurato il 12 nov, aveva otto voci che non sono dell'ambiente, e questa migrazione le chiude. Il corpo di `update_updated_at_column()` aveva in produzione le parole in maiuscolo: fa la stessa cosa, quindi il repo prende quel testo. I `COMMENT` di tre colonne di `invites` avevano in produzione a capo e spazi a metà frase, residui di un incolla, e tornano al testo pulito del repo. Quelli di `create_personal_list()` e di tre policy di `foods` c'erano solo in produzione, e ora stanno anche nel repo. Quello di `delete_user()` diceva che la funzione cancella tutti i dati e gli inviti, ma dalla 20260922 la funzione cancella solo l'utente, e la pulizia la fa il trigger `on_auth_user_deleted`, che lascia le liste condivise agli altri membri: il testo nuovo dice questo. Restano fuori dal diff, perché dell'ambiente, le estensioni `pg_cron` e `pg_net` e il job delle notifiche: le dichiarerà la prossima PR della #182, che rende il diff bloccante.

## [1.19.8] - 2026-11-12

### Fixed
- **Con la CLI Supabase v3 il pre-push contro la produzione legge senza fermarsi** ([#266](https://github.com/E-Lop/entro/issues/266)). Dalla v3 una `supabase db query` su un progetto ospitato chiede conferma, perché la CLI non distingue una lettura da una scrittura. Con l'uscita JSON la conferma non si può chiedere, e la query fallisce con `HostedMutationConsentRequiredError`. `npm run db:prepush` contro la produzione si sarebbe quindi fermato al passo 1, su «non riesco a leggere le migrazioni applicate». Ce ne siamo accorti il 12 nov, quando due letture di catalogo per la [#182](https://github.com/E-Lop/entro/issues/182) sono fallite così. Ora le quattro letture del pre-push passano `--read-only`, che salta la conferma e sulla produzione passa dal modo di sola lettura della Management API. Nessuna passa `--yes`, che approverebbe anche una scrittura. `--read-only` la v2 non lo ha, quindi il pre-push dichiara di volere la v3: lo controlla al passo 1, prima di leggere qualunque cosa, e si ferma con la versione trovata. In locale le quattro letture danno con e senza il flag la stessa uscita, byte per byte.

## [1.19.7] - 2026-11-12

### Fixed
- **Il pre-push delle migrazioni legge `supabase/config.toml` come lo legge la CLI** ([#258](https://github.com/E-Lop/entro/issues/258)). Lo stack ombra di `npm run db:prepush` aveva una configurazione fatta di `project_id = "entro-prodshape"`, poi `[db]` con la versione di Postgres, poi la copia del file vero. Così ogni chiave in testa al file vero finiva dentro `[db]`, e la CLI 3.0.0 la ignora senza avvisare: un `project_id`, che la guida della v3 propone di aggiungere a chi non ritrova i dati dopo l'aggiornamento, diventava `db.project_id`. L'ombra si chiamava comunque `entro-prodshape`, ma per caso. Lo stack di sviluppo invece si cercava con il solo nome della cartella, che con un `project_id` diverso non è il nome dei container. Ora le righe in testa al file vero restano in testa, senza il loro `project_id`, e quello delle tabelle `[remotes]` resta dov'è. Il nome dello stack di sviluppo segue la regola della CLI: il `project_id` del file, altrimenti la cartella, ripulita come fa `sanitizeProjectId`. Il comando si ferma se `SUPABASE_PROJECT_ID` arriva dall'ambiente o da un `.env`, perché vince sul file: nella v3 rinomina i container, nella v2 sceglie anche il progetto ospitato. Accanto ai flag un commento ricorda che `--linked` e `--local` sono deprecati nella v3 e spariscono con la v4. Provato con la CLI 3.0.0: due corse di `npm run db:prepush -- <issue> --local`, una con il file di oggi e una con un `project_id = "entro"` temporaneo. Tutte e due verdi, il container dell'ombra `supabase_db_entro-prodshape`, e lo sviluppo con gli stessi utenti, alimenti e volumi di prima.

## [1.19.6] - 2026-11-11

### Fixed
- **Quando si perde l'accesso a una lista, il dispositivo la dimentica tutta, in ognuno dei quattro momenti** ([#240](https://github.com/E-Lop/entro/issues/240), [#256](https://github.com/E-Lop/entro/issues/256)). I quattro momenti sono «Lascia la lista», un invito accettato confermando di lasciare la propria lista, la rimozione scoperta al ritorno in primo piano e quella scoperta all'apertura. Ognuno svuotava un insieme diverso. L'invito accettato con conferma non svuotava niente, e il service worker continuava a servire le foto della lista lasciata, fino a 7 giorni. Negli altri tre casi nel client di React Query salvato in IndexedDB restava la query che firma la foto di un altro membro, con il percorso del file nella chiave. Ora c'è una funzione sola, `clearListData`, come chiede la convenzione `local-data-when-access-ends.md` di entro-family. Svuota la cache delle query in memoria con le scritture in coda, quella persistita e quella delle foto, e la chiamano tutti e quattro i momenti. L'ordine conta: prima si tolgono i dati, così le card della lista di prima si smontano senza chiedere di firmare le loro foto, poi si rileggono le query a schermo. Se una cancellazione fallisce l'uscita avviene lo stesso. Provato nel browser, sulla build con il service worker e la Supabase locale. Su `main` i tre casi fallivano, ognuno con la propria traccia rimasta. Con la correzione la Cache Storage e IndexedDB non hanno più niente della lista lasciata.

## [1.19.5] - 2026-11-09

### Fixed
- **Il controllo settimanale delle dipendenze confronta tutte le versioni corrette di un'advisory accettata, non solo quella della prima serie** ([#254](https://github.com/E-Lop/entro/issues/254)). Un'advisory che copre più serie di un pacchetto ha un elemento per serie, e lo script leggeva solo il primo. Così la 6.1.5 di `postcss-selector-parser`, uscita il 19 ott nella seconda serie di GHSA-rj75-hqrm-r3gf, non ha fatto scattare il rosso: l'abbiamo trovata il 2 nov leggendo il JSON a mano. Ora ogni voce di `ACCEPTED` registra l'insieme delle versioni corrette di tutte le serie, e il controllo va rosso quando l'insieme cambia, in qualunque direzione. Il messaggio dice quali versioni sono comparse e quali sparite. L'ordine delle serie non conta, quindi il caso opposto della [#251](https://github.com/E-Lop/entro/issues/251), una voce `fast-uri` che sarebbe uscita rossa per la serie 2, non si ripete. I test girano sui JSON veri delle due advisory. `CONTRIBUTING.md` dice cosa registrare quando si accetta una segnalazione.

## [1.19.4] - 2026-11-09

### Fixed
- **A rete presente il form di un alimento resta aperto finché la scrittura non ha un esito, e se fallisce tiene i dati e la foto** ([#248](https://github.com/E-Lop/entro/issues/248), [#255](https://github.com/E-Lop/entro/issues/255)). Alla conferma, sia in creazione sia in modifica, il dialogo si chiudeva subito, prima dell'esito. Se la scrittura poi falliva senza essere trattenuta (la rete che cade mentre il browser dice di essere online, o un rifiuto del server), il toast arrivava ma i dati e il file scelto se n'erano andati con il form, e bisognava rifare tutto. Ora il dialogo aspetta l'esito, con il pulsante su «Creazione in corso…» o «Salvataggio in corso…». Se la scrittura riesce si chiude. Se fallisce resta aperto con tutto dentro e il messaggio «Non è stato possibile salvare l'alimento. Riprova.», e un nuovo «Salva» rifà tutto, foto compresa. Senza rete non cambia niente: la scrittura va in coda, il dialogo si chiude e il toast dice che si sincronizzerà.
  - In creazione, a rete presente, non compare più la card provvisoria: l'alimento entra in lista con la riga che il server ha scritto. Una card che compare dietro il dialogo e sparisce se la scrittura fallisce non diceva niente di vero. Offline la card resta, perché è la sola traccia di ciò che è in coda.
  - L'oggetto caricato per una scrittura fallita si cancella, come prima e come vuole il bundle (`core/food-images.md`): l'oggetto nuovo in creazione, quello che sostituiva la foto in modifica. La foto di prima resta, perché la riga la cita ancora. Se la cancellazione fallisce, finisce nei log.
  - Con il dialogo aperto il resto della pagina è nascosto agli screen reader, compreso l'avviso degli errori di scrittura ([#121](https://github.com/E-Lop/entro/issues/121)). Ogni dialogo del form ha ora il suo avviso, che annuncia l'errore a form aperto.

## [1.19.3] - 2026-11-09

### Fixed
- **Una creazione che non riesce a leggere la lista dell'utente dice che il salvataggio non è riuscito, non che l'account non ha una lista** ([#244](https://github.com/E-Lop/entro/issues/244)). Prima di scrivere un alimento `createFood` legge la lista dell'utente. Se quella lettura falliva, per rete o per un errore del server, il codice la trattava come una lista assente, e il toast diceva «Il tuo account non risulta collegato a una lista. Ricarica la pagina e riprova.», cioè la frase di chi una lista non ce l'ha davvero. Ora dice «Non è stato possibile salvare l'alimento. Riprova.», come quando il database rifiuta la scrittura, e la scrittura non parte. L'errore porta in `cause` l'originale con lo `status` della risposta, 0 quando la richiesta non è arrivata al server, come nella gemella di entro-mobile ([entro-mobile#293](https://github.com/E-Lop/entro-mobile/issues/293)). La frase della lista assente resta per la lettura riuscita senza righe. Il form che si chiude e la foto che si perde quando la scrittura fallisce sono la [#248](https://github.com/E-Lop/entro/issues/248).

## [1.19.2] - 2026-11-02

### Security
- **Le segnalazioni nuove del controllo del 26 ott si chiudono aggiornando i pacchetti** ([#251](https://github.com/E-Lop/entro/issues/251)). Il controllo settimanale ne aveva trovate sedici, su sei pacchetti, e tutti hanno una versione corretta:
  - `vite` 8.0.16 → 8.3.4: cinque advisory, la più grave high. Riguardano il server di sviluppo e `launch-editor`, tre di queste solo su Windows. Con vite sale anche `rolldown`, 1.0.3 → 1.2.14.
  - `zod` 4.3.5 → 4.6.7: GHSA-mrhx-c7xc-m3w5, high. Validare una collezione molto più grande del suo limite esauriva la memoria. È l'unico dei sei che arriva nel bundle servito agli utenti, nel chunk `forms`.
  - `undici` 7.30.0 → 7.30.1: tre advisory, arriva da `jsdom`, cioè dai test.
  - `vitest` 4.1.11 → 4.1.12, con `@vitest/mocker`: due advisory. L'intervallo in `package.json` sale a `^4.1.12`, perché `npm update` restava sulla 4.1.11.
  - `fast-uri` 3.1.8 → 3.1.9: quattro advisory, due medium e due low, su scheme e host spoofing e normalizzazione dei percorsi. Arriva da `vite-plugin-pwa` → `workbox-build` → `ajv`, quindi gira solo quando si genera il service worker. La 3.1.9 è del 19 ott, e la quarantena l'ha installata dal 27.
  - `serialize-javascript` 7.0.5 → 7.1.4: un'advisory low. Arriva da `workbox-build` e gira solo quando si genera il service worker. La 7.1.3 è del 22 ott, e la quarantena l'ha installata dal 29. L'override sale a `^7.1.3`.

  `braces` (GHSA-vfj7-8cjw-p6xm) esce dalle accettate: l'advisory è stata ritirata il 23 ott.

  `postcss-selector-parser` 6.1.4 → 6.1.5 ([#222](https://github.com/E-Lop/entro/issues/222)): esce dalle accettate anche lei. La correzione mancava nella serie 6, l'unica che Tailwind 3 accetta, ed è arrivata il 19 ott. Il controllo non l'ha vista perché legge solo il primo intervallo dell'advisory ([#254](https://github.com/E-Lop/entro/issues/254)).

  Entrano fra le accettate le tre advisory uscite o comparse dopo il 26 ott, tutte sugli strumenti di build e di lint: `glob`, `minimatch` e `deepmerge`, valutate nella [#253](https://github.com/E-Lop/entro/issues/253). Niente override su `minimatch`: forzare la 11 sotto `glob` 11 lascia la precache vuota senza errori (GoogleChrome/workbox#3594).

  La build stampa due avvisi nuovi di rolldown, `advancedChunks` e `inlineDynamicImports` deprecati. Gli otto gruppi di `advancedChunks` escono ancora come chunk a sé, e quello di Sentry resta fuori dalla precache (in `sw.js` c'è solo `sentrySdk`, 151 byte di re-export).

  Provato: lint, typecheck, 934 test, 93 test di famiglia, la build, e il controllo settimanale in locale.

## [1.19.1] - 2026-10-22

### Fixed
- **Due uscite insieme dalla stessa lista non la lasciano più senza membri** ([#239](https://github.com/E-Lop/entro/issues/239)). Chi accetta un invito confermando di lasciare la propria lista esce come con «Lascia la lista»: toglie la sua appartenenza, conta chi resta e cancella la lista se è vuota. Ma senza il lock sulla lista che le altre due uscite prendono. Gli ultimi due membri che uscivano nello stesso momento, accettando un invito o lasciando la lista, si contavano a vicenda ancora dentro, e la lista restava senza nessuno, con i suoi alimenti. Ora l'accettazione con conferma blocca la lista di partenza e quella di destinazione, in ordine di id, prima di toccare le appartenenze: si mette in fila con le altre uscite, e due accettazioni incrociate (da L1 a L2 e da L2 a L1) non si bloccano a vicenda.

  Lo prova `supabase/tests/concurrency/join_list_via_invite_race.sh`, che gira in CI con gli altri tre script di gara. Sulla definizione di prima è rosso in 12 casi su 18 (liste senza membri). Con il lock sulla sola lista di partenza è rosso in 6 casi su 18, per deadlock (`40P01`) nei join incrociati. Con la migrazione è verde in 18 casi su 18. Le due accettazioni incrociate si intrecciano grazie a una terza sessione che le ferma a metà: senza, la prima finirebbe prima che la seconda cominci, e il deadlock non si vedrebbe mai.

## [1.19.0] - 2026-10-22

### Added
- **Sentry sulla PWA, spento finché non c'è `VITE_SENTRY_DSN`** ([#192](https://github.com/E-Lop/entro/issues/192), gemella di [entro-mobile#199](https://github.com/E-Lop/entro-mobile/issues/199)). Con la variabile, ogni richiesta a Supabase che fallisce diventa un evento: tabelle, RPC, auth, storage, e le richieste che non arrivano al server. supabase-js non lancia eccezioni, restituisce `{ error }`, e nell'incidente #179 un 404 per tutti è passato inosservato per 41 ore. L'evento porta tre tag, `code`, `status` e l'operazione (`GET rest/foods`), e un titolo fisso. Restano fuori il messaggio del server, `details`, `hint`, la query string, il percorso dei file, gli header, i cookie, i corpi e i dati dell'utente. Lo stesso codice sulla stessa operazione è un gruppo solo.
  - **Senza la variabile l'SDK non si scarica.** Si carica con un `import()` in un chunk suo (32 KB compressi), fuori dal bundle iniziale e fuori dalla precache del service worker. **In produzione la variabile non c'è**, e non va messa finché l'informativa non nomina Sentry (`docs/guides/DEPLOY.md`).
  - Cosa entra nella segnalazione lo decide `src/lib/supabaseFailureReport.ts`, che ha lo stesso codice del gemello di entro-mobile, e lo tiene uguale un guardiano di famiglia, `supabaseFailureReportParity.family.test.ts`. Una lettura fallita che potrebbe ripetersi aspetta qualche secondo prima di partire: con la versione di supabase-js installata qui non si ripete niente e parte allo scadere, mentre su entro-mobile la ripetizione arriva e si segnala solo l'ultimo tentativo.
  - Per ciò che non passa da Supabase c'è la rete di sicurezza di Sentry: ogni risposta da 400 a 599, con l'URL senza query string. Un fallimento resta un evento solo, perché le richieste a Supabase la rete di sicurezza le scarta.
  - I breadcrumb della console non partono: `logError` vi scrive il messaggio degli errori di auth e di PostgREST, che è proprio il testo che resta fuori.
  - Dagli URL che partono, quello della pagina e quelli dei breadcrumb, si tolgono anche il codice d'invito di `/join/:code`, che è una credenziale, e il percorso dei file dello storage, che porta l'id dell'utente e il nome della foto.

  Provato nei test, con l'SDK e il client supabase-js veri e l'evento serializzato. Provato anche nel browser sul Supabase locale, con un DSN che punta a un finto punto di raccolta. Una lettura negata a tutti, come nella #179, dà eventi con il solo `42501`/`403`/`GET rest/foods`; una 404 fuori da Supabase dà un evento della rete di sicurezza senza query; senza la variabile non parte niente e l'SDK non si scarica. Una pagina ricaricata con la lettura negata produce nove eventi, perché React Query ripete e più componenti leggono gli alimenti: la mappa #185 dice «ogni `{error}`».

## [1.18.0] - 2026-10-21

### Added
- **`npm run seed:local` crea l'utente di prova locale e i suoi undici alimenti, leggendoli dal bundle di famiglia** ([#234](https://github.com/E-Lop/entro/issues/234)). Il seme prima stava in entro-mobile, che non possiede il database. Ora le righe sono un dato di `entro-family` (`conventions/test-data-seed.json`) ed entro le esegue:
  - le date sono contate dal giorno di oggi a Roma, come i dati noti della suite smoke;
  - l'utente `e2e@example.test` resta lo stesso, e gli si riscrivono gli alimenti. Così le sessioni aperte sui simulatori restano valide;
  - con `--recreate` l'utente si cancella e si ricrea. Prima se ne tolgono gli alimenti e le foto della sua cartella: altrimenti chi era con lui in una lista condivisa li erediterebbe, e le foto resterebbero orfane nel bucket.

  Lo script passa dalla guardia degli helper E2E: con un URL o una chiave che non sono quelli locali si ferma prima di creare un client, e un test lo prova. Prima di ogni scrittura valida il seme: lo stato di ogni riga, e le categorie, le conservazioni e le unità che il database accetta. Un seme sbagliato, per esempio da un bundle a metà lavoro, non tocca l'utente. La password è `E2E_PASSWORD` degli helper, la stessa delle spec. Provato sul Supabase locale: undici alimenti, riletti con la sessione dell'utente attraverso la RLS. Con `--recreate` l'id cambia, la foto della cartella sparisce, e un co-membro della lista non eredita niente. Serve Node ≥ 22.18, come `npm run db:prepush`.
- **Un guardiano del seme**, `testDataSeed.family.test.ts`. Ricalcola con `getExpiryStatus` lo stato che ogni riga dichiara, e misura la copertura di categorie, conservazioni, unità e stati contro `core/` del bundle. I casi che lo fanno diventare rosso sono nel test stesso.
- **Un guardiano degli indirizzi email di prova**, `tests/testEmailDomains.test.ts`, dentro `npm test`. Negli script e nei test un indirizzo deve stare su un dominio che nessuno può registrare: `.test`, `.example`, `example.com`, `example.net`, `example.org` (RFC 6761). Chi registra un dominio ne riceve la posta, e con un reset si prende l'account. Il dominio si legge intero, anche con lettere non latine o in punycode. L'unica eccezione è il placeholder del campo email a schermo, che un test usa per trovarlo.

### Changed
- Sei indirizzi su domini registrabili nei test unitari (`a@b.it`, `user@test.com`) ora stanno su `example.test`. Il test della normalizzazione dell'invito tiene maiuscole e spazi.
- Il calcolo del giorno a Roma della suite smoke sta in un modulo senza dipendenze, `tests/smoke/calendarDay.ts`, che lo script del seme legge senza build.

  L'app non cambia: nessun file che il browser scarica è stato toccato.

## [1.17.6] - 2026-10-20

### Changed
- **Il controllo «Versione e CHANGELOG» di CodeRabbit non avvisa più sulle PR di sola documentazione** ([#232](https://github.com/E-Lop/entro/issues/232)). Quelle PR non portano una release, come la #104 e la #105, ma la #242 ha avuto l'avviso lo stesso. Ora il controllo passa se ogni file cambiato è documentazione. Conta come documentazione ciò che la CI già salta: i file `.md`, la cartella `docs/`, `LICENSE` e `.github/ISSUE_TEMPLATE/`. Basta un file fuori da quei percorsi perché tornino a valere versione, sezione del CHANGELOG e link reference. La regola ora è scritta anche in `CONTRIBUTING.md`, nella sezione «Release».

  L'app non cambia: nessun file che il browser scarica è stato toccato.

## [1.17.5] - 2026-10-19

### Security
- **Chi accetta un invito lasciando una lista condivisa non fa più perdere le foto dei suoi alimenti a chi resta, e non se le porta dietro** ([#236](https://github.com/E-Lop/entro/issues/236)). È il quarto modo di uscire da una lista, dopo la cancellazione dell'account, la rimozione da parte di chi ha creato la lista e «Abbandona lista condivisa». Gli altri tre mettevano già da parte per chi resta le foto degli alimenti che restano; accettando un invito con conferma no. Quindi chi restava vedeva l'alimento senza foto. E le regole dello Storage della v1.17.3, che valgono solo per le foto messe da parte, non scattavano: chi era uscito e i suoi nuovi compagni di lista potevano ancora leggerle, sostituirle e cancellarle, con una chiamata allo Storage scritta a mano. Ora l'accettazione con conferma fa come le altre uscite. Se chi esce era l'unico membro, la lista si cancella come prima.

  È una migrazione del database. L'app non cambia. In produzione, il 16 ottobre, non c'erano liste in questa situazione.

## [1.17.4] - 2026-10-16

### Fixed
- **Tornando all'app con la rete che va e viene, nessuna richiesta parte più senza il tuo accesso, e una modifica fatta in quel momento resta in coda invece di andare persa** ([#229](https://github.com/E-Lop/entro/issues/229), gemella di entro-mobile#259). Con la scheda lasciata in background più di un'ora il token d'accesso scade. Se poi il rinnovo non arriva al server, la libreria di Supabase dice che la sessione non c'è, e succedevano due cose. Tornando alla scheda, la rilettura della lista partiva come anonima e il server la rifiutava. E una modifica fatta in quel momento, per esempio togliere un alimento, si annullava con «Utente non autenticato», e la riga tolta tornava in lista. Ora una richiesta senza il tuo token non parte, e per l'app è come una rete assente. Le modifiche si mettono in pausa e partono da sole, una volta sola, appena il rinnovo riesce.

  Riprodotto e provato in Chromium sul Supabase locale (`tests/e2e/expired-token-no-anonymous-requests.spec.ts`). A scheda sempre visibile il difetto non c'era. Safari e l'iPhone non sono stati provati.

## [1.17.3] - 2026-10-16

### Security
- **Una foto ereditata da una lista condivisa la leggono, la sostituiscono e la cancellano solo i membri di quella lista** ([#228](https://github.com/E-Lop/entro/issues/228)). Quando qualcuno esce da una lista condivisa, i suoi alimenti restano agli altri e le loro foto pure: la lista le eredita. Le foto però restano nella cartella di chi le ha caricate, e le regole dello Storage lasciavano ancora passare due persone. La prima era chi era uscito. La seconda erano i suoi nuovi compagni di lista, se entrava in un'altra, anche senza essere mai stati nella lista di prima. Tutti e due potevano leggerle, sostituirle e cancellarle, e se le cancellavano chi restava perdeva la foto. Nessuno dei due client ci arrivava: serviva una chiamata allo Storage scritta a mano. Ora, quando una lista ha ereditato una foto, la cartella non basta più: passano solo i membri di quella lista, e chi ci rientra riprende l'accesso. Le foto che nessuna lista ha ereditato restano a chi le ha caricate, come prima.

  È una migrazione del database. L'app non cambia.

## [1.17.2] - 2026-10-16

### Fixed
- **Chi esce da una lista condivisa non fa più sparire le foto dei suoi alimenti a chi resta** ([#226](https://github.com/E-Lop/entro/issues/226)). Quando un membro usciva con «Abbandona lista condivisa», i suoi alimenti restavano nella lista com'è deciso, ma le loro foto non si leggevano più: chi restava vedeva il riquadro degli alimenti senza foto. La foto sta nella cartella di chi l'ha caricata, e gli altri la leggono solo finché lui è nella lista. Alla cancellazione dell'account e quando chi ha creato la lista toglie un membro, le foto degli alimenti che restano erano già messe da parte per chi resta; uscendo da sé no. Ora `leave_list()` fa lo stesso. Chi è uscito non vede più niente della lista, come prima.

  Le liste che hanno già perso un membro prima di oggi non si recuperano con questo rilascio: prima si conta in produzione quante sono. L'app non cambia: è una migrazione del database.

## [1.17.1] - 2026-10-14

### Changed
- **Le pull request ricevono una revisione automatica di CodeRabbit, in prova** ([#232](https://github.com/E-Lop/entro/issues/232)). Dura le prossime dieci PR: ogni commento si conta come vero, doppione, falso o rumore, e alla fine CodeRabbit resta solo se ha trovato difetti che CI, plugin di sicurezza e revisione prima della PR non avevano visto, senza costare più di quanto ha reso. La configurazione è `.coderabbit.yaml`: revisioni in italiano, `CLAUDE.md` e `CONTRIBUTING.md` come linee guida, il corpo della PR non viene riscritto, e un controllo avvisa quando mancano la versione, la sezione del CHANGELOG o la sua link reference. È consultivo: non blocca il merge.

  L'app non cambia: nessun file che il browser scarica è stato toccato.

## [1.17.0] - 2026-10-12

### Added
- **Un controllo settimanale delle segnalazioni di sicurezza delle dipendenze** ([#221](https://github.com/E-Lop/entro/issues/221)). Le segnalazioni si scoprivano aprendo la scheda Security o leggendo l'output di `git push`, e la scheda da sola non le mostrava tutte: l'8 ottobre `npm audit` ne dava due, `fast-uri` e `braces`, che Dependabot non aveva aperto. Ora ogni lunedì un workflow confronta `npm audit` con l'elenco delle segnalazioni già valutate (`scripts/weekly-audit.mjs`), e si può lanciare a mano.

  Non esce rosso perché «ci sono vulnerabilità»: le due che restano, `postcss-selector-parser` e `braces`, arrivano da Tailwind 3 e sono accettate nella [#222](https://github.com/E-Lop/entro/issues/222), e un rosso permanente insegnerebbe a ignorarlo. Esce rosso quando c'è qualcosa da fare: una segnalazione non ancora valutata, una accettata che non compare più, una accettata che ha ora una versione corretta diversa da quella del giorno della valutazione. Che una correzione esista lo legge dall'advisory su GitHub e non da `fixAvailable` di npm, che per `braces` propone il passaggio a Tailwind 4 mentre una versione corretta di `braces` non esiste.

  Se non capisce il proprio input (un rapporto che non è JSON, una forma cambiata, un'advisory che manca) fallisce invece di passare. Cosa fare quando esce rosso sta in `CONTRIBUTING.md`.

  L'app non cambia: nessun file che il browser scarica è stato toccato.

## [1.16.0] - 2026-10-08

### Added
- **Chi ha creato una lista condivisa può togliere un membro** ([#196](https://github.com/E-Lop/entro/issues/196)). Fino a oggi chi entrava in una lista per errore ci restava finché non usciva da sé: revocare un invito previene, non rimedia. Ora chi ha creato la lista trova in fondo al menu «Inviti» l'elenco «Membri della lista», con «Togli» accanto a ogni nome: il nome completo, o l'email quando il nome manca. Se chi l'ha creata non ne fa più parte, l'elenco lo vede il membro entrato da più tempo. Gli altri membri non lo vedono, e il server i nomi li dà solo a chi può togliere.

  Prima di togliere l'app chiede conferma, col nome della persona e le tre conseguenze: gli alimenti che ha inserito restano nella lista, con le loro foto; lei riparte da una lista personale vuota; gli inviti ancora attivi della lista smettono di funzionare, di chiunque siano, perché un codice non ha destinatario. Il rientro con un invito nuovo non è impedito.

  Chi è stato tolto lo legge alla prossima apertura dell'app, o tornando sull'app se l'aveva aperta: «Non fai più parte della lista condivisa. I tuoi alimenti sono rimasti lì.» Una volta sola, su qualunque dispositivo, e senza dire chi l'ha tolto. In quel momento spariscono dal dispositivo le foto della lista tenute per l'uso offline.

  Sul database è una funzione sola, `remove_list_member`, che fa tutto nella stessa transazione: se un passo fallisce non resta niente a metà, e nessuno resta senza lista. Una rimozione e un'uscita volontaria della stessa persona nello stesso momento lasciano una lista sola (provato con due sessioni sovrapposte, nei due ordini).

  **Diverso da quanto deciso al triage**: il messaggio in tempo reale per chi ha l'app aperta non esisteva. Il gestore era nel codice ma nessuno lo chiamava, e `list_members` non è fra le tabelle che il server annuncia. Deciso l'8 ott 2026: niente realtime, l'avviso compare al ritorno in primo piano.

  **Non coperto**: le foto che la persona tolta aveva caricato stanno nella sua cartella, e quelle continua a poterle leggere e cancellare. Chi resta le vede; se lei le cancella, l'alimento resta senza foto.

  Provato in Chromium sul Supabase locale, con due utenti in due contesti: A toglie B con B collegato, e B tornando sulla scheda trova l'avviso e una lista vuota; A toglie B a app chiusa, e B alla riapertura trova l'avviso una volta sola. **Richiede la migrazione `20261008120000_remove_list_member.sql` in produzione prima di questa versione.**

## [1.15.13] - 2026-10-08

### Fixed
- **Chi ha chiesto più contrasto al sistema ora vede il contorno dei campi** ([#217](https://github.com/E-Lop/entro/issues/217), gemella di entro-mobile#243). Il contorno di campi, menu a tendina e pulsanti con contorno stava a 1,26:1 sul fondo in chiaro e a 1,31:1 in scuro: sotto il 3:1 che WCAG 1.4.11 chiede al confine di un controllo. Con «Aumenta contrasto» attivo nel sistema (`prefers-contrast: more`) ora sta a 3,69:1 in chiaro e a 4,61:1 in scuro, e non scende sotto 3,38:1 sul fondo grigio più sfavorevole.

  **Per tutti gli altri non cambia niente**: senza quella preferenza gli scatti di login e form, in chiaro e in scuro, sono identici pixel per pixel a quelli di prima. Card, separatori, contorno d'errore e anello del fuoco non cambiano in nessuna condizione: la regola tocca solo il colore dei campi.

  Misurato dagli scatti in Chromium, emulando la preferenza, su login e form di modifica nei due temi. Non provato su un sistema con «Aumenta contrasto» acceso davvero, né su Safari e Firefox. I colori forzati di Windows (`forced-colors`) restano fuori.

## [1.15.12] - 2026-10-08

### Fixed
- **Con la lista aperta da più di un'ora, le foto più in basso non restano rotte** ([#211](https://github.com/E-Lop/entro/issues/211)). L'indirizzo firmato di una foto vale un'ora e niente lo rinnovava mentre la card restava a schermo. Il browser chiede le foto più in basso solo quando ci si scorre sopra: dopo un'ora le chiedeva con un indirizzo scaduto, l'archivio rifiutava, e al posto della foto restava l'icona dell'immagine rotta fino al riavvio dell'app. È l'innesco del difetto corretto nella 1.15.6, dove quel rifiuto finiva anche nella cache.

  Ora gli indirizzi si rinnovano da soli dopo 55 minuti finché la foto è a schermo, tutti in una richiesta. Tornando sull'app dopo averla lasciata in background si rinnovano quelli invecchiati nel frattempo: con la pagina nascosta i timer del browser non girano, e l'intervallo da solo non bastava. Solo le foto rileggono al ritorno; il resto dell'app no, come prima. Durante il rinnovo la foto a schermo resta, e resta anche se il rinnovo fallisce.

  Se una foto non si carica lo stesso, la card ne richiede l'indirizzo una volta. Se non si carica nemmeno così mostra il riquadro degli alimenti senza foto, e non chiede altro. Nel form di modifica l'anteprima fa lo stesso, e al posto della foto dice «Errore caricamento»; la foto si può ancora togliere.

  Provato in Chromium sul Supabase locale, con la scadenza della firma portata a 3 secondi: quattordici card, attesa, scorrimento fino in fondo. Prima 10 foto su 14, ora 14. Il rinnovo dopo 55 minuti è provato nel browser spostando l'orologio della pagina; quello al ritorno in primo piano solo nei test unitari.

## [1.15.11] - 2026-10-08

### Fixed
- **Aprire l'app senza rete non porta più al login chi una sessione ce l'ha** ([#216](https://github.com/E-Lop/entro/issues/216), gemella di entro-mobile#235). Dopo più di un'ora dall'ultimo uso il token d'accesso è scaduto e va rinnovato. Se in quel momento il server non rispondeva, l'avvio prendeva il rinnovo fallito per un'uscita: 77 secondi di attesa a tutto schermo, poi la pagina di accesso. La sessione era ancora nel browser, e con lei la lista salvata per l'uso offline, che così non si vedeva.

  Ora fra dashboard e login decide la sessione salvata, non la rete. Chi ne ha una entra subito e trova la lista che il dispositivo aveva già; se la sessione vale ancora lo dice il server dopo, senza far aspettare nessuno. Si esce solo quando è il server a rifiutarla, con la stessa pulizia di «Disconnetti», o quando una sessione salvata non c'è. Al ritorno della rete il token si rinnova da solo. I link di reimpostazione password e di conferma, che portano la sessione nell'indirizzo, passano dal percorso di prima.

  Provato in Chromium sul Supabase locale. Sulla build col service worker e la rete spenta davvero: dashboard in meno di un secondo con le due card salvate, ancora lì dopo 86 secondi, e a rete tornata la lista è passata a cinque senza toccare niente. L'E2E nuovo fa cadere solo Supabase, perché gira sul server di sviluppo che non ha service worker: senza la correzione cade, e cade anche togliendo la sola parte che ignora la sessione vuota consegnata da auth-js.

  **Non cambia** cosa si può fare senza rete una volta dentro. Con più progetti Supabase sulla stessa origine, cosa che succede solo in sviluppo, la sessione letta all'avvio è la prima trovata: se non è quella giusta il server la rifiuta e si esce.

## [1.15.10] - 2026-10-08

### Security
- **Undici delle dodici segnalazioni Dependabot aperte si chiudono aggiornando il lockfile** ([#219](https://github.com/E-Lop/entro/issues/219)). `undici` 7.29.0 → 7.30.0 (sei segnalazioni, arriva da `jsdom`, cioè dai test), `brace-expansion` sulle tre linee dell'albero (1.1.21, 2.1.7, 5.0.12), `sharp` 0.35.4 → 0.35.5 e `source-map-js` 1.2.1 → 1.2.2. Tutte in dipendenze di **sviluppo**. Il `package.json` cambia solo nel numero di versione: gli intervalli e gli override accettavano già le versioni corrette, era fermo il lockfile.

  In più `fast-uri` 3.1.7 → 3.1.8: `npm audit` la segnalava (GHSA-hrr3-gc8f-f4qj) e Dependabot non ancora. Stessa cura, stessa PR.

  **Restano aperte due advisory, tutte e due sotto Tailwind 3.** `postcss-selector-parser`: la correzione è nella serie 7, e Tailwind 3 chiede la 6. `braces` (GHSA-vfj7-8cjw-p6xm): non esiste una versione corretta. Girano quando si genera il CSS, sui selettori e sui percorsi di questo repo. Sono le stesse valutate in entro-mobile#249 ed entro-mobile#246. `npm audit` passa da 12 voci a 7, che sono queste due risalite lungo la catena fino a `tailwindcss`.

  Provato: lint, typecheck, 774 test, build, la suite di smoke e i 61 E2E sul Supabase locale; `sharp` ridimensionando un'immagine fuori dal repo. Non provato: che il bundle servito sia identico byte per byte a quello della 1.15.9.

## [1.15.9] - 2026-10-07

### Fixed
- **«Riprova» sulla dashboard rilancia anche le categorie, quando mancano** ([#210](https://github.com/E-Lop/entro/issues/210), gemella di entro-mobile#216). Se all'apertura cadevano sia la lettura degli alimenti sia quella delle categorie, «Riprova» riportava gli alimenti e lasciava le categorie in errore finché la pagina non veniva ricaricata: sono due letture, e il pulsante rilanciava solo la prima. Il browser non rimediava da solo, perché il rilancio al ritorno sulla scheda è spento per tutta l'app. Di solito non si vedeva, perché chi ha già usato l'app ha le categorie in cache; colpiva la prima apertura. Ora i due «Riprova» rilanciano gli alimenti e, se le categorie non ci sono, anche loro; le categorie già caricate non vengono rilette. Vale anche per chi tocca «Riprova» mentre le categorie stanno ancora ritentando. Provato nel browser sul Supabase locale: l'E2E nuovo cade senza la correzione e passa con lei.

## [1.15.8] - 2026-10-05

### Security
- **Entrando dopo un altro account, nella stessa scheda, non si vede più la sua lista per un istante**. «Disconnetti» non ricarica la pagina, e la cache in memoria degli alimenti non veniva svuotata: le sue chiavi non portano l'utente, quindi chi accedeva subito dopo si trovava la dashboard montata sopra i dati di chi era appena uscito, finché la lista non veniva riletta. Riprodotto in Chromium contro la Supabase locale: il secondo account, con zero alimenti, vedeva le tre card del primo. Ora all'uscita la cache in memoria si svuota insieme a quella persistita, anche quando il server rifiuta il logout e quando la sessione finisce da sola; dopo la correzione le card viste dal secondo account sono zero. Trovato dalla revisione di sicurezza automatica della 1.15.7; il comportamento c'era da prima.

  Con la cache se ne vanno anche le scritture ancora in coda: una modifica fatta offline e non ancora sincronizzata al momento dell'uscita va persa. Prima sarebbe partita al ritorno della rete con la sessione di chi era entrato dopo. La copia persistita di quella coda veniva già cancellata all'uscita.

## [1.15.7] - 2026-10-05

### Security
- **Uscendo, le foto viste non restano più nel browser** (#213). Il service worker tiene in cache le foto degli alimenti già viste, fino a 200 per 7 giorni, per mostrarle offline. La chiave non contiene la firma dell'indirizzo, quindi la cache risponde senza che il server ricontrolli il permesso. Niente la svuotava: dopo «Disconnetti», chi usava lo stesso browser poteva ancora leggere le foto di chi c'era prima, e chi lasciava una lista condivisa conservava le foto degli altri membri. Trovato dalla revisione di sicurezza del commit della 1.15.6; il comportamento c'era da prima. Riguarda solo il dispositivo dove le foto erano già state viste.

  Ora la cache delle foto si svuota all'uscita, anche quando il server rifiuta il logout; alla cancellazione dell'account; quando si lascia una lista condivisa; quando si viene tolti da una lista con l'app aperta. Vale anche quando la sessione finisce senza passare da «Disconnetti»: chiusa da un altro dispositivo con «Esci dagli altri dispositivi», scaduta, o sparita con l'account. In quel caso sparisce anche la copia delle liste in IndexedDB, che prima restava. Lasciando una lista la cache si svuota due volte, subito e un attimo prima che la pagina si ricarichi, perché nel mezzo le card sono ancora a schermo e una foto potrebbe rientrarci. E chi accede parte comunque da una cache vuota. Se la cancellazione della cache fallisce, l'uscita avviene lo stesso. I file dell'app e i font non vengono toccati.

  **Non coperto**: chi viene tolto da una lista mentre l'app è chiusa conserva le foto già viste finché la cache non scade o non esce. `docs/guides/privacy.md` ora dice cosa sparisce e quando, e questo limite.

  Provato in Chromium sulla build contro la Supabase locale: dopo l'accesso la cache ha la foto della card, dopo «Disconnetti» la cache non esiste più. Gli altri momenti sono coperti dai test unitari, non provati nel browser. I due buchi della prima stesura, la sessione chiusa da fuori e la cache che si riempiva di nuovo prima del reload, li ha trovati la revisione di sicurezza automatica.

## [1.15.6] - 2026-10-05

### Fixed
- **Una foto non resta più rotta per giorni dopo essere stata chiesta con un indirizzo scaduto** (#211). Le foto si leggono con indirizzi firmati che valgono un'ora. Il service worker le teneva in cache per 7 giorni sotto una chiave senza la firma, e accettava anche le risposte «opache», quelle di cui non può leggere lo stato: l'`<img>` della card chiedeva la foto senza CORS, quindi ogni risposta era opaca. Bastava che una foto venisse chiesta una volta con un indirizzo scaduto, per esempio scorrendo la lista dopo aver lasciato l'app aperta più di un'ora, e in cache finiva il rifiuto del server. Da lì quella foto restava un riquadro rotto su quel dispositivo, anche con indirizzi nuovi e validi e anche dopo aver chiuso e riaperto l'app. Le foto nel bucket erano intatte, e sugli altri dispositivi si vedevano. Segnalata dal maintainer sulla PWA installata su iPhone.

  Tre correzioni. La card chiede la foto in CORS (`crossorigin="anonymous"`), così la risposta si può leggere. La cache tiene solo le risposte 200, che è il default che Workbox dà a `CacheFirst` e che `sw.ts` scavalcava con `statuses: [0, 200]`. E la cache cambia nome, da `supabase-images-cache` a `supabase-images-v2`: la vecchia viene cancellata quando il nuovo service worker si attiva, così i dispositivi già colpiti si riparano da soli. Si attiva alla prima riapertura dell'app dopo l'aggiornamento.

  Riprodotto e provato in Chromium sulla build vera contro la Supabase locale: con la regola di prima, dopo un indirizzo scaduto due indirizzi validi danno ancora la foto rotta, e in cache c'è una voce `opaque`; con la regola nuova la foto torna al primo indirizzo valido. **Non provato su Safari di iOS**, che è dove il difetto è stato visto. Resta l'innesco: con l'app aperta da più di un'ora una foto mai vista può non caricarsi finché l'indirizzo non viene rinnovato. Non resta più rotta, ed è il seguito della #211.

## [1.15.5] - 2026-09-29

### Fixed
- **Gli errori di scrittura arrivano allo screen reader come alert** (#121). Quando una creazione, una modifica, un cambio di stato o una rimozione falliscono, il rollback rimette la lista com'era e un toast spiega perché. sonner però mette tutti i toast in una sola live region `polite` (letto sul DOM reso e nella sorgente installata, 2.0.7), e lo screen reader accodava l'errore invece di interrompere. MDN, *ARIA: alert role*, nomina alla lettera questo caso: «The connection to the server was lost so local changes will not be saved». Ora lo stesso messaggio va anche in una regione con `role="alert"`, visibile solo agli screen reader. La regione è nel DOM, vuota, prima di qualunque scrittura, e ogni annuncio la svuota e la riempie: MDN avverte che un alert creato già pieno spesso non viene letto. Il toast visivo non cambia, e successi e informazioni restano `polite`.

## [1.15.4] - 2026-09-29

### Fixed
- **Il testo tenue regge 4,5:1 anche sopra i riquadri grigi, nel tema chiaro** (#162). `--muted-foreground` passa da 45,1% a 43% di luminosità, cioè da `#737373` a `#6e6e6e`. Sopra `bg-muted` (`#f5f5f5`), nei riquadri informativi dei dialoghi «Invito creato», «Abbandona lista» e «Unisciti alla lista», stava a 4,35:1, sotto la soglia di WCAG 1.4.3. Ora è a 4,68:1. Nell'account delle Impostazioni, su `bg-muted/50`, passa da 4,54:1 a 4,89:1, e sulla card da 4,74:1 a 5,10:1. Il tema scuro non cambia. Un test legge i token da `src/index.css` e calcola il contrasto sulle quattro superfici nei due temi. La lente decorativa della ricerca resta a 2,81:1, dichiarata esente da WCAG 1.4.11 perché accanto c'è l'etichetta «Cerca per nome».

## [1.15.3] - 2026-09-29

### Fixed
- **Una lettura degli alimenti fallita non è più una dispensa vuota** (#181). Se la lettura falliva, la dashboard mostrava «Nessun alimento ancora», come se la lista fosse vuota. Dal 25 al 27 settembre 2026 è successo a tutti gli utenti per circa 41 ore, e nessuno ha visto un errore (#179). Ora la dashboard distingue quattro stati:
  - **caricamento**: invariato;
  - **alimenti non disponibili**: nessun dato da mostrare. Compaiono «Non riusciamo a caricare gli alimenti» e un pulsante «Riprova». Il testo dipende dalla connessione: online «Riprova tra poco.», offline «Controlla la connessione e riprova.» (decisione del maintainer). Offline React Query non fallisce, mette la lettura in pausa, e fino a oggi anche quello diventava una dispensa vuota;
  - **aggiornamento fallito**: la lista resta visibile e sopra compare «Non riusciamo ad aggiornare gli alimenti. Riprova tra poco.» con «Riprova». Offline l'avviso non c'è, perché c'è già il banner offline;
  - **dispensa davvero vuota**: «Nessun alimento ancora», solo quando la lettura è riuscita.

  Il messaggio del server non arriva mai a schermo, e messaggio e avviso sono annunciati dagli screen reader come gli altri stati.

## [1.15.2] - 2026-09-29

### Fixed
- **Il banner offline usa il singolare per una sola modifica in attesa** (#170). Con una sola operazione in coda diceva «Sei offline - 1 modifiche in attesa di sincronizzazione». Ora dice «1 modifica». Con due o più il testo resta al plurale, e senza modifiche in coda resta «i tuoi dati sono disponibili dalla cache». Il test del banner controlla il testo esatto per 0, 1 e 2.

## [1.15.1] - 2026-09-29

### Changed
- **La guida rapida e il README dicono che un invito si può revocare** (#194). La v1.15.0 aveva aggiornato la guida completa, in app e in `USER_GUIDE.md`. La guida rapida elencava ancora solo «crei un codice, accetti quello di qualcun altro o abbandoni la lista condivisa», e il README non nominava la revoca.
- **Il nome dei backup del pre-push porta anche l'ora**: `backup_pre<issue>_<data>-<ora>_{schema,data}.sql`. Il 29 settembre due pre-push della #184 nello stesso giorno hanno dato lo stesso nome ai backup, e il secondo ha sovrascritto il primo. La fotografia di prima della prima migrazione è rimasta solo nei backup giornalieri di Supabase.

## [1.15.0] - 2026-09-29

### Added
- **Chi ha creato un invito lo può revocare** (#194). Fino a oggi un invito non si ritirava: restava valido 7 giorni per chiunque avesse il codice, e la riga restava per sempre. Ora nel dialogo «Crea invito» compare l'elenco dei propri inviti attivi. Per ognuno ci sono il codice, quando è stato creato («Creato oggi alle 15:32») e quanto manca alla scadenza, e l'azione «Revoca», che chiede conferma. Un invito non ha destinatario, perché entra chi usa il codice per primo: accanto al codice il giorno e l'ora aiutano a riconoscerlo (decisione del maintainer). Un codice revocato non si valida più e non fa entrare, con gli stessi esiti di un codice mai esistito. Chi era già entrato con quel codice resta nella lista. Sul database una policy di DELETE consente al creatore di cancellare i propri inviti in qualunque stato, e a nessun altro, nemmeno agli altri membri della lista. Guida utente e guida in app dicono come si fa.

## [1.14.4] - 2026-09-29

### Security
- **Si esce da una lista solo con `leave_list()`** (#184, seconda metà). `authenticated` non ha più il permesso di cancellare righe di `list_members`, e la policy «Users can remove themselves from lists» è tolta. Con la cancellazione diretta un utente poteva uscire dalla propria lista personale e lasciarla orfana, invisibile e con gli alimenti dentro. Dalla v1.14.3 i client escono con la RPC, che fa uscita e lista nuova in una transazione e rifiuta chi è l'unico membro. Un client più vecchio che prova a uscire riceve un errore di permesso, e a schermo la frase generica. Il test E2E sulle liste orfane portate via con l'account ora crea lo stato con la service role, perché un utente non ci arriva più.

## [1.14.3] - 2026-09-29

### Security
- **Tre permessi più larghi di quanto i client usassero** (#184). Con chiamate API fatte a mano, un utente autenticato poteva:
  - scrivere un invito direttamente in `invites`, scegliendo codice, scadenza e stato, saltando `create-invite`. Ora `authenticated` non ha più né il permesso né la policy di insert: gli inviti nascono solo dalla Edge Function;
  - inserire un alimento con il `user_id` di un altro utente, o cambiarlo in update. Ora l'insert vuole il proprio `user_id`, e un trigger rifiuta il cambio di `user_id` quando a scrivere è un client. Il divieto guarda il ruolo e non il cambio in sé, perché la cancellazione di un account mette a NULL `user_id` degli alimenti rimasti in una lista condivisa, e quella scrittura la fa Postgres. Un membro di una lista condivisa continua a modificare gli alimenti inseriti dagli altri.

  Nessuno dei due esponeva dati di altri utenti.

### Fixed
- **Abbandonare una lista condivisa è una chiamata sola** (#184). «Abbandona lista» erano due chiamate del client: la cancellazione della propria riga in `list_members`, poi `create_personal_list`. Se la seconda falliva, l'utente restava senza lista. Ora c'è la RPC `leave_list()`, che fa le due cose nella stessa transazione. Rifiuta chi è l'unico membro della sua lista, che prima poteva uscirne via API lasciandola orfana e invisibile. Due membri di una lista di due che escono insieme non la lasciano senza membri: la RPC blocca la lista mentre conta. Senza il blocco succedeva tre volte su tre, e la prova ora gira in CI (`supabase/tests/concurrency/leave_list_race.sh`). Le frasi che l'utente legge non cambiano. Il permesso di cancellare direttamente la propria riga resta finché i client vecchi non sono aggiornati: lo toglie una seconda migrazione.

## [1.14.2] - 2026-09-29

### Fixed
- **Un invito aperto da chi ha già un account si accetta su `/join/CODICE`, e la Edge Function `accept-invite` non esiste più** (#183). Con un `invite_token` nell'URL la pagina di accesso accettava l'invito da sé, con `accept-invite`. La funzione usava la chiave `service_role` e inseriva l'utente nella lista dell'invito senza toglierlo dalla sua: due righe in `list_members`, e da lì ogni lettura della sua lista in errore. Da un'interfaccia non ci si arrivava dal 21 gennaio 2026, e in produzione non ha fatto vittime. Dalla v1.14.1 il database la rifiutava già. Ma chi apriva un invito da non autenticato e passava dalla registrazione all'accesso perdeva il codice. Da questa versione:
  - il link «Accedi» della registrazione porta il codice (`/login?code=…`), e «Registrati» della pagina di accesso lo riporta indietro;
  - dopo l'accesso, con un codice valido, si va a `/join/CODICE`, dove il dialogo esistente chiede conferma e accetta l'invito con `join_list_via_invite`; senza codice, o con un codice non valido, si va alla dashboard come prima;
  - `acceptInvite()`, la Edge Function `accept-invite` e la sua voce in `supabase/config.toml` sono tolte, e il parametro `invite_token` non si legge più.

  Verificato nel browser sul Supabase locale: un utente con un alimento nella sua lista apre `/join/CODICE` da non autenticato, passa dalla registrazione all'accesso, accede, vede l'avviso sulla perdita dei dati, conferma, e alla fine ha una sola riga in `list_members`, nella lista dell'invito. Nessuna chiamata ad `accept-invite`. La funzione pubblicata in produzione la toglie il maintainer, dopo il rilascio.

## [1.14.1] - 2026-09-29

### Fixed
- **Un utente sta in una lista sola, e ora lo garantisce il database** (#195). Due utenti in produzione avevano due liste personali ciascuno, create a meno di un millisecondo l'una dall'altra fra febbraio e marzo 2026. Al primo accesso `checkAndAcceptInvite` parte due volte, e `create_personal_list` controllava e poi inseriva senza lock: due chiamate concorrenti creavano due liste. Con due righe in `list_members` la lettura della lista dell'utente va in errore, e per quei due utenti salvare un alimento non ha mai funzionato. La pulizia in produzione l'ha fatta il maintainer il 28 settembre. Da questa versione:
  - un indice unico su `list_members(user_id)` rifiuta la seconda riga, qualunque sia la lista;
  - `create_personal_list` sotto concorrenza restituisce a tutte e due le chiamate la stessa lista, invece di crearne una seconda o di rispondere `unexpected`;
  - la Edge Function `accept-invite`, che mette un utente in una seconda lista (#183), viene rifiutata dal database invece di scrivere.

  Provato con due sessioni `psql` che si sovrappongono per costruzione: col corpo vecchio e senza indice ogni giro produce due liste, col corpo vecchio e l'indice la seconda chiamata risponde `unexpected`, con la migrazione 20 giri su 20 danno una lista sola. La prova gira in CI dopo pgTAP (`supabase/tests/concurrency/create_personal_list_race.sh`). I client non cambiano.

## [1.14.0] - 2026-09-28

### Added
- **Un pre-push che prova le migrazioni sulla forma di produzione prima di ogni `db push`** (#188). Il 25 settembre una migrazione verde su pgTAP e sugli E2E ha rotto ogni lettura in produzione per circa 41 ore (#179): i test giravano sullo schema ricostruito dalle migrazioni del repo, non su quello di produzione. `npm run db:prepush -- <issue>`, lanciato dal maintainer con il token, fa quattro cose:
  - controlla che in produzione manchino esattamente le migrazioni del ramo;
  - fa i due backup;
  - stampa il diff pg-delta, per ora non bloccante (#182);
  - carica la forma di produzione in uno stack Supabase separato, `entro-prodshape`, e ci prova le migrazioni nuove con pgTAP e la suite di smoke (#187).

  La copia deve avere la stessa **impronta** della produzione, letta dal solo catalogo: funzioni con corpo, `search_path` e permessi; policy; trigger su `auth.users`; permessi, RLS e privilegi di default; bucket; categorie. Se non ce l'ha, il comando si ferma nominando gli oggetti diversi. Il dump di schema da solo non basta: nello stack ombra gli oggetti nascono con i privilegi di default di Supabase, e `anon` avrebbe avuto tutto su `foods`. Per questo il comando rimette i permessi esatti. Lo stack di sviluppo si ferma durante la prova e riparte alla fine, anche su errore o Ctrl-C, con un controllo su utenti, alimenti e volumi. **Il push resta a mano**: il comando stampa i due comandi da lanciare.

  Provato mordendo in modalità locale (`--local`, dove lo sviluppo fa la parte della produzione):
  - una policy di `storage.objects` o il trigger su `auth.users` tolti dallo stack ombra fermano il comando al passo 5, e ne nominano il nome;
  - una migrazione con la forma della #179 lo ferma al passo 6, mentre la stessa col corpo qualificato passa;
  - una migrazione mancante che non è del ramo lo ferma al passo 1;
  - un Ctrl-C durante la prova lascia sviluppo e volumi come prima;
  - nessun output contiene JWT, token, URL con password o email.

  Prima corsa vera contro la produzione con una migrazione di prova, fino al `db push --dry-run` e senza push: verde in 129 secondi, con impronta identica al primo colpo. La procedura «prima lo schema, poi il client» è ora in `CONTRIBUTING.md`.

## [1.13.0] - 2026-09-28

### Added
- **Una suite di smoke API che dice se l'app funziona contro un database vero** (#187). pgTAP ed E2E girano sullo schema ricostruito dalle migrazioni del repo: il 25 settembre erano verdi mentre in produzione ogni lettura di `lists` e `foods` rispondeva 404 (#179). La suite nuova, in `tests/smoke/`, usa due account sentinella, A e B, con la sola chiave anon e le loro sessioni, mai `service_role`. Si configura dall'ambiente, quindi lo stesso codice gira in locale, sulla forma di produzione (#188) e in produzione (#189).
  - **Dati noti.** Cinque alimenti di A con id fissi, uno per stato di scadenza, e una foto. Le date sono offset dal giorno del ripristino ricavati dalle soglie di `getExpiryStatus()`; il giorno è quello di `Europe/Rome`.
  - **Ripristino idempotente** (`npm run smoke:restore`). Se B è rimasto nella lista di A lo fa uscire; toglie da A gli alimenti estranei e riscrive i noti; rimette la foto; svuota lista e cartella di B. Non fa mai uscire una sentinella dalla propria lista, e se una delle due ha più di una lista si ferma senza scrivere. Gli inviti non li tocca, perché con la sola sessione di A non si possono chiudere (#194).
  - **Livelli** (`SMOKE_LEVELS=a,b,c npm run smoke`). (a) lettura: la lista, le due funzioni della RLS, i cinque alimenti con date e stati confrontati col giorno del loro ultimo ripristino, così il giro di mezzanotte non dà falsi allarmi, e la foto da un URL firmato. (b) un alimento creato, modificato, con un esito, tolto e cancellato, riletto dopo ogni passo. (c) A invita con `create-invite`, B aderisce con `join_list_via_invite`, vedono la stessa lista, B esce. Ogni `{ error }` di supabase-js fa fallire il test.
  - **Output**: solo nome del test e una categoria scritta nel codice, perché i log di questo repo sono pubblici. `tests/smokeOutput.test.ts`, in `npm test`, lancia due corse volutamente rosse e controlla che non escano JWT, token di URL firmati, l'host o le email. Provato facendo stampare `error.message` al reporter: rosso, con dentro il JWT e l'email della fixture.
  - **In CI**: `npm run smoke:local` crea le sentinelle con gli helper E2E (sotto la guardia della #186), poi ripristino, livelli a, b e c, ripristino, sul Supabase locale del job E2E.

  Provato mordendo sul locale. Un alimento cancellato, una data spostata, la foto tolta e `get_user_list_ids()` ricreata come nella #179 fanno diventare rosso il livello (a), ognuno con la sua categoria. B lasciato nella lista di A viene fatto uscire dal ripristino; B con due liste lo ferma, e il database resta identico, `updated_at` compresi. Dopo una corsa di (a) `updated_at` e oggetti del bucket sono identici a prima, e due ripristini di fila lasciano gli stessi id, le stesse date e un solo oggetto.

## [1.12.32] - 2026-09-28

### Fixed
- **Gli helper E2E rifiutano ogni Supabase che non sia locale** (#186). `tests/e2e/helpers/supabase.ts` crea un client `service_role` con URL e chiave presi dall'ambiente, e crea e cancella utenti. Con le variabili di produzione esportate per errore, la suite avrebbe scritto in produzione. Ora `assertLocalSupabase` gira al caricamento del modulo, prima di ogni client: rifiuta un host diverso da `127.0.0.1`, `localhost` e `[::1]`, un URL che non si interpreta e una chiave diversa da quella demo. Nessuna variabile d'ambiente la disattiva.

  Provata mordendo con una sonda che registra e blocca le connessioni verso l'host. Su `main`, con `E2E_SUPABASE_URL=https://example.supabase.co`, la prima spec ha tentato `GET /auth/v1/admin/users` su quell'host. Con la guardia le 19 spec che importano gli helper falliscono al caricamento con il suo messaggio, Playwright non avvia nessun test e la sonda resta vuota.

- **La password degli utenti E2E ha una fonte sola** (#186). Era scritta a mano in 19 spec su 20; ora è `E2E_PASSWORD` negli helper. `tests/e2ePassword.test.ts`, dentro `npm test`, fallisce se una spec contiene la password canonica o assegna un letterale a un nome che contiene «password»; controlla anche di aver trovato le spec. Provato aggiungendone due a una spec, poi tolte. Resta permessa una password sbagliata passata direttamente a un campo, che è il dato di un test.

- **La ricerca di un utente per email scorre tutte le pagine** (#186). `deleteE2EUserByEmail` e `countFoodsByUserEmail` leggevano solo la prima pagina di `listUsers()`, cioè i 50 utenti più recenti: un utente più vecchio risultava inesistente, senza errore. Ora passano da `findUserByEmail`, che chiede pagine con un `perPage` esplicito e si ferma alla prima più corta. Non usa `nextPage`, che in `@supabase/auth-js` 2.98 è sbagliato dalla pagina 10 in poi. `find-user-by-email.spec.ts` lo prova con pagine da un utente, trovando un utente che non sta nella prima: rosso con la ricerca a pagina sola, verde dopo.

## [1.12.31] - 2026-09-27

### Fixed
- **La lista era vuota per tutti, dal 25 settembre** (#179). La v1.12.19 (#74) ha fissato `search_path = ''` su `get_user_list_ids()` e `get_shared_list_member_ids()`, le due funzioni con cui la RLS trova le liste di un utente. In produzione il loro corpo scriveva `from list_members` senza schema, e con il search_path vuoto quel nome non si risolve: Postgres rispondeva 42P01, PostgREST lo traduceva in 404, e le letture di `lists` e `foods` fallivano. I client mostravano una lista vuota senza nessun messaggio, anche entro-mobile, che usa lo stesso backend. Le policy dello storage usano la seconda funzione, quindi anche le foto. **Nessun dato è andato perso**: le righe erano intatte, verificato in produzione in sola lettura.

  Il 27 settembre la correzione è stata applicata subito in produzione, prima di questa release. La migrazione è `20260927090000_rls_helpers_qualified_names.sql`: stesso corpo, con `public.` davanti a `list_members`. È idempotente, e `supabase db push` la registra nello storico senza cambiare niente.

  I test locali non potevano accorgersene. Lo schema di base del repo (`20260109_baseline_core_schema.sql`) qualifica già i nomi, quello di produzione no, quindi i test provavano un corpo che in produzione non c'era. Il guardiano nuovo è `supabase/tests/search_path_qualified_names.test.sql`: nessuna funzione con search_path vuoto nomina una tabella di `public` senza schema, le due funzioni si eseguono, e `authenticated` legge `lists` e `foods` attraverso la RLS. Provato riproducendo in locale la forma di produzione, cioè il corpo senza schema più l'`alter function` della #74: 5/5 rossi, con lo stesso 42P01. Dopo la migrazione `supabase test db` passa per intero.

## [1.12.30] - 2026-09-26

### Changed
- **Le distanze fra elementi seguono cinque gradini con un nome** (#106). Erano dodici valori diversi di `gap-*` e `space-y-*` (213 occorrenze in 43 file), e nessuno diceva perché fosse quel numero. Ora `tailwind.config.js` dichiara i cinque ruoli del bundle di famiglia (`conventions/distance-scale.md`), con gli stessi valori di entro-mobile scritti in `rem`: `paired` 6 px (etichetta e suo campo), `inner` 8 px (pezzi di uno stesso elemento: titolo e sottotitolo, icona e testo, voci di un elenco), `siblings` 12 px (card, opzioni, file di pulsanti), `blocks` 16 px (campi di un form, parti della dashboard), `sections` 24 px (sezioni di una schermata). Ogni occorrenza è stata assegnata per ruolo, non per il numero più vicino; `space-y-*` è dentro la regola con gli stessi nomi.

  Le differenze visibili: la dashboard è più compatta (i blocchi da 24 a 16 px, le card da 16 a 12); le etichette si avvicinano al proprio campo (da 8 a 6); le testate dei dialoghi e delle card si allargano un poco (da 6 a 8); le file di pulsanti e le opzioni di «Com'è finita?» si separano di più (da 8 a 12); le voci degli elenchi passano a 8 px (erano 2 e 4), e la guida si allunga di conseguenza. Icona e testo nelle righe della card, prima metà a 6 px e metà a 8, sono tutte a 8.

  Il guardiano è `src/__tests__/spacingScale.test.ts`: fallisce su una distanza scritta come numero nominando file e riga (provato reintroducendo un `gap-3`), controlla che la scansione trovi dei file e che ogni gradino dichiarato sia usato. Verificato con scatti prima e dopo di undici schermate a 390 e 1280 px, in chiaro e in scuro.

## [1.12.29] - 2026-09-26

### Removed
- **Le preferenze «Ore silenziose» e «Notifiche max al giorno»** (#154). La notifica di scadenza parte una volta al giorno, raggruppata, alle 8:00 UTC (le 10:00 d'estate, le 9:00 d'inverno). Il limite giornaliero con un invio solo non limitava niente. Le ore silenziose facevano peggio: se la fascia copriva l'ora dell'invio, `get_expiring_foods_for_notifications` scartava l'utente e la notifica saltava, senza essere rimandata e senza avviso. Una fascia 22–10 d'inverno lasciava senza notifiche per sempre. Ora le Impostazioni non mostrano più i due controlli, e chi aveva le ore silenziose attive torna a ricevere la notifica.

  La migrazione è `20260926130000_notifications_ignore_quiet_hours_and_daily_limit.sql` e va in produzione con `supabase db push`. Le colonne restano in `notification_preferences`, inutilizzate, per non distruggere dati né cambiare i tipi di entro-mobile.

  Provato: `expiry_notifications.test.sql` (pgTAP). I due casi nuovi, un utente con le ore silenziose sull'ora dell'invio e uno che ha già raggiunto il limite oggi, erano rossi prima della migrazione; i tre di non regressione (intervalli di default, intervalli scelti, notifiche disattivate) erano verdi prima e lo restano. `supabase test db` 37/37. Test di componente: i due controlli non compaiono nemmeno con valori salvati prima, e restano i cinque intervalli e l'attivazione. La prova è in jsdom, non nel browser: la sezione compare solo con una sottoscrizione push attiva.

### Changed
- **Le due guide dicono l'ora vera dell'invio**: le 10:00 d'estate e le 9:00 d'inverno, non «le 10:00» tutto l'anno, e non nominano più le due preferenze. Lo stesso nel README.

## [1.12.28] - 2026-09-26

### Fixed
- **Le RPC degli inviti restituiscono un codice, non una frase** (#101, seconda metà). `join_list_via_invite`, `accept_pending_invite_by_email` e `create_personal_list` mettevano in `error_message` il testo per l'utente, metà in inglese («User not authenticated») e metà in italiano; `create_personal_list` sugli errori imprevisti restituiva il testo di Postgres. Ora restituiscono `not_authenticated`, `invalid_code`, `invalid_or_expired`, `expired` o `unexpected`, e la frase la sceglie `inviteErrorMessage`, che dalla v1.12.23 conosce sia i codici sia le frasi di prima: a schermo non cambia niente. Il `sqlstate` degli errori imprevisti di `create_personal_list` va nel log del server, come già per le altre due.

  La migrazione è `20260926120000_invite_error_codes.sql` e va in produzione con `supabase db push`, **dopo** questa versione ed entro-mobile#196: un client più vecchio mostrerebbe il codice a schermo.

  Provato: `invite_error_codes.test.sql` (8 casi pgTAP, uno per ramo più un controllo che nel corpo delle tre funzioni ogni testo restituito sia un codice) e i due casi di `join_rpcs.test.sql` sul ramo `exception`, rossi prima della migrazione e verdi dopo; `supabase test db` 32/32. Gli E2E degli inviti asseriscono il codice invece di «c'è un messaggio», 16/16 sul Supabase locale.
- **La tabella dei messaggi degli inviti ha un guardiano di parità anche da questo lato**: `inviteErrorMessageParity.family.test.ts` la confronta con la copia di entro-mobile, come `authErrorMessageParity`. Provato rosso cambiando una frase solo qui. La CI porta il file gemello nel clone parziale di entro-mobile.

## [1.12.27] - 2026-09-25

### Changed
- **`npm test` passa in un clone nuovo** (#149). Sei test confrontano entro con due repo affiancati, `entro-family` ed `entro-mobile`, che sono privati: senza, fallivano apposta, quindi chi clonava il repo pubblico vedeva i test rossi, e sulle pull request da un fork la CI falliva sempre. Ora quei test si chiamano `*.family.test.ts` e girano con `npm run test:family`, in un job della CI a parte che parte sul repo principale e non sulle PR dai fork. Senza la sorgente affiancata continuano a fallire, non vengono saltati. Un test nuovo che legge i repo affiancati senza quel nome fa diventare rosso `npm test`. CONTRIBUTING spiega le due suite, e scrive le due regole che finora stavano solo nelle istruzioni interne: codice in inglese, niente dati della risposta nei log.

  Provato in un clone nuovo, senza repo affiancati: `npm test` verde (83 file, 630 test), `npm run test:family` rosso con il messaggio che dice cosa manca. Con i repo affiancati le due suite eseguono 694 test, gli stessi 691 di prima più i 3 del controllo sul confine, provato rosso con un file di prova.

## [1.12.26] - 2026-09-25

### Changed
- **Il verde della barra del browser e della pagina offline è quello di marca** (#150). Il `theme-color` di `index.html` e la pagina offline usavano ancora `#16a34a`, il verde di prima della #127, mentre il manifest ora dice `#006e2d`: due verdi nella stessa app installata. Il pulsante «Riprova» della pagina offline, bianco su quel verde, era a 3,3:1; sul verde di marca è a 6,4:1.
- **`docs/guides/privacy.md` diventa «Come entro implementa il GDPR»** (#150). Era il piano di lavoro di gennaio, con prezzi e fasi, e il README lo linkava come «Privacy Policy». Ora descrive cosa fa il codice: cosa salva sul server e nel browser, cosa contiene l'esportazione, cosa sparisce e cosa resta cancellando l'account, quali terze parti ricevono dati. Ogni voce indica il file che la conferma. La privacy policy vera resta su LegalBlink, e il link «Privacy Policy» del README ora porta lì, come il footer dell'app.
- **Il font dichiarato è quello che si vede** (#150). `src/index.css` metteva Inter in testa a `font-family`, ma l'app non lo carica: dove non è installato si vedeva `system-ui`. Tolto Inter, e `DESIGN.md` dice che il font è quello di sistema.
- **`PHASE_6_LAUNCH_CHECKLIST.md` porta in testa un avviso**: è la checklist del lancio di inizio 2026, non aggiornata, con il vecchio dominio e file che non sono nel repo. Il testo sotto non cambia.

### Fixed
- **Le doc pubbliche descrivono il codice di oggi** (#150).
  - `DESIGN.md`: la palette è quella della v1.12.2 (#127). Primario `#006e2d` con testo bianco, `#62df7d` con testo `#003914` in scuro, stesso verde per `ring`; tolta la nota su `ring-blue-500`, che in `src/` non c'è più.
  - `vite.config.ts`: `theme_color` del manifest passa da `#16a34a` a `#006e2d`.
  - `README.md`: Node 20.19+ o 22.12+ invece di 18+, perché lo chiede Vite 8. L'unico flag letto dal codice è `VITE_ENABLE_SHARED_LISTS`; gli altri tre sono documentati come non letti. `VITE_VAPID_PUBLIC_KEY` e `VITE_KOFI_URL` entrano nella configurazione. Nell'albero `supabase/functions/` esce da `src/`, compaiono `components/theme/` e `components/common/`, e `stores/` ha solo `authStore`. Lo schema dice che togliere un alimento è una UPDATE con `deleted_at` ed esito, e che la catena delle migrazioni è `supabase/migrations/`. La tabella della documentazione elenca anche CONTRIBUTING, SECURITY e DESIGN.
  - `docs/guides/DEPLOY.md`: `VITE_APP_URL` la fissa `netlify.toml`, non la UI di Netlify. Aggiunti `VITE_VAPID_PUBLIC_KEY` e `VITE_KOFI_URL`, e un passo per Supabase: `supabase db push`, le cinque Edge Functions, i secret `VAPID_KEYS`, `VAPID_SUBJECT`, `CRON_SECRET` ed `ENTRO_ALLOWED_ORIGINS`, e il cron delle notifiche con il segreto nel Vault.
  - `docs/README.md` elenca `DEPLOY.md` e non chiama più `privacy.md` «Privacy policy».
  - `CLAUDE.md`: le migrazioni storiche in `migrations/` sono 20, non 22, e sparisce il rimando a `docs/development/DOMAIN_GLOSSARY.md`, che non è nel repo.
## [1.12.25] - 2026-09-25

### Added
- **«Esci dagli altri dispositivi» nelle Impostazioni** (#143). Da quando «Disconnetti» chiude solo il browser da cui lo usi (1.12.17), un telefono perso restava dentro per sempre: sul piano Supabase in uso le sessioni non scadono, e l'unica via era il recupero della password, che nessuno collega a «ho perso il telefono». Ora nella card del profilo, sotto «Dispositivi», un pulsante chiude l'accesso su tutti gli altri telefoni e browser, e su quello che stai usando resti dentro. Gli altri dispositivi escono entro un'ora al massimo: il server revoca subito il loro rinnovo della sessione, ma l'accesso già in corso vale fino alla scadenza. Nessuna conferma prima, perché non si perde nessun dato; dopo, un messaggio dice com'è andata. Una nuova domanda nelle due guide, «Ho perso il telefono: come chiudo entro lì sopra?».

  Provato con due sessioni vere dello stesso utente in due contesti del browser: dopo il pulsante premuto dal primo, il secondo non riesce più a rinnovare la sessione e il primo sì. Il pulsante è alto 44 px, misurato.

## [1.12.24] - 2026-09-25

### Added
- **Un test tiene insieme le due guide** (#148): `src/pages/__tests__/userGuideParity.test.tsx` confronta i titoli h2/h3 della guida in app, resa in jsdom, con i `##`/`###` di `USER_GUIDE.md`, nello stesso ordine, e le domande della sezione «Domande frequenti». Le sezioni che esistono di proposito in una guida sola (indice, primi passi, supporto) stanno in un elenco dichiarato nel test, ciascuna con il suo perché. Confronta la struttura e non il testo: due sezioni con lo stesso titolo e contenuti diversi passano, e il test lo dice nel suo commento. Se `USER_GUIDE.md` manca, fallisce.

  Provato rosso tre volte: togliendo `### Ordinare la lista` dalla sola markdown (due controlli rossi, con il titolo elencato come presente solo nell'app), togliendo una domanda frequente dalla sola guida in app (tre rossi), e spostando `USER_GUIDE.md` (sei rossi). Prima del riallineamento era rosso su quattro controlli su sei.

### Fixed
- **La guida in app, la guida rapida e `docs/guides/USER_GUIDE.md` descrivono l'app di oggi** (#148). Erano ferme al 2 luglio, e da allora sono uscite le versioni dalla 1.10.4 alla 1.12.22. Dicevano il falso in quattro punti: l'eliminazione senza la domanda «Com'è finita?», un badge verde d'esempio con «5 giorni» che nell'app è ambra, il filtro «stato» che si chiama «Scadenza» dalla 1.10.5, e la voce «Crea invito» che sta sotto «Inviti». Ora raccontano anche il menu ⋮ delle card su telefono, che con uno screen reader è l'unica strada; la posizione che si compila dalla categoria; «Scartare le modifiche?»; cosa compila la scansione, senza nominare EAN-13; l'ordinamento; accettare un invito dall'app e abbandonare una lista condivisa; cosa succede alla propria lista quando si accetta un invito (eliminata con gli alimenti se se ne era l'unico membro, lasciata agli altri se era condivisa); la registrazione con codice che porta nella lista di chi ha invitato (#165); offline, le foto in coda, più alimenti tolti di seguito (#153) e «Disconnetti», che chiude solo questo browser; una domanda frequente sulla foto che non si carica. Il feedback aptico diventa una sezione anche nella guida in app. La parte sulle notifiche non cambia: ore silenziose, limite giornaliero e orario li sistema la #154.
## [1.12.23] - 2026-09-25

### Changed
- **I messaggi di errore degli inviti li sceglie l'app, non il database** (#101, prima metà). Le funzioni del database che accettano un invito restituiscono una frase in caso d'errore, e l'app la mostrava così com'era: metà in italiano, una in inglese («User not authenticated»), e con il rischio che un giorno ci finisse un testo di Postgres. Ora l'app riconosce un codice e sceglie la frase; tutto ciò che non riconosce diventa «Non è stato possibile accettare l'invito. Riprova.». Le frasi che l'utente legge non cambiano. Nella seconda metà della #101 il database smetterà di restituire frasi e passerà ai codici: questa versione li capisce già, quindi l'ordine è sicuro.

## [1.12.22] - 2026-09-25

### Fixed
- **Offline si possono togliere e modificare più alimenti** (#153). Dal secondo in poi il dialogo «Com'è finita?» si apriva con i tre esiti disabilitati, senza dire perché, finché la rete non tornava; lo stesso valeva per il salvataggio di una modifica. Il blocco era globale: bastava un'operazione in coda su qualunque alimento. Ora vale solo per l'alimento che ha già un'operazione in attesa, e in quel caso il dialogo lo dice. Gli altri si tolgono e si modificano anche senza rete.

  Provato nel browser con la rete tolta davvero: tre alimenti tolti offline, e tornata la rete arrivano tutti al database senza ricaricare la pagina. Contro il codice precedente il test si fermava al secondo, con gli esiti disabilitati. Possibile ora che la #141 fa annullare a ogni operazione fallita solo ciò che ha toccato.

## [1.12.21] - 2026-09-25

### Fixed
- **Una modifica fallita annulla solo quello che aveva cambiato lei** (#141). Modifica, cambio di stato e rimozione di un alimento, se fallivano, rimettevano una fotografia di tutte le liste presa prima del proprio aggiornamento. Con più operazioni in corso insieme quella fotografia cancellava anche le altre: un alimento tolto con successo ricompariva, o, se falliva anche la rilettura, un alimento la cui rimozione non era andata a buon fine restava sparito. Oggi l'app impedisce quasi sempre due operazioni insieme, ma è il prerequisito per poter togliere più alimenti offline (#153). Ora ogni operazione fallita rimette solo i campi dell'alimento che ha toccato, e solo se nessun'altra li ha cambiati dopo. Un alimento tolto torna al suo posto, accanto a quello che lo seguiva.
- **Le scritture sugli alimenti arrivano al server nell'ordine in cui sono state fatte** (#141). A schermo cambiano subito; al server vanno una alla volta. Serve per esempio quando si modifica, offline, un alimento creato offline.

  Provato con cinque test sugli hook, con le liste senza rilettura possibile (il caso peggiore). Contro il codice precedente erano rossi tutti e cinque.

## [1.12.20] - 2026-09-25

### Fixed
- **Chi si registra con un codice invito entra nella lista di chi l'ha invitato** (#165). Dal 22 settembre ogni utente nuovo riceve una lista sua dal database, appena creato (#94). Il codice invito però arrivava dopo: la pagina di registrazione lo registrava a registrazione finita, e al primo accesso l'app trovava già quella lista e non accettava più l'invito. L'invitato restava in una lista vuota tutta sua. Valeva per ogni utente nuovo invitato, anche per chi arrivava dal link, che porta alla stessa registrazione. In produzione non ha colpito nessuno: dal 22 settembre nessun invitato nuovo si è registrato.

  Ora il codice viaggia con la registrazione, nei metadati dell'utente. Il database lo legge mentre crea l'account e, se l'invito è valido, mette l'utente direttamente nella lista che l'ha invitato, senza dargliene una sua. Con un codice scaduto, già usato o inesistente, l'utente nasce con la sua lista come prima.

  C'era anche una finestra che avrebbe perso il codice comunque: la pagina valida il codice dell'URL in modo asincrono, e «Registrati» era attivo mentre la validazione era in corso. Ora aspetta che finisca.

  Provato con un test end-to-end che si registra da `/signup?code=…` (rosso prima della correzione: l'utente finiva in una lista propria e l'invito restava in sospeso) e con un test pgTAP su tutti i rami del trigger. Il test end-to-end rallenta apposta la validazione del codice: senza l'attesa di «Registrati» falliva 3 volte su 3, con l'attesa passa 5 su 5.

## [1.12.19] - 2026-09-25

### Fixed
- **Accettare un invito per email non mette più nessuno in due liste** (#74). `accept_pending_invite_by_email` controllava solo di non essere già membro della lista dell'invito, non di un'altra. L'app la chiama solo per chi non ha liste, quindi dal flusso normale non succedeva, ma chiamata da sola la RPC aggiungeva l'utente a una seconda lista, e da lì il caricamento della lista andava in errore. Ora chi ha già una lista riceve lo stesso esito di quando non c'è nessun invito, e l'invito resta aperto: lo si accetta con il codice, che chiede conferma prima di lasciare la lista in cui si è.
- **Un errore imprevisto accettando un invito dà il solito messaggio, non quello del database** (#74). `join_list_via_invite` e `accept_pending_invite_by_email` non avevano un ramo per gli errori imprevisti (per esempio un doppio invio): l'errore usciva grezzo invece che nell'esito che il client sa leggere. Ora rispondono «Non è stato possibile accettare l'invito. Riprova.», e nel log del server resta solo il codice dell'errore, perché il client mostra quel testo all'utente.

### Security
- **Tolto un permesso di modifica inutilizzato su `list_members`, e fissato il `search_path` di tre funzioni** (#74). Gli utenti avevano ancora `UPDATE` sulla tabella dei membri, che non ha nessuna policy di aggiornamento: non si poteva usare, ma non doveva esserci. `get_user_list_ids`, `get_shared_list_member_ids` e `create_personal_list` girano con i permessi del proprietario e risolvevano i nomi con il `search_path` di chi le chiamava.

  Provato con due test pgTAP (`supabase/tests/join_rpcs.test.sql`): sul codice precedente l'utente finiva in due liste e l'invito risultava accettato, e l'errore simulato interrompeva la chiamata; dopo, 9 controlli su 9.

## [1.12.18] - 2026-09-25

### Security
- **Le funzioni del database non sono più eseguibili da chi non ha fatto l'accesso** (#160). Postgres concede `EXECUTE` a `PUBLIC` su ogni funzione appena creata, e il ruolo anonimo di Supabase ne fa parte: i `revoke … from anon` scritti nelle migrazioni non toglievano niente. Il caso con effetti era `get_expiring_foods_for_notifications`, la funzione che prepara le notifiche. Gira con i permessi del proprietario e non controlla chi la chiama: con la sola chiave pubblica della PWA restituiva `user_id`, nome, scadenza e fuso orario degli alimenti in scadenza di **tutti** gli utenti. Verificato in produzione in sola lettura il 25 set: `anon` poteva eseguirla. Ora ogni funzione di `public` è chiusa a `PUBLIC` e ad `anon`, tranne `register_pending_invite`, che il client chiama durante la registrazione, prima che esista una sessione; quella delle notifiche resta alla sola service role, cioè all'Edge Function.

  La migrazione di maggio (`20260517`) doveva già impedirlo per le funzioni nuove, con la riga suggerita dalla guida di Supabase *Hardening the Data API*: `alter default privileges … in schema public revoke execute on functions from public`. Secondo la documentazione di Postgres quella forma non ha effetto, perché una revoca per schema non toglie un default globale, e sul database non l'ha avuto. Ora la revoca è scritta senza schema. `get_expiring_foods_for_notifications` ha anche il `search_path` fissato.

  Il guardiano è un test pgTAP (`supabase/tests/function_grants.test.sql`, eseguito in CI con `supabase test db`). Su `main` era rosso su 4 controlli su 5; dopo la migrazione è verde. Provato sul Supabase locale: `anon` riceve 401 dalla funzione delle notifiche, la service role 200 con gli stessi dati di prima, e `register_pending_invite` resta raggiungibile da `anon`. Chiudere a `PUBLIC` anche le funzioni di trigger non ne ferma nessuna: `EXECUTE` serve per creare un trigger, non perché scatti (misurato con un ruolo senza il permesso).

## [1.12.17] - 2026-09-23

### Fixed
- **«Esci» chiude solo la sessione di questo browser** (entro-mobile#119). `signOut()` chiamava Supabase senza argomenti, e il default di supabase-js è lo scope globale: uscendo dalla PWA si chiudevano anche l'app sul telefono e gli altri browser dello stesso utente, e viceversa. Ora la chiamata passa `{ scope: 'local' }`. La regola, con il rischio accettato e il modo di chiudere un dispositivo perso, è nel bundle di famiglia (`conventions/sign-out-scope.md`).
- **Un logout rifiutato dal server non mostra più un errore quando l'utente è comunque uscito.** Se Supabase rifiuta ma i token spariscono dal browser, l'errore va nei log e basta, come sull'app nativa. Il messaggio «Sei uscito da questo dispositivo, ma altrove potresti essere ancora dentro» non segnalava più niente, perché con lo scope locale è vero a ogni logout. Resta l'avviso per il caso in cui nemmeno la pulizia locale riesce.

## [1.12.16] - 2026-09-22

### Fixed
- **L'esportazione dei dati porta anche gli alimenti tolti, con il loro esito** (#147). Dalla v1.11.0 togliere un alimento conserva la riga con `status`, `consumed_at` e `deleted_at`, ma l'esportazione prendeva gli alimenti da `getFoods()`, che risponde a «cosa c'è in lista» e scarta le righe tolte. Le Impostazioni promettono «una copia di tutti i tuoi dati»: ora ci sono anche quelle, ciascuna con il suo esito e la sua data.
- **L'avviso prima di accettare un invito dice ciò che succede davvero** (#147). Accettando un invito si lascia la lista in cui si è: la lista si cancella con i suoi alimenti solo se si era l'unico membro, e se è condivisa resta agli altri. L'avviso invece diceva sempre «Tutti questi dati saranno eliminati definitivamente», e il numero contava anche gli alimenti già tolti. Ora `join_list_via_invite` dice in quale caso si è (`only_member`) e conta solo gli alimenti in lista. Da unico membro l'avviso resta, con il numero giusto; da una lista condivisa dice «Lascerai la lista condivisa» e che gli alimenti restano agli altri membri, senza annunciare una perdita che non c'è.

  Provato sul Supabase locale con `tests/e2e/invite-join-warning.spec.ts`: da unico membro, con due alimenti in lista e uno tolto, la conferma riporta 2; da una lista condivisa riporta `only_member: false`, e dopo l'uscita l'altro membro vede ancora i suoi alimenti. `data-export-image-urls.spec.ts` scarica l'esportazione e trova l'alimento tolto con il suo esito. Contro il codice precedente erano rossi tutti e tre. Il client è sicuro anche con il server di prima: senza `only_member` l'avviso resta quello di perdita, come prima.

## [1.12.15] - 2026-09-22

### Fixed
- **La scansione propone la categoria anche per carne, verdura, pane e pasta e snack** (#146). La mappatura da Open Food Facts cercava la categoria confrontando nomi italiani scritti nel codice con quelli del database, e quattro su dieci non esistevano: «Carni», «Verdure», «Cereali e derivati» e «Dolci» invece di «Carne», «Verdura», «Pane e Pasta» e «Snack». Per quei prodotti la categoria restava vuota. Ora la mappatura si aggancia a `categories.name`, l'identificativo stabile (`meat`, `vegetables`, `bakery`, `snacks`…), che non cambia se cambia il nome a schermo.

### Changed
- **Dopo una scansione la posizione la decide la categoria** (#146). La mappatura portava una sua posizione per ogni voce, e sulle bevande non era d'accordo con la categoria: una bevanda scansionata finiva in frigo, una inserita a mano in dispensa. E scavalcava la posizione che l'utente aveva già scelto. Ora la scansione applica la stessa regola del selettore di categoria (#122): la posizione di default della categoria, a meno che l'utente non l'abbia toccata.

### Removed
- `suggestExpiryDate` e le durate `shelfLifeDays` della mappatura. Non le chiamava nessuno, e il bundle (`core/categories.md`) dice che lo shelf-life non precompila mai la data di scadenza, in nessun client.

  Provato con i test della mappatura, uno per voce contro le categorie come le consegna il database (quattro rossi prima), e con la vera funzione chiamata nel browser sulle categorie del Supabase locale: undici voci su undici, `other` compresa, agganciano la categoria giusta. Due test del modulo coprono la posizione dopo la scansione.

## [1.12.14] - 2026-09-22

### Fixed
- **Una data di scadenza passata si salva, e un alimento scaduto si modifica** (#144). La v1.12.0 (#122) aveva reso valida una data passata nello schema, ma il campo della data aveva ancora il vincolo nativo `min` fissato a oggi. Il browser rifiutava l'invio prima che partisse la validazione dell'app, mostrava «Il valore deve essere … o successivo» e lasciava il modulo aperto. Così non si salvava un alimento con la data di ieri, e non si modificava in nessun campo un alimento già scaduto: proprio il caso da cui era nata la #118. Il test di unità era verde perché jsdom non applica la validazione nativa. Tolto il `min`; gli altri vincoli nativi del modulo restano, e la data vuota resta rifiutata dallo schema con «Data di scadenza richiesta».

  Provato sul browser con `tests/e2e/past-expiry-date.spec.ts`: un alimento nuovo con la data di ieri e la modifica del nome di uno scaduto da tre giorni arrivano al database. Contro il codice precedente erano rossi tutti e due, con il modulo ancora aperto. Un test di unità tiene l'attributo fuori dal campo.

## [1.12.13] - 2026-09-22

### Fixed
- **Cancellando l'account, le foto degli alimenti che spariscono spariscono anche dallo Storage** (#145). Il dialogo ricavava il percorso di ogni foto con un'espressione che cercava `food-images/`, ma dal passaggio al bucket privato `image_url` contiene il percorso nudo, `{user_id}/{file}`: non trovava niente, non toglieva niente, e l'account veniva cancellato lasciando le foto nel bucket. Poi nessun client le poteva più togliere. Ora il percorso si ricava con la funzione che `storage.ts` usava già, che conosce sia il percorso nudo sia l'URL firmato delle righe di prima; le foto in attesa di caricamento e gli URL che non sono del bucket si saltano.

  Seguono la regola della #152: si tolgono le foto degli alimenti che la cancellazione elimina davvero, cioè tutte quelle della lista quando l'utente ne è l'unico membro, compresi gli alimenti tolti con il loro esito. Da una lista condivisa gli alimenti restano agli altri, e con loro le foto. Se lo Storage rifiuta, o non si riesce a sapere quali foto togliere, la cancellazione si ferma con un errore nel dialogo e l'account resta. Il pulsante di conferma aspetta la risposta dell'anteprima: senza, il dialogo non sa se togliere le foto, e una conferma rapida le saltava. Lo ha trovato lo spec, instabile una volta su cinque prima di questa correzione e stabile in trenta ripetizioni dopo. E al momento della conferma l'anteprima si rilegge: quella dell'apertura poteva essere vecchia, se nel frattempo qualcuno era entrato nella lista, e avrebbe fatto togliere le foto di alimenti che restano al nuovo membro.

  Provato sul browser dal dialogo vero con `tests/e2e/account-deletion-removes-photos.spec.ts`: da unico membro il bucket si svuota di tutte e tre le forme di foto; con lo Storage che rifiuta, l'account e la foto restano e il dialogo mostra l'errore; da una lista condivisa l'altro membro firma ancora la foto. Contro il codice precedente i primi due erano rossi. La logica sta in `src/lib/accountDeletion.ts`, perché servirà anche alla cancellazione dell'account di entro-mobile.

## [1.12.12] - 2026-09-22

### Fixed
- **Chi cancella l'account non porta più via la lista condivisa agli altri membri** (#152). Se a cancellarsi era chi aveva creato la lista, sparivano la lista intera e, a cascata, tutti i suoi alimenti e le iscrizioni degli altri, che restavano senza nessuna lista; se era un altro membro, sparivano gli alimenti che aveva creato lui. Erano le chiavi esterne `lists.created_by` e `foods.user_id`, entrambe `ON DELETE CASCADE`, più un `delete` esplicito in `delete_user()`. In una lista condivisa non c'è un «mio» e un «tuo»: ora chi se ne va lascia la lista, e lista e alimenti restano agli altri, con `created_by` e `user_id` a null, senza inventare un autore. Da unico membro la cancellazione porta via lista e alimenti, compresi quelli tolti, come prima, e così le liste che l'utente aveva creato e che erano rimaste vuote.

  La regola sta in un trigger su `auth.users` e non solo in `delete_user()`: un utente cancellato dalla dashboard o con l'API admin non lascia dietro né la sua lista né i suoi alimenti. Le foto restano dove sono. Quelle rimaste nella cartella di chi se ne va le «eredita» la lista condivisa, in una tabella che nessun client legge o scrive, e le policy dello Storage le aprono ai suoi membri. Aprirle a «qualunque alimento delle mie liste punti a questo oggetto» sarebbe stato più semplice, ma `image_url` lo scrive l'utente: chi conosceva un percorso, per esempio un ex membro, avrebbe potuto prendersi la foto puntandola da un alimento suo. Il dialogo toglie le foto solo da unico membro, e se l'anteprima non arriva non le tocca.

  Il dialogo di cancellazione dice cosa succederà nei due casi, e lo chiede al server con la nuova RPC `account_deletion_preview()`. Prima annunciava sempre «tutti gli alimenti» contando quelli di tutta la lista. Da unico membro mostra gli alimenti in lista che andranno persi, da una lista condivisa dice che restano agli altri. Se l'anteprima non arriva, non promette niente e la cancellazione resta possibile.

  Provato sul Supabase locale con `tests/e2e/account-deletion-shared-list.spec.ts`, nove casi con due e tre account e le scritture fatte dai loro client con la RLS attiva: contro lo schema precedente sei erano rossi. Dopo la cancellazione, chi è fuori dalla lista, o chi punta alla foto da un alimento suo, continua a non vederne né gli alimenti né le foto. La migrazione, applicata a un database con dati, non cambia il numero di righe di alimenti, liste, iscrizioni, oggetti e utenti; applicata da zero con le altre, dà lo stesso schema.

## [1.12.11] - 2026-09-18

### Changed
- **Le foto della lista si firmano in una richiesta sola, e non si richiedono a ogni cambio di vista** (#119). Ogni card chiedeva la propria signed URL a ogni montaggio, senza cache: con N card partivano N richieste, e passare da Lista a Calendario e ritorno le rifaceva tutte. Ora ogni percorso ha la sua voce in React Query, i percorsi chiesti nello stesso giro partono in una sola `createSignedUrls`, e la lista mette in coda tutte le sue foto insieme. Una URL resta buona per 55 minuti, cinque meno della sua scadenza. È lo stesso disegno dell'app nativa. La card e l'anteprima nel form condividono la stessa voce.

  `getSignedImageUrls` si chiamava «in batch» ma firmava un percorso alla volta: ora è una chiamata sola, e la usa anche l'esportazione dati, che dà lo stesso risultato di prima. Una riga che punta a una foto cancellata è uno stato previsto: vale «nessuna foto», non ferma le altre e non finisce nei log. Storage risponde 200 con un errore per voce, e il testo è lo stesso per «non esiste» e «non hai accesso», quindi non lo si riconosce dal testo. Restano fuori dal batch, e funzionano come prima, le foto scattate offline e gli URL interi delle righe legacy.

  Misurato sul browser con `tests/e2e/signed-urls-in-one-request.spec.ts`: quattro card, **una** richiesta di firma e nessuna tornando dal calendario, dove il codice precedente ne faceva otto in sviluppo e altre otto a ogni ritorno. `data-export-image-urls.spec.ts` scarica l'esportazione e passa identico prima e dopo. Guardate a schermo a 390×844 la card, l'anteprima nel form, una riga legacy e una foto scattata offline.

## [1.12.10] - 2026-09-18

### Fixed
- **Una creazione rifiutata non lascia più in lista un alimento che non esiste** (#139). Aggiungendo un alimento la card compare subito, prima della risposta del server. Se il server rifiutava, a toglierla era solo la rilettura della lista che segue ogni scrittura: se falliva anche quella — il server irraggiungibile, cioè quando una creazione fallisce — la card restava a schermo, contata nei totali, con l'avviso d'errore già sparito. Ora l'errore toglie subito la card, per id. Non ripristina una fotografia delle liste come fanno modifica e rimozione: con più creazioni in volo, per esempio al ritorno della rete, la fotografia della prima cancellerebbe la card della seconda. Una creazione in pausa perché si è offline non è un errore, e tiene la sua card.

  Provato sul browser con `tests/e2e/create-rejected-no-ghost-card.spec.ts`, che rifiuta sia la scrittura sia la rilettura: contro il codice precedente era rosso, con la card ancora in lista. Guardato anche a schermo.

## [1.12.9] - 2026-09-18

### Fixed
- **Le note sulla card mostrano due righe intere, e l'a capo dov'è stato scritto** (#133). Sotto le due righe troncate spuntava la metà superiore di una terza: `line-clamp` ritaglia al bordo del padding, e padding e taglio stavano sullo stesso elemento, quindi la terza riga si vedeva dentro il padding di sotto. E le note di una scansione, «Marca: …» e «Categorie OFF: …», uscivano su una riga sola, perché senza `white-space` il browser riduce `\n` a uno spazio. Ora il padding sta sul riquadro e il taglio sul testo dentro, con `whitespace-pre-line`: è anche ciò che fa l'app nativa, dove `Text` rispetta l'a capo.

  Sono due difetti di resa, e jsdom non ha layout: li prova `tests/e2e/food-card-notes.spec.ts`, che sul browser conta le righe di testo dentro l'area che chi ritaglia lascia vedere. Contro il markup precedente era rosso su entrambi, 3 righe invece di 2 e le due voci alla stessa altezza. Guardato anche a schermo a 390×844, prima e dopo.

## [1.12.8] - 2026-09-18

### Fixed
- **I messaggi di Supabase Auth non arrivano più a schermo** (#100). Chi sbagliava la password leggeva `Invalid login credentials`, e con l'auth irraggiungibile l'avviso del form mostrava `{}`. Ora il messaggio lo sceglie una tabella decisa il 18 settembre per i due client, in `src/lib/authErrorMessage.ts`: «Email o password non corretti», «Conferma la tua email prima di accedere», «Esiste già un account con questa email», due messaggi sulla password, «Troppi tentativi, riprova fra qualche minuto», «Il link è scaduto, richiedine uno nuovo», «Non riesco a raggiungere il server. Controlla la connessione e riprova» quando la rete manca, e per tutto il resto «Qualcosa è andato storto, riprova». Le credenziali sbagliate restano generiche di proposito: distinguere direbbe a chiunque se un account esiste.

  Gli errori si riconoscono da `error.code`, mai dal testo, come prescrive la doc Supabase (*Auth error codes*); la rete assente, l'unico caso senza `code`, da `AuthRetryableFetchError` a `status` 0. Per questo `auth.ts` rilancia l'errore com'è: `new Error(error.message)` perdeva il `code`. L'originale resta in `Error.cause`. Vale per login, registrazione, richiesta e cambio della password, e per il reinvio dell'email di conferma, che chiamava Supabase dalla pagina. I punti che mostrano il messaggio passano da `redactSecrets`. Il logout non cambia: i suoi messaggi li sceglie già `useAuth`.

  Provato sul browser con `tests/e2e/auth-message-not-on-screen.spec.ts`, che guarda tutto il body e non solo l'avviso: password sbagliata contro la Supabase locale, auth che risponde 503, rete assente. Lanciato prima contro il codice precedente, era rosso sui primi due. entro-mobile fa lo stesso con entro-mobile#33.

## [1.12.7] - 2026-09-17

### Fixed
- **Dopo aver salvato un alimento, ricaricare la pagina non chiede più «Lasciare il sito?».** La guardia delle modifiche non salvate registra un `beforeunload` finché il form è sporco, e riabbassava lo stato solo nelle uscite dell'utente — Esc, clic fuori, la X. Il salvataggio chiude il dialogo dall'esterno, il form si smontava senza dire che non era più sporco, e il listener restava lì con nessun form aperto ([#131](https://github.com/E-Lop/entro/issues/131)). Ora con nessun dialogo aperto la guardia è spenta, qualunque sia la strada per cui si è chiuso. Verificato nel browser contro la Supabase locale: prima del salvataggio l'evento risulta intercettato, dopo no, e un ricaricamento vero passa senza dialogo.

## [1.12.6] - 2026-09-16

### Fixed
- **Una foto scattata offline mentre si modifica un alimento arriva davvero nel bucket.** La coda offline caricava la foto in attesa solo se il payload portava `user_id`: in creazione c'è, in modifica no, perché il form non ce l'ha. La foto finiva in tabella come `pending://…`, una stringa che solo l'IndexedDB di quel browser sa leggere ([#113](https://github.com/E-Lop/entro/issues/113)). Ora si decide dal valore: se `image_url` comincia con `pending://` si carica, e la cartella la dà la sessione. Se il caricamento fallisce, la foto che l'alimento aveva resta dov'è invece di sparire.

### Security
- **I dump del database non si possono più committare per sbaglio da un clone nuovo.** I `backup_*.sql` nella radice contengono righe di `auth.users`, cioè email e hash delle password, e li teneva fuori solo `.git/info/exclude` — che la documentazione di git descrive come il posto per le regole «specific to one user's workflow», e che infatti non viaggia col clone ([#123](https://github.com/E-Lop/entro/issues/123)). La regola è ora in `.gitignore`. Nessun dump è mai stato in cronologia: `git log --all -- 'backup_*.sql'` è vuoto.

## [1.12.5] - 2026-09-16

### Fixed
- **Un upload fallito non salva più l'alimento senza foto.** Prima `resolveImageFile` inghiottiva l'errore e restituiva un ripiego — nessuna foto in creazione, quella di prima in modifica — e la scrittura partiva lo stesso: il dialogo si chiudeva e arrivava il toast verde, senza la foto appena scelta. Era il caso peggiore, perché l'utente credeva di avere una foto che non esisteva ([#114](https://github.com/E-Lop/entro/issues/114)). Ora compare «La foto non è stata caricata. Riprova.», il dialogo resta aperto e la foto resta nel form. Vale anche offline, quando la foto non si riesce a mettere in coda in IndexedDB.

  E se la foto sale ma la riga non si scrive, l'oggetto appena caricato si cancella invece di restare nel bucket senza nessuno che lo citi.

- **La foto vecchia si cancella dopo l'UPDATE, non prima.** `updateFood` e `softDeleteFood` cancellavano l'oggetto e poi scrivevano la riga: se la scrittura falliva, l'alimento restava in lista con un `image_url` che non risolveva più ([#116](https://github.com/E-Lop/entro/issues/116)). Il criterio viene dal bundle di famiglia (`core/food-images.md`): si scrive nella direzione che, fallendo a metà, lascia spazzatura — un oggetto orfano si recupera, una riga che punta al nulla l'utente la vede.

- **Togliere la foto da un alimento la toglie davvero.** Trovato provando la correzione sopra, ed era peggio dell'ordine sbagliato: il dialogo trasformava il `null` della foto tolta in `undefined`, `JSON.stringify` buttava la chiave, e l'UPDATE lasciava la riga col vecchio percorso — mentre `updateFood`, vedendo la chiave nel payload, cancellava l'oggetto. Riprodotto su `main` contro la Supabase locale: riga ancora col percorso, bucket vuoto.

- **Un membro di una lista condivisa può sostituire la foto caricata da un altro.** `deleteFoodImage` rifiutava ogni percorso che non cominciasse con lo userId di chi chiamava, mentre le policy di `storage.objects` ammettono anche la cartella di chi condivide la lista: la vecchia foto restava orfana per sempre ([#116](https://github.com/E-Lop/entro/issues/116)). La guardia è tolta, e a decidere è la policy — provato che un utente fuori dalla lista continua a non poter cancellare niente.

## [1.12.4] - 2026-09-11

### Security
- **Le dodici segnalazioni Dependabot aperte si chiudono rinfrescando il lockfile.** Nove advisory distinte — `js-yaml`, `fast-uri` (quattro), `sharp`, `browserslist`, `vitest` con `@vitest/mocker`, `baseline-browser-mapping`, `@humanfs/node`, `postcss-selector-parser` — tutte in dipendenze di **sviluppo**: nessuna arriva nel bundle servito agli utenti. `npm audit` passa da nove a zero.

  **Il `package.json` non è cambiato di una riga, ed è il punto.** Gli override che questo repo tiene da agosto erano già scritti col caret giusto — `js-yaml` a `^4.3.1` con la correzione in 4.3.2, `fast-uri` a `^3.1.5` con la correzione in 3.1.6 — quindi il manifest permetteva già le versioni corrette. Era il **lockfile** a essere fermo. Un override col caret invecchia in silenzio: continua a sembrare aggiornato mentre l'albero installato non lo è, e nessun controllo lo dice tranne Dependabot.

  Le 48 versioni cambiate risalgono tutte a una di quelle nove: i binari per piattaforma di `sharp`, i pacchetti interni di `vitest`, e i dati di `browserslist` (`caniuse-lite`, `electron-to-chromium`, `node-releases`).

  Verificato dove la salita poteva mordere: la suite gira su **vitest 4.1.11** invece di 4.1.8 — 498 test verdi su 66 file — e `npm run build` produce il service worker con le sue 65 voci di precache.

## [1.12.3] - 2026-09-11

### Changed
- **Lo schema di validazione degli alimenti è confrontato anche da qui, non più da un lato solo.** `src/lib/validations/food.schemas.ts` e `src/shared/validations/food.schemas.ts` su entro-mobile non sono un pacchetto condiviso: sono **due copie in due repo**. Il guardiano che le confronta esisteva da settembre, ma viveva solo sul client nativo: una modifica fatta **qui** lasciava questa CI verde, e il rosso arrivava sull'altro repo al suo prossimo push — che può essere giorni dopo, addosso a chi non ha fatto la modifica ([#120](https://github.com/E-Lop/entro/issues/120)).

  Ora `src/lib/__tests__/foodSchemaParity.test.ts` fa girare i due schemi sulla stessa batteria di 32 payload e confronta esito e insieme dei campi in errore — non i messaggi, che sono testo che l'utente legge e che la piattaforma può volere diversi. I limiti si provano **a cavallo** (100 e 101, 500 e 501, 0.01 e 0.004): un `max` sbagliato di uno passa qualunque prova fatta lontano dal bordo. L'unica divergenza legittima — `image_url` accetta anche un `File` qui, solo un path là, perché il picker nativo consegna sempre un percorso — è asserita in **entrambi** i versi, così allinearla senza cancellarne la dichiarazione fa diventare rosso il test.

  **I due schemi girano sulla stessa copia di zod**, imposta da un alias in `vitest.config.ts`. Senza, il confronto misurerebbe anche lo scarto fra le versioni installate nei due repo (4.3.5 e 4.4.3) invece delle due dichiarazioni — e fallirebbe nel modo più difficile da riconoscere che esista: `expected [Function ZodObject] to be [Function ZodObject] — Compared values have no visual difference`.

  Provato mordendo, perché un guardiano che non si è mai visto rosso non è ancora un guardiano: rimettere il divieto sulla data passata da un lato solo accende quattro casi, allentare `min(0.01)` a `min(0)` ne accende due, allineare `image_url` accende la divergenza dichiarata, e **togliere la sorgente fa esplodere il test invece di farlo passare** — un controllo che diventa verde quando non trova ciò che deve guardare passa proprio nel caso in cui non sta guardando niente.

## [1.12.2] - 2026-09-10

### Changed
- **Il verde di entro passa da `#16a34a` a `#006e2d`**, e il testo sopra i pulsanti primari da un bianco rosato a bianco puro. Il contrasto del pulsante primario — «Accedi», «Salva» — sale da **3,00:1 a 6,43:1**, cioè da sotto la soglia AA a comodamente sopra.

  **Il verde di prima non era sbagliato: era il tono del tema scuro.** Generando lo schema tonale da quel colore, `#16a34a` risulta essere il **tono 60** della propria rampa — il tono che Material assegna al primario in tema scuro — mentre in tema chiaro il primario è il tono 40, cioè `#006e2d`. Usare il 60 dove va il 40 è precisamente ciò che rendeva il bianco sopra illeggibile, e nessuna scelta di colore del testo lo salvava: il verde scuro `#052e16` arrivava a 4,52:1, cioè passava per due centesimi, e il nero funzionava ma è nero su verde.

  **Il testo sopra il verde non era nemmeno bianco.** Era `hsl(355.7 100% 97.3%)`, cioè `#fff1f2`, un bianco tinto di rosa: il `--primary-foreground` di serie di shadcn, arrivato col template e mai scelto. Faceva scendere il contrasto a 3,00:1 invece dei 3,30:1 del bianco puro, ed era sopravvissuto a ogni revisione perché nessun occhio vede che `355.7 100% 97.3%` non è bianco. Lo ha trovato il confronto fra i due client, che converte prima di confrontare.

  La decisione è del bundle di famiglia, che è la fonte unica del colore ([entro-family#31](https://github.com/E-Lop/entro-family/issues/31)), e vale per **entrambi** i client: il client nativo segue con la stessa tavolozza. L'icona dell'app si sposta da sola — il disco è `currentColor` legato a `--primary` — ma il bordo della foglia resta da ridisegnare, perché sul disco più scuro sparisce: è una decisione di identità e sta aperta nel bundle.

  **I toni della scadenza non sono identità e non si toccano**: `--success-foreground` porta lo stesso valore che aveva il testo sopra il primario in tema scuro, ma vive in un ruolo semantico diverso ed è rimasto dov'era.

## [1.12.1] - 2026-09-08

### Fixed
- **Un modulo con modifiche non salvate non si chiude più in silenzio.** Esc, il click fuori dal dialogo e la X buttavano via quello che l'utente aveva scritto — una foto appena scattata compresa — senza chiedere niente: `grep isDirty` dava zero risultati ([#119](https://github.com/E-Lop/entro/issues/119), punto 3). Ora compare «Scartare le modifiche?», con «Annulla» che riporta al modulo intatto e «Scarta» che chiude.

  **Le tre uscite sono una sola**: Radix instrada Esc, click fuori e la X sullo stesso `onOpenChange(false)`, quindi la guardia avvolge quel callback e chi la usa non deve sapere da quale delle tre l'utente sia uscito. La quarta — ricaricare la pagina o chiudere la scheda — non passa da Radix e si intercetta con `beforeunload`, registrato **solo mentre il modulo è sporco**: un listener sempre attivo disabiliterebbe il bfcache, cioè rallenterebbe ogni navigazione indietro per proteggere un caso che quasi mai è vero. Il testo di quell'avviso lo sceglie il browser e dal 2019 non è modificabile.

  È la gemella della guardia che il client nativo ha messo nella stessa finestra ([entro-mobile#99](https://github.com/E-Lop/entro-mobile/pull/124)): la **decisione** è condivisa — un modulo sporco non si chiude senza chiedere — e le etichette sono le stesse, «Annulla» e «Scarta»; il **meccanismo** no, perché là le uscite sono il gesto indietro e la maniglia del foglio, e qui sono quelle del DOM.

## [1.12.0] - 2026-09-07

### Changed
- **Una data di scadenza nel passato è ora valida.** Il `refine` che la rifiutava esce dallo schema condiviso. Non è un allentamento: `core/food-lifecycle.md` del bundle tratta «scaduto» come uno stato **derivato dalla data**, non dichiarato, quindi la validazione non aveva titolo per rifiutarla — e il divieto rendeva impossibile anche solo correggere il nome di un alimento già scaduto, perché la modifica rivalidava tutto il form e falliva su un campo che l'utente non aveva toccato.

  Deciso il 4 set 2026 sulla spec della Fase 3 nativa e applicato ai **due client nella stessa finestra** ([entro-mobile#99](https://github.com/E-Lop/entro-mobile/issues/99)), perché i due `food.schemas.ts` sono due copie in due percorsi diversi: il guardiano di parità di entro-mobile confronta ogni vincolo dello schema e sarebbe diventato rosso con un lato solo corretto. Lo è diventato, in prova, ed è la ragione per cui esiste.

- **La categoria pre-compila il luogo di conservazione**, e solo finché l'utente non lo ha toccato. Prima era fisso a «Frigo» per ogni alimento. La regola vive in `src/lib/foodDefaults.ts`, condivisa con il client nativo. Chi sceglie a mano proprio il luogo che la categoria avrebbe proposto ha comunque deciso: un cambio di categoria successivo non lo scavalca.

  La **shelf-life media resta fuori**: non pre-compila la data di scadenza, e non lo farà. Il bundle diceva il contrario ed è stato corretto il 4 set.

### Fixed
- **Il codice a barre scansionato non si perdeva più.** Lo scanner compilava i campi da Open Food Facts e poi il codice veniva buttato: `useFoodFormDialog` scriveva `barcode: null` fisso, quindi la colonna — che esiste e ha un indice — era vuota per **ogni riga mai creata**. Ora arriva alla riga, in creazione e in modifica.

  Il codice si registra **prima** della chiamata a Open Food Facts: un prodotto sconosciuto al catalogo ha comunque un codice, ed è lì che salvarlo serve di più. In modifica si parte dal valore che la riga già portava, o salvare un cambio di nome lo cancellerebbe.

- **`expiry_date` si invia come `yyyy-MM-dd`**, senza passare per `Date`. Era `new Date(x).toISOString()`, un datetime ISO in UTC per una colonna `date`.

  ⚠️ Misurato prima di correggere, perché la segnalazione lo dava per rotto e **non lo era**: `new Date('2026-09-04')` dà `2026-09-04T00:00:00.000Z` in Europe/Rome, Pacific/Kiritimati e America/Los_Angeles — una stringa di sola data è UTC per specifica, quindi il fuso del browser non la sposta — e Postgres tronca il letterale senza convertirlo. Lo slittamento di un giorno descritto nella issue non avveniva. La conversione va tolta lo stesso: qualunque `Date` o stringa con ora che arrivasse lì domani slitterebbe davvero, e non dava niente in cambio del rischio.

## [1.11.15] - 2026-09-02

### Fixed
- **«1 confezioni» era rimasto nello stepper, che la v1.11.14 non aveva raggiunto.** La correzione precedente passava da `formatQuantity`, e i tre punti che la usano sono a posto. Lo stepper però **impila** numero e unità in due `span` separati (`QuantityStepper.tsx`, `displayUnit`), quindi quella funzione non la tocca: a schermo restava «1» sopra «confezioni».

  Trovato guardando il **client nativo**, dove lo stesso componente ha lo stesso difetto nello stesso punto — e trovato solo perché una verifica a schermo ha aperto il foglio della quantità, che la fetta precedente non aveva aperto. Le prove nuove partono dal singolare, che è il caso che sbagliava; quelle vecchie asserivano il plurale ed erano verdi in tutti e due i mondi.

  La parola esce ora dalla tabella del bundle come ovunque (`unitLabel`). Corretto nella stessa passata sul nativo, come vuole `expiry-status-ssot`.

## [1.11.14] - 2026-09-02

### Fixed
- **«1 confezioni»: l'unità arriva dal database al plurale e nessuno la accordava col numero.** Visto in produzione sulle card — «Petto di pollo (1 confezioni)» accanto a «Prosciutto cotto (2 confezioni)», dove la seconda è corretta per caso ([entro-mobile#43](https://github.com/E-Lop/entro-mobile/issues/43)).

  Non lo prendeva nessun test perché i test asserivano **la stringa che il codice produce**, non la sua correttezza: `expect(...).toBe('2 confezioni')` è verde anche accanto a «1 confezioni». I nuovi asseriscono la regola — 1 e 2 della stessa unità danno forme **diverse** — e falliscono sulla composizione vecchia (provato rimettendola).

  **Non serviva un motore di plurali, e sapere perché è metà del lavoro.** Delle sei unità cinque sono **simboli** invariabili (`pz`, `kg`, `g`, `l`, `ml`) e una sola è un sostantivo italiano finito in un elenco di simboli. La categoria CLDR `one` per l'italiano è `i = 1 and v = 0`, e l'unica unità che varia è **intera**: `v = 0` sempre, quindi `one` coincide esattamente con `value === 1`. `Intl.NumberFormat` con `style: 'unit'` non conosce `confezioni` — coprirebbe i cinque casi che già funzionavano e lascerebbe scoperto l'unico rotto.

  La tabella delle forme è **dominio** e vive nel bundle (`core/storage-and-units.md`), non in due mappe scritte a mano: `src/lib/unitLabels.ts` la trascrive e `src/lib/__tests__/unitLabels.test.ts` fa fallire il codice se dice altro — compreso il giorno in cui a variare fossero **due** unità, che è l'assunzione su cui poggia tutto il resto. Corretto nella stessa passata sui due client, come vuole `expiry-status-ssot`.

  **Tre punti componevano la quantità a mano**, e solo uno passava da `formatQuantity`: la card (`FoodCard.tsx`), la card compatta del calendario — dove l'unità era per giunta **attaccata** al numero, «1confezioni», dentro la frase che uno screen reader legge — e lo stepper. Ora tutti e tre.

## [1.11.13] - 2026-09-01

### Changed
- **Anche «Frigo», «Freezer» e «Dispensa» passano dal bundle, con il loro guardiano.** Erano scritte a mano in `FoodCard.tsx` qui e sul client nativo — la stessa forma della v1.11.12.

  Con una differenza che cambia cosa si stava correggendo: **quelle parole erano già nel bundle**, in fondo alla riga di `StorageLocation`, e i due client le copiavano di lì **correttamente**. Il difetto non era la divergenza, era la sua invisibilità: la fonte era **prosa**, e nessun test può leggere la prosa. La corrispondenza era giusta e niente avrebbe fatto rumore se avesse smesso di esserlo.

  Il lavoro è stato renderle **leggibili da una macchina** — una tabella in `core/storage-and-units.md`, nella forma adottata da `expiry-status.md` — e metterci il guardiano: `src/lib/__tests__/storageLabels.test.ts`.

  **Il tipo si stringe** a `Record<StorageLocation, string>` e il modulo esce dal componente. Il test confronta la tabella con l'**enum Zod**, già allineato al `CHECK` del database: la catena diventa DDL → enum → bundle → codice, con un test per anello, e un luogo nuovo non può arrivare a schermo senza parola.

  Nasce `src/lib/__tests__/bundleDiFamiglia.ts`: la lettura del bundle era scritta dentro il test delle etichette di scadenza, e il secondo guardiano avrebbe dovuto ricopiarla — la duplicazione che queste fette esistono per togliere, riprodotta nei test che la sorvegliano.

## [1.11.12] - 2026-09-01

### Changed
- **Le etichette dello stato di scadenza diventano una fonte sola, e c'è un guardiano che lo prova.** «Scaduto», «Scade oggi» e il conteggio dei giorni erano scritti a mano dentro `FoodCard.tsx`, accoppiati alle classi Tailwind, e di nuovo sul client nativo. Coincidevano per copia manuale, e **niente avrebbe fatto rumore se avessero smesso**: la classificazione era già fonte unica (`expiry.ts`), la sua traduzione in parole no ([entro-mobile#44](https://github.com/E-Lop/entro-mobile/issues/44)).

  A schermo non cambia niente: le parole sono le stesse. Cambia dove vivono e cosa succede se divergono.

  Il testo è **dominio** e sta nel bundle di famiglia, `core/expiry-status.md`, sezione «Le parole che l'utente legge»; da lì lo trascrive `src/lib/expiryLabels.ts`, identico sui due client. I **colori** restano nel componente, ed è deliberato: `bg-destructive` qui e `bg-scaduto-fondo` di NativeWind non devono essere la stessa cosa. La linea passa fra la parola e il colore.

  Spostare le stringhe in un modulo per parte non le renderebbe uniche, solo ordinate: due moduli scritti a mano divergono come due componenti. A renderle una fonte sola è `src/lib/__tests__/expiryLabels.test.ts`, che **legge la tabella del bundle** e fa fallire il codice se dice altro. Provato che rompe in tutte e tre le direzioni: codice divergente → rosso, bundle divergente → rosso, bundle assente → **errore**, non verde — perché un test che si salta quando non trova la sorgente passa esattamente quando non sta guardando niente.

## [1.11.11] - 2026-09-01

### Fixed
- **Le categorie si mostravano in italiano ma erano ordinate per il nome inglese.** `getCategories` ordinava per `name`, la colonna canonica, mentre a schermo compare `name_it`: l'elenco era alfabetico davvero, ma in una lingua che l'utente non vede mai, e si apriva con «Pane e Pasta, Bevande, Condimenti, Latticini». Il difetto non ha sintomi — l'elenco è completo e persino ordinato — e non lo prendeva nessun test, perché `getCategories` non era coperta. Scoperto a schermo sul client nativo ([entro-mobile#47](https://github.com/E-Lop/entro-mobile/issues/47)), dove `getCategories` è lo **stesso** codice: il difetto era identico qui, e correggerne uno solo è la premessa che ha prodotto la convenzione `expiry-status-ssot`.

  **La collazione è stata misurata invece che temuta.** Il database è `en_US.UTF-8` con provider ICU e `name_it` è `text not null` senza `COLLATE`, ma gli undici nomi del seed sono ASCII con iniziale maiuscola uniforme: `order by name_it` e `order by name_it collate "it-IT-x-icu"` restituiscono la **stessa** sequenza. Una delle prove nuove tiene ferma quella precondizione e fallirà quando entrerà un accento, una minuscola iniziale o una categoria definita dall'utente — perché allora la correzione non sarà più nel client: la sintassi `order` di PostgREST porta colonna, direzione e posizione dei null e **non sa trasportare un `COLLATE`**. Servirebbe una collazione sulla colonna o una vista, cioè una migrazione.

  Cinque prove nuove (`src/lib/__tests__/foodsCategories.test.ts`), che sono tre cose diverse: che la query chieda la colonna mostrata; che sul vocabolario vero — letto dal seed nelle migrazioni, non da una lista riscritta accanto al test — i due nomi ordinino davvero diverso (`bakery`/`beverages` si inverte in «Pane e Pasta»/«Bevande»); e la precondizione sulla collazione. Nessuna vede l'ordine vero, perché l'ordinamento lo fa Postgres: la sequenza è stata verificata con una query diretta e attraverso PostgREST con la query esatta che manda il codice. Fissato come convenzione di famiglia in `ordinamento-sulla-colonna-mostrata`.

## [1.11.10] - 2026-08-22

### Security
- **Chiuse tutte e 21 le segnalazioni Dependabot aperte.** Una sola riguarda il codice che gira nel browser degli utenti — `react-router`, con cinque avvisi; le altre sedici vivono nell'albero di sviluppo (test, lint, build degli asset) e non finiscono nel bundle. La distinzione conta per la fretta, non per la decisione: sono state chiuse tutte insieme perché lasciarne aperta una parte avrebbe fatto perdere il segnale sulle prossime.
  - **`react-router` / `react-router-dom` da 7.16.0 a 7.18.2** (dipendenza di esercizio) — cinque avvisi: denial of service non autenticato per route matching inefficiente ([GHSA-chx6-hx7r-mcp5](https://github.com/advisories/GHSA-chx6-hx7r-mcp5), alta), bypass CSRF in modalità RSC ([GHSA-qwww-vcr4-c8h2](https://github.com/advisories/GHSA-qwww-vcr4-c8h2), alta), open redirect via backslash in `<Link>` e `useNavigate` ([GHSA-337j-9hxr-rhxg](https://github.com/advisories/GHSA-337j-9hxr-rhxg)), constructor injection in `deserializeErrors()` ([GHSA-h8fp-f39c-q6mh](https://github.com/advisories/GHSA-h8fp-f39c-q6mh)) e XSS in `RSCErrorHandler` ([GHSA-wrjc-x8rr-h8h6](https://github.com/advisories/GHSA-wrjc-x8rr-h8h6)). Entro non usa né RSC né SSR, quindi tre dei cinque erano inerti qui; il DoS sul route matching e l'open redirect no.
  - **`undici` a 7.29.0** via `overrides` (transitiva da `jsdom`, ambiente dei test) — cinque avvisi tra divulgazione di informazioni cross-utente nella cache ([GHSA-4cwx-7wf7-3272](https://github.com/advisories/GHSA-4cwx-7wf7-3272), alta), CRLF injection, cookie attribute injection e desincronizzazione delle risposte nell'interceptor di retry.
  - **`fast-uri` da 3.1.2 a 3.1.5** via `overrides` (transitiva da `vite-plugin-pwa` → `workbox-build` → `ajv`) — tre avvisi di host confusion, tutti per varianti del backslash e della canonicalizzazione IDN ([GHSA-4c8g-83qw-93j6](https://github.com/advisories/GHSA-4c8g-83qw-93j6), [GHSA-v2hh-gcrm-f6hx](https://github.com/advisories/GHSA-v2hh-gcrm-f6hx), [GHSA-7p8r-x3mc-p8w7](https://github.com/advisories/GHSA-7p8r-x3mc-p8w7), alte).
  - **`brace-expansion` a 1.1.18 / 2.1.4 / 5.0.9** — un solo avviso ([GHSA-3jxr-9vmj-r5cp](https://github.com/advisories/GHSA-3jxr-9vmj-r5cp), alta: DoS per espansione esponenziale di gruppi `{}` consecutivi) che conta per tre perché l'albero contiene tre major incompatibili tra loro; gli `overrides` per-parente già in essere sono stati alzati, non aggiunti.
  - **`js-yaml` da 4.2.0 a 4.3.1** via `overrides` (transitiva da `eslint`) — due avvisi di consumo quadratico di CPU: catene di merge key ([GHSA-52cp-r559-cp3m](https://github.com/advisories/GHSA-52cp-r559-cp3m)) e risoluzione di `!!omap` ([GHSA-5p4m-2wfm-xmqj](https://github.com/advisories/GHSA-5p4m-2wfm-xmqj)), entrambe alte. Resta sulla major 4 perché è quella che `eslint` si aspetta.
  - **`postcss` da 8.5.15 a 8.5.26** — path traversal nel caricamento automatico della source map precedente ([GHSA-r28c-9q8g-f849](https://github.com/advisories/GHSA-r28c-9q8g-f849), alta) e il suo fix incompleto ([GHSA-fxqj-rqcc-2cmp](https://github.com/advisories/GHSA-fxqj-rqcc-2cmp)). Aggiunto anche come `override` perché `tailwindcss` se lo porta dietro per conto suo.
  - **`sharp` da 0.34.5 a 0.35.3** (usata solo da `scripts/generate-icons.js`) — quattro CVE ereditate da libvips ([GHSA-f88m-g3jw-g9cj](https://github.com/advisories/GHSA-f88m-g3jw-g9cj), alta).
- `npm audit`: 0 vulnerabilità. Verificati typecheck, lint, 392 test unitari, build di produzione e i 22 e2e Playwright contro Supabase locale — quest'ultimo è l'unico banco che esercita il routing reale dopo il salto di `react-router`.

## [1.11.9] - 2026-08-20

### Fixed
- **Il messaggio del server non arriva a schermo nemmeno dagli inviti.** La v1.11.8 aveva chiuso `foods.ts`; `invites.ts` restava intatto, con **quattro** percorsi che arrivano all'utente — «genera codice invito», «verifica codice», «accetta invito» e «abbandona lista condivisa». Il difetto aveva due forme distinte, e provarne una sola avrebbe lasciato credere di aver provato l'altra. **Fuga**: `createInvite`, `validateInvite` e `acceptInvite` rilanciavano il campo `error` che una Edge Function restituisce nel corpo, quindi a schermo finiva testo del server intatto — misurato, `JWT expired at 1755000000`. **Lingua**: `leaveSharedList` faceva `throw removeError`, e poiché un `PostgrestError` **non è** un'istanza di `Error` il ramo `error instanceof Error ? … : new Error('Unknown error')` cadeva sul ripiego, mostrando `Unknown error`. Ora tutti e dieci i percorsi di `invites.ts` dicono una frase italiana, e l'originale resta in `Error.cause`.
- **Le stringhe inglesi scritte da noi sparivano dietro lo stesso sintomo.** `'Unknown error'` (dieci volte), `'Not authenticated'` (quattro), `'Failed to create invite'`, `'List not found'`, `'No data returned from create_personal_list()'`: non erano messaggi del server, ma per chi legge erano indistinguibili da una fuga. Tradotte insieme, perché correggere solo la fuga avrebbe lasciato lo stesso effetto a schermo.

### Changed
- **`userFacingError` esce da `foods.ts` e diventa `src/lib/userFacingError.ts`**, condiviso con `invites.ts`. Nel farlo cambia nome: nella v1.11.8 si chiamava `erroreUtente` ed era l'**unico identificatore italiano** di tutto `src/lib` — la convenzione di fatto del progetto è codice in inglese e prosa in italiano.

## [1.11.8] - 2026-08-20

### Fixed
- **Il messaggio di Postgres non arriva a schermo, stavolta da tutte le strade.** La v1.11.7 lo dichiarava già, ma valeva per la sola `createFood`: le altre sei funzioni di `foods.ts` — `getCategories`, `getFoods`, `getFoodById`, `updateFood`, `softDeleteFood` e `updateFoodStatus` — rilanciavano ancora `new Error(error.message)`, e `useFoods` passa `error.message` a `toast.error`. Chi provava a togliere un alimento con la scrittura rifiutata leggeva `permission denied for table foods`: inglese, col nome della tabella dentro. È la stessa decisione già applicata su `entro-mobile` ([#23](https://github.com/E-Lop/entro-mobile/pull/23)), dove la copia condivisa di queste funzioni era stata sistemata due giorni prima — quindi i due client dicevano cose diverse sullo stesso errore. Ora l'utente legge un messaggio in italiano e il `PostgrestError` originale resta in `Error.cause`, disponibile a chi diagnostica ma su nessun percorso che porti a schermo.
- **Un test fissava il difetto invece di impedirlo.** `foodsSoftDelete.test.ts` asseriva `expect(error?.message).toBe('permission denied for table foods')`: verde, e verde *perché* la fuga c'era. Ora asserisce il messaggio italiano e la presenza dell'originale in `cause`.

### Changed
- **`lib` di TypeScript passa da ES2020 a ES2022**, che è ciò che serve per `Error.cause`. Verificato sulla BCD MDN `javascript.builtins.Error.cause` il 2026-08-20: Chrome 93, Firefox 91, Safari e Safari iOS 15, tutti da fine 2021 — sotto il minimo che questa PWA già richiede. Nessun altro codice cambia comportamento.

## [1.11.7] - 2026-08-18

### Fixed
- **La lista personale nasce con l'utente, nel database.** `public.create_default_list_for_user()` esisteva dalla migrazione baseline — completa, con tanto di rispetto per gli inviti pendenti — ma **nessun trigger la chiamava**: era una funzione orfana, e `git log -S "on auth.users"` non trova quel collegamento in nessun punto della storia. Nel frattempo la lista la creava il client dopo l'accesso, con la RPC `create_personal_list`. Funziona quasi sempre, ed è per questo che il buco è passato inosservato per mesi. Ma è asincrona: finché non risponde l'utente non ha una lista, e la policy di inserimento su `foods` pretende `list_id is not null` con appartenenza — quindi ogni salvataggio in quella finestra veniva rifiutato. Se poi la RPC **fallisce**, `authStore` marca il tentativo come fatto per non rientrare e l'utente resta senza lista per l'intera sessione: non una finestra, uno stato. Ora la creazione avviene nel database alla registrazione, dove non può correre con l'interfaccia, e vale anche per `entro-mobile`, che condivide questo backend. Il percorso client resta come rete di sicurezza. Chiude [#94](https://github.com/E-Lop/entro/issues/94).

### Security
- **`create_default_list_for_user` ha `set search_path = ''`.** Era `security definer` senza, dalla migrazione baseline: la convenzione condivisa [`security-definer-rpc-gating`](https://github.com/E-Lop/entro-family/blob/main/conventions/security-definer-rpc-gating.md) lo vieta perché senza `search_path` una definer è un vettore di privilege escalation. Collegarla a un trigger senza sistemarla avrebbe messo in esercizio un difetto che finora era inerte perché la funzione non veniva mai eseguita.

### Changed
- **`createFood` non tenta più una scrittura che non può riuscire.** Quando la lista mancava, il codice proseguiva con `list_id: null` e un commento che lo descriveva come «personal food», citando un trigger di auto-creazione **che non esisteva**. La policy pretende `list_id is not null`: quel percorso finiva sempre nel rifiuto della RLS. Ora si ferma prima e dice all'utente cosa fare.
- **Il messaggio di Postgres non arriva più a schermo.** L'utente vedeva `new row violates row-level security policy for table "foods"` — in inglese, col nome della tabella dentro. Il dettaglio tecnico resta nei log, dove serve.
- **Un backfill dà una lista a chi non l'ha mai avuta.** Il trigger vale da adesso in avanti; chi è passato da un fallimento della RPC era rimasto senza, e l'app non lo diceva.

## [1.11.6] - 2026-08-18

### Fixed
- **Dopo un'eliminazione il fuoco ripartiva dall'inizio del documento.** La rimozione è ottimistica: la card sparisce dalla lista *prima* che il dialogo di conferma finisca di chiudersi, e Radix prova a restituire il fuoco al pulsante di una card che non esiste più. Il fuoco cadeva su `document.body`, quindi il primo `Tab` ripartiva dall'inizio della pagina — dopo **ogni** eliminazione, anche a rete perfetta: su una lista di venti alimenti chi ne elimina tre ripercorre la lista tre volte. Ora va sulla card che ha preso il posto di quella rimossa, e sull'intestazione della lista quando la rimossa era l'ultima o la lista resta vuota. L'intestazione, che era riservata agli screen reader, diventa visibile quando riceve il fuoco — stesso trattamento del link «vai al contenuto» — perché un'intestazione `sr-only` lascerebbe senza indicatore chi naviga da tastiera guardando lo schermo. La destinazione non è una scelta di questo client: è la convenzione condivisa [`fuoco-dopo-una-rimozione`](https://github.com/E-Lop/entro-family/blob/main/conventions/fuoco-dopo-una-rimozione.md), che entro-mobile applica con `AccessibilityInfo.setAccessibilityFocus`. Chiude [#87](https://github.com/E-Lop/entro/issues/87).
- **Anche annullare la conferma perdeva il fuoco.** Difetto **preesistente e distinto** dalla #87, che dava quel percorso per sano: il dialogo è controllato — nessun `AlertDialogTrigger`, apertura da stato — e Radix non riportava il fuoco al pulsante che l'aveva aperto. Misurato su Chromium: finiva su `document.body` esattamente come dopo un'eliminazione. Non è emerso dai test di componente ma dalla verifica su browser, scritta proprio perché la issue nasceva da una misura del fuoco e non da jsdom.
- **Il fuoco torna sulla card quando l'eliminazione fallisce.** `onError` ripristina la lista e la card ricompare: senza questo, il fuoco restava dove l'aveva messo la rimozione, cioè su una riga che non è più quella che l'utente stava guardando, e nel momento in cui è già disorientato dall'errore. È l'obbligo simmetrico che la issue non menzionava.

## [1.11.5] - 2026-08-18

### Changed
- **Fast Refresh non perde più lo stato dei componenti a ogni salvataggio.** I cinque warning `react-refresh/only-export-components` non erano rumore: un modulo che esporta insieme un componente e qualcos'altro non è ricaricabile a caldo, quindi salvando quel file l'albero viene rimontato e lo stato locale sparisce — un costo pagato a ogni modifica di `BarcodeScanner`, `ThemeProvider` e delle card apribili. `localizeScanError` esce da `BarcodeScanner.tsx`, `ThemeContext` e i suoi tipi escono da `ThemeProvider.tsx`, e contesto e hook escono dal file di `SwipeableCardProvider`. Nessun comportamento toccato: gli spostamenti sono meccanici e i test lo verificano.
- **La regola di Fast Refresh non si applica più a `src/components/ui/`.** Quei componenti sono **vendorizzati**: li genera la CLI di shadcn e li riscrive `shadcn add` a ogni aggiornamento. Che `button.tsx` esporti `buttonVariants` accanto a `Button`, e `form.tsx` esporti `useFormField`, è la convenzione dell'upstream: spostare quegli export li farebbe divergere, e il primo aggiornamento li rimetterebbe com'erano. La regola resta accesa ovunque altrove, ed è stata rispettata spostando il codice, non zittendola.

## [1.11.4] - 2026-08-18

### Fixed
- **Il logout lasciava l'utente dentro l'app quando Supabase rifiutava `signOut`.** `AppLayout` navigava al login solo sul percorso felice: se la chiamata falliva non succedeva nulla oltre a un toast rosso, e l'utente restava sulla dashboard a guardare i propri alimenti serviti dalla cache di React Query — con i token già rimossi da `localStorage` dalla [v1.11.0](#1110---2026-08-13). Fino al ricaricamento della pagina l'app mostrava i dati di una sessione che non esisteva più. La domanda che decideva la forma del rimedio — se supabase-js emetta `SIGNED_OUT` anche sul percorso d'errore — non è stata risolta leggendo la documentazione ma montando il client vero con `fetch` sotto controllo (`lib/__tests__/supabaseSignOutEvents.test.ts`): `_signOut` **ingoia** 401, 403 e 404 e prosegue fino a `_removeSession()`, mentre su ogni altro errore ritorna **prima** di rimuoverla. Quindi la sessione scaduta lato server — il caso che sembrava il più probabile — era già gestita, e il difetto si manifesta davvero quando la **rete cade**: lì nessun evento viene emesso, `authStore` resta pieno e `ProtectedRoute` non interviene. `signOut()` ora ritorna anche `localSessionCleared`, ed è quello il discriminante: se i token locali sono spariti l'utente **è** uscito da questo browser e va portato al login, che Supabase abbia risposto o no. Se invece è la pulizia a fallire — `localStorage` bloccato dal browser — l'utente non viene buttato fuori, perché i token possono essere ancora lì e mandarlo al login mentirebbe sullo stato del dispositivo.
- **L'avviso di logout fallito non è più il messaggio del server.** `useAuth` mostrava `error.message` così com'era: testo in inglese, e per la sessione scaduta contiene l'identificativo di sessione (`Session from session_id claim in JWT does not exist`). Un avviso a schermo non è più innocuo di una riga di log — uno screenshot lo porta più lontano. Ora il messaggio è nostro e dice la sola cosa che serve, distinguendo i due casi: uscito da qui ma forse ancora dentro altrove, oppure disconnessione non completata. Il dettaglio tecnico resta nei log, via `logError`.

## [1.11.3] - 2026-08-14

### Fixed
- **`safeLog` dava per scontato che `error.message` fosse testo, e non lo è.** Tutta la protezione introdotta dalla v1.10.7 poggiava su un assunto: stampare il solo messaggio dell'errore, senza le proprietà, basta. Non basta. `_getErrorMessage` di `@supabase/auth-js` (v2.98.0, `dist/main/lib/fetch.js`) cerca nell'ordine `msg`, `message`, `error_description`, `error` — e se non trova nessuno di quei campi ripiega su `JSON.stringify(err)`. Una `Response` non ne ha nessuno, quindi finisce **serializzata dentro `error.message`**: su un client con `fetch` polyfillato ne escono URL con query, header e handle del corpo. Ora `messageOf` riconosce un messaggio che è in realtà un oggetto e lo sostituisce con il solo stato HTTP quando l'errore ne porta uno numerico — è la parte diagnostica, ed è un numero, che non può portarsi dietro né URL né corpo. Per i valori che non sono `Error` è sparito anche `String()`: su un array univa gli elementi e su un oggetto con `toString()` proprio era l'oggetto stesso a decidere cosa stampare. Passa una stringa; di qualunque altra cosa resta il tipo. Scoperto eseguendo un logout fallito su `entro-mobile`, dove il polyfill React Native rende il difetto visibile; su entro la `Response` nativa serializza a `{}`, ma il ripiego di `auth-js` vale per **qualunque** oggetto privo di quei quattro campi, e le proprietà proprie un oggetto qualunque ce le ha.

### Security
- **I `console.*` con un secondo argomento non stampano più le proprietà degli errori, in nessun punto rimasto.** `console.error('contesto:', error)` non stampa solo il messaggio: stampa anche le **proprietà** dell'oggetto, ed è lì che i client Supabase attaccano i dati della risposta — la sessione compresa. Nessuna riga stampava un segreto di proposito: uscivano di rimbalzo. La [v1.10.7](#1107---2026-08-11) aveva coperto i percorsi auth; qui passano gli altri **30 punti in 15 file**, da `logError`/`logWarn` di `lib/safeLog.ts`. I due che potevano portarsi dietro un token sono la creazione di un signed URL e la sottoscrizione push, e sono i due che il test esegue davvero invece di limitarsi a rileggerli.
- **Il percorso immagine non finisce più intero nel messaggio di errore dei signed URL.** `getSignedImageUrls` interpolava il percorso nel testo del log, e per le righe più vecchie quel «percorso» è l'URL firmato completo — che porta il token nella query. Ora passa da `redactUrl`, che tiene origine e percorso e butta la query. Un percorso d'archivio normale (`utente/foto.jpg`) resta invece leggibile: sapere *quale* immagine è fallita è l'unico motivo per cui quel log esiste.

### Added
- **Una regola eslint impedisce al difetto di rientrare.** Finora niente lo impediva meccanicamente: il prossimo `console.error('contesto:', error)` scritto per abitudine lo reintrodurrebbe, e la v1.10.7 ha dimostrato che a rileggere il codice a occhio non si vede. `no-restricted-syntax` ora rifiuta come **errore** qualunque `console.error/warn/log/info/debug` con più di un argomento. L'ambito è tutto `src/`, non solo `lib/` e `stores/`: due dei punti più a rischio — `hooks/useSignedUrl.ts` e `components/settings/DeleteAccountDialog.tsx` — stanno fuori da entrambe quelle cartelle, e un ambito che esclude i punti pericolosi è peggio di nessun ambito, perché sembra copertura. Le tre eccezioni (i due `console.*` dentro `safeLog.ts`, che sono il punto d'uscita autorizzato, e l'avviso di sicurezza strutturato di `authStore.ts`) sono marcate una per una con la motivazione.
- **Il test dei log esegue i due flussi che possono perdere un token.** `lib/__tests__/noSecretsInLogs.test.ts` fa fallire davvero la creazione di un signed URL e la `subscribe` push, con un JWT sentinella appeso all'errore, e verifica che in console non finisca. Un caso in più tiene ferma la direzione opposta: che il percorso d'archivio normale resti nel log, perché una redazione che cancella a caso smette di servire a diagnosticare.

## [1.11.2] - 2026-08-14

### Changed
- **Il vocabolario delle colonne `text` + `CHECK` ha una sola fonte in TypeScript, e i tipi lo fanno rispettare.** `foods.status`, `foods.storage_location` e `foods.quantity_unit` non sono `enum` di Postgres: sono `text` con un `CHECK`, e il generatore di tipi Supabase non legge i check constraint. Da `supabase gen types` uscivano quindi come `string` e `string | null`, così `updateFoodStatus(id, 'banana')` compilava e lo sbaglio si manifestava come 400 a runtime invece che come errore del compilatore. Gli enum Zod di `validations/food.schemas.ts` diventano la fonte unica lato TypeScript — sono gli unici dei punti che ridichiaravano quelle liste a validare davvero qualcosa — e un nuovo `lib/supabase.overrides.ts` li usa per restringere le righe generate. Passando dal punto in cui il client viene costruito, il restringimento vale anche per le scritture. Sono sparite sei copie inline del vocabolario, sparse fra `lib/foods.ts`, `types/openfoodfacts.types.ts` e tre componenti.

### Added
- **Un test tiene ferma la cucitura fra il `CHECK` e gli enum Zod.** Ridurre il numero di definizioni non basta: le due che restano — il constraint, unico punto che rifiuta davvero una scrittura, e gli enum — possono ancora divergere, e lo farebbero in silenzio. `lib/__tests__/foodVocabulary.test.ts` legge i valori ammessi dal DDL delle migrazioni e li confronta con gli enum, e fallisce anche se una migrazione successiva ridefinisce quei constraint, perché a quel punto starebbe leggendo una riga di SQL superata.

## [1.11.1] - 2026-08-12

### Fixed
- **La validazione della quantità accettava valori che il database rifiuta.** Lo schema Zod usava `min(0)` — «La quantità non può essere negativa» — mentre la colonna è `numeric(10,2)` con `check (quantity > 0)`: lo zero superava la validazione del form e faceva fallire la scrittura. Il minimo non è nemmeno «maggiore di zero» sul valore digitato, ma **0.01**, il più piccolo positivo che la colonna sa memorizzare: un 0,004 passerebbe un controllo `> 0` e diventerebbe `0.00` alla scrittura, dove il CHECK scatta comunque. `null` resta valido e continua a significare «quantità non tracciata», che è cosa diversa da zero — se non ne hai più, l'alimento va toglierlo dalla lista. L'editor rapido non ci cadeva, perché `src/lib/quantity.ts` colmava già il divario lato stepper; ci cadeva il form.

## [1.11.0] - 2026-08-12

### Added
- **L'eliminazione di un alimento ora chiede com'è finita.** La conferma non domanda più «sei sicuro?» — una domanda che non produce nessun dato, visto che l'utente ha già deciso premendo Elimina — ma offre tre uscite: «L'ho consumato», «L'ho buttato», «Toglilo e basta». La terza resta deliberatamente **senza esito**, perché è l'errore di inserimento: sporcare la metrica anti-spreco con gli errori la renderebbe inutile quanto lasciarla vuota. È la stessa interazione di prima, chiesta diversamente.
- **Un menu azioni sempre presente sulle card.** Il pulsante ⋮ apre Modifica ed Elimina alle larghezze da telefono. I pulsanti in fondo alla card sono `hidden sm:flex`, e `display: none` non è «nascosto visivamente»: toglie dall'albero di accessibilità. Sotto i 640px lo swipe era l'unica strada, ed è `aria-hidden` — quindi su telefono con uno screen reader **non esisteva alcun modo di modificare o eliminare un alimento**. Un gesto basato su percorso deve avere un'alternativa a puntatore singolo: WCAG 2.5.1 *Pointer Gestures*, livello A. Il menu è `sm:hidden`, complemento esatto del footer: una sola strada a ogni larghezza. Lo swipe resta invariato per chi lo usa.

### Changed
- **Eliminare un alimento non distrugge più la riga.** Era una `DELETE` vera, quindi registrare l'esito e poi eliminare avrebbe scritto un dato e subito dopo l'avrebbe buttato: la metrica anti-spreco non avrebbe trovato niente. Ora è una sola `UPDATE` che imposta `deleted_at`, azzera `image_url` e registra l'esito — atomica, senza stati intermedi, e offline **una sola voce in coda** invece di due che si possono separare. `getFoods` già filtrava su `deleted_at IS NULL`, quindi per chi usa l'app la lista si comporta esattamente come prima.
- **L'immagine invece viene cancellata davvero**, da Storage o da IndexedDB se era ancora in coda di caricamento. È un blob pesante che non serve a nessuna metrica, e tenerlo farebbe crescere lo spazio occupato a ogni eliminazione. È l'unica parte irreversibile: la riga si può ripristinare, la foto no. Se la cancellazione fallisce l'alimento esce comunque dalla lista — l'utente ha chiesto quello, e un blob rimasto indietro è un problema di spazio, non un motivo per disobbedire.

- La cancellazione dell'immagine, quando fallisce, logga tramite `logError` (introdotto dalla 1.10.7) invece che con un messaggio muto: il branch era partito prima che quel modulo esistesse.

### Removed
- La funzione di eliminazione definitiva (`deleteFood`), rimasta senza chiamanti. Restava accanto a `softDeleteFood` come alternativa apparentemente equivalente, ed è esattamente il tipo di ambiguità che ha prodotto questa situazione: `softDeleteFood` e `useUpdateFoodStatus` esistevano da tempo e non erano mai state collegate a niente.

## [1.10.7] - 2026-08-11

### Security
- I log dei percorsi auth non possono più contenere token di sessione né codici invito. Nessuna riga stampava un segreto di proposito: uscivano di rimbalzo, perché `console.error('contesto:', error)` stampa anche le **proprietà** dell'errore, e i client Supabase ci attaccano i dati della risposta — inclusa la sessione che stavano tentando di rinnovare. Nuovo modulo `src/lib/safeLog.ts`: `logError`/`logWarn` stampano il solo messaggio, ripulito dalle stringhe con la forma di un JWT, applicati in `auth.ts`, `authStore.ts`, `useRealtimeFoods.ts` e `SignUpPage.tsx`. Per il punto dell'invito non basta redigere e il messaggio del server non viene stampato affatto: `register_pending_invite` riceve il codice fra i parametri, quindi è il messaggio stesso a poterlo contenere. La PWA non ha Sentry — quei log restavano nella console del browser, non in un servizio esterno — ma erano comunque visibili a chiunque aprisse i devtools, su una macchina condivisa o durante una condivisione schermo. (#79)
- Ripulito anche `src/lib/invites.ts`, che non era nell'elenco della issue e rendeva il resto aggirabile: `registerPendingInvite` stampava l'errore della RPC un frame sotto il punto già sistemato in `SignUpPage`, quindi il codice invito sarebbe finito in console lo stesso. Lì, come nel chiamante, il messaggio del server non viene stampato affatto; gli altri tredici punti del modulo passano da `logError`.
- Anche `VerifyEmailPage` passa da `logError`: chiama `supabase.auth.getUser()` direttamente e stampava l'errore grezzo, quindi era un percorso auth a tutti gli effetti pur non comparendo nell'elenco della issue.
- L'avviso di sicurezza sull'auto-login inatteso non logga più l'URL completo, ma solo origine e percorso. Era il punto più esposto e non era nell'elenco della issue: stampava `window.location.href` **proprio quando sospettava che l'URL contenesse un token di auth**, che è lo scenario descritto dall'avviso stesso. Query e frammento vengono scartati interi invece che ripuliti, perché il `refresh_token` di Supabase è opaco e nessun pattern lo intercetterebbe.

## [1.10.6] - 2026-08-11

### Security
- Il logout pulisce lo storage anche quando Supabase rifiuta `signOut()`. La pulizia stava dentro il `try`, dopo il `throw` che segnalava l'errore, quindi non veniva mai eseguita: con una sessione già scaduta lato server l'utente premeva «esci» e i token `sb-*` restavano in `localStorage`, leggibili da chiunque aprisse i devtools. Su un browser condiviso — computer di famiglia, postazione in ufficio, portatile prestato — è la differenza fra un logout e un logout apparente. La pulizia è ora fuori dal percorso d'errore, e a sua volta protetta perché `localStorage` solleva quando il browser blocca lo storage: nessun wrapper di `src/lib/auth.ts` deve mai sollevare. L'errore riportato al chiamante resta quello di Supabase, che è la causa. (#78)

## [1.10.5] - 2026-08-11

### Changed
- Il filtro della dashboard non si chiama più «stato» ma «scadenza», nel codice e nell'interfaccia. Sulla tabella `foods` convivono due assi indipendenti: `deleted_at` («lo traccio ancora?») e `status` («com'è finita?», con i valori `active`/`consumed`/`expired`/`wasted`). Il filtro non ha mai letto la colonna `status` — confronta `expiry_date` con la data di oggi — e chiamarlo «stato» faceva sembrare collegate due cose che non lo sono. `FilterParams.status` diventa quindi `FilterParams.expiry`, con i valori `all | not_expired | expiring_soon | expired`.
- Nell'interfaccia, l'etichetta del gruppo passa da «Stato» a «Scadenza» e l'opzione «✅ Attivi» diventa «✅ Non scaduti». È la metà visibile della stessa ambiguità: quell'opzione ha sempre filtrato per «non scaduto», mentre «Attivi» richiamava il valore `active` del ciclo di vita, che è un'altra cosa.
- I link già salvati e condivisi continuano a funzionare: il vecchio parametro `?status=` resta accettato in lettura, e `status=active` viene tradotto in `expiry=not_expired` conservando il significato e non la parola. In scrittura l'URL usa solo il nome nuovo. La mappatura vive ora in `src/lib/foodFilterParams.ts`, estratta dalla dashboard perché una promessa verso link esterni va coperta da test senza dover montare l'intera pagina.

### Fixed
- Un parametro d'URL fuori vocabolario non svuota più la lista: `?storage=banana` finiva così com'era nel confronto con `food.storage_location` e non lasciava passare nessun alimento. Ora ogni parametro non riconosciuto (`storage`, `expiry`, `sortBy`, `sortOrder`) torna al proprio default. Per `sortBy` e `sortOrder` il valore non validato era finora innocuo a valle, ma passava comunque.

## [1.10.4] - 2026-08-07

### Fixed
- I link di navigazione isolati delle schermate auth ("Password dimenticata?" e i tre "Torna al login") erano alti 17px, sotto i 24×24 px CSS richiesti da WCAG 2.2 SC 2.5.8 (AA): ora hanno un'area toccabile di almeno 44px, allineata alla soglia della app nativa. I link inline in una frase ("Non hai un account? **Registrati**") restano invariati, perché il criterio li esenta esplicitamente. Nuovo e2e che misura la geometria reale invece delle classi CSS.

## [1.10.3] - 2026-07-20

### Security
- La membership a una lista è ora ottenibile solo tramite un invito valido, mediata da RPC `SECURITY DEFINER`: rimosso l'INSERT diretto client su `list_members` (un utente autenticato non può più auto-aggiungersi a liste altrui) e ristretta la lettura degli inviti (niente più harvest di `short_code` altrui). (#70, #71)

## [1.10.2] - 2026-07-20

### Fixed
- Il menu **Inviti** non sfora più il bordo dello schermo su mobile: le descrizioni delle opzioni (racchiuse nei pulsanti) ora vanno a capo invece di essere troncate a destra. La causa era il `whitespace-nowrap` di default del componente `Button`, che impediva l'a-capo del testo lungo dentro il dialog a larghezza fissa. (#59)

## [1.10.1] - 2026-07-20

### Security
- Chiuso l'accesso del ruolo `anon` alla tabella `public.invites` (#67): rimossi i GRANT legacy e le due policy `USING(true)` che permettevano a un client anonimo di leggere e aggiornare **tutti** gli inviti. L'unico accesso anonimo legittimo (registrazione email su invito pending durante il signup) passa ora dalla RPC `register_pending_invite` `SECURITY DEFINER`; le policy SELECT/UPDATE su `invites` sono ristrette a `authenticated`; revocati anche i privilegi di scrittura legacy di `anon` su `foods`/`lists`/`list_members`/`categories` (difesa in profondità). Migration additiva, deploy in produzione con backup preventivo e verifica end-to-end. (#69)

## [1.10.0] - 2026-07-06

### Added
- Baseline Supabase ricostruttiva in `supabase/migrations/` per rendere `supabase db reset` riproducibile da clone pulito.
- CI GitHub Actions con lint, typecheck, test e build su push/PR.
- Documenti contributor/community: `CONTRIBUTING.md`, `SECURITY.md`, template issue e template PR.
- Tipi Supabase generati in `src/lib/supabase.types.ts` con comando `npm run supabase:types`.
- E2E Playwright minimi in CI su stack Supabase locale.
- Issue GitHub autosufficienti per backlog prodotto: demo mode (#54), API/MCP agenti (#51), report anti-spreco (#60), shelf-life (#61), OCR scadenza (#62), lista spesa (#63), PWA avanzata (#64), import dati (#65).
- Test unit per gli helper auth/cron delle Edge Functions (`_shared/auth.ts`) e per il toast di benvenuto invito.

### Changed
- Il client Supabase ora usa i tipi generati come fonte unica invece dei tipi manuali incorporati in `src/lib/supabase.ts`.
- La documentazione pubblica di deploy privilegia Supabase locale come ambiente di verifica, con staging remoto opzionale.
- `netlify.toml` non contiene piu' URL/key Supabase pubblicabili: quei valori passano dalle environment variables Netlify.
- `authStore.initialize()` non ricarica piu' l'intera pagina dopo accettazione invito o creazione lista personale: aggiorna la cache React Query e resta nel flusso SPA.
- Le Supabase Edge Functions condividono helper `_shared/` per CORS ristretto, risposte JSON, client service-role e validazione auth/cron secret.
- `FoodForm` valida a runtime i valori DB `storage_location`/`quantity_unit` in modifica (parsing Zod) invece di cast senza controllo.

### Fixed
- Aggiunti GRANT espliciti alle tabelle/funzione push notification nella migration dedicata, coerenti con il Data API hardening.
- La migration cron notification ora e' difensiva quando `pg_cron` non e' disponibile in locale.
- Il toast di benvenuto dopo l'accettazione di un invito compare anche quando la dashboard e' gia' montata (regressione introdotta rimuovendo il reload); prima poteva apparire solo alla visita successiva.
- L'export dati GDPR mantiene `null` esplicito per `joined_at` mancante invece di sostituirlo con la stringa `'N/A'`.

## [1.9.0] - 2026-07-02

### Added
- **Modifica rapida della quantità**: lo swipe verso destra su una card apre al volo un editor di quantità (`−  valore  +`) *sulla card stessa*, sullo stesso asse orizzontale del gesto, lasciando visibile uno spicchio della card originale per richiuderla. Sotto lo stepper, un pulsante "Modifica completa" porta alla modifica estesa di prima. Salvataggio automatico e ottimistico (funziona anche offline), passo per unità (pz/confezioni di 1, kg/l di 0,1, g/ml di 10) e tocco sul numero per digitare un valore preciso. Una sola card aperta per volta; scorrere la lista la richiude. Pensato per l'azione più frequente in cucina, con una mano.
- **Recupero notifiche disattivate**: se le notifiche push si spengono da sole (iOS invalida periodicamente la subscription senza preavviso), l'app ora se ne accorge e mostra un avviso "Le notifiche si sono disattivate. Riattivale" in home e nelle impostazioni — basta un tap per ripristinarle. Prima il permesso restava `granted` ma il dispositivo spariva dal server in silenzio, senza più notifiche. (#52)

### Changed
- Lo **swipe verso destra** sulle card non apre più direttamente la modifica completa dell'alimento, ma il nuovo editor rapido di quantità (la modifica completa resta comunque a un tap). Lo swipe verso sinistra (elimina) è invariato.
- Service worker: l'handler `pushsubscriptionchange` ri-sottoscrive seguendo il pattern canonico MDN (utile su Chrome/Firefox/Safari desktop quando il browser rinnova la subscription). Su iOS Safari l'evento non viene mai emesso (BCD `api.ServiceWorkerGlobalScope.pushsubscriptionchange_event` `safari_ios=false`, verificato 2026-06-26) → su iPhone il recupero passa dall'avviso in-app. (#52)

## [1.8.0] - 2026-06-17

> _Modifiche già in produzione su [entroapp.it](https://entroapp.it) — deploy Netlify verificato il 2026-06-17: il bundle servito conferma `navigator.storage.persist()` attivo e il nuovo `isIOS()` (`userAgent` + `maxTouchPoints`), con il check deprecato `navigator.platform`/`MacIntel` rimosso._

### Added
- **Storage persistente**: all'avvio l'app chiede al browser di esentare la cache offline (IndexedDB) dalla cancellazione automatica via `navigator.storage.persist()` (supportato su Chrome 55+, Firefox 57+, Safari/iOS 15.2+). Mitiga la perdita dei dati offline dovuta alla cancellazione ~7 giorni di iOS per lo storage non-persistente. Best-effort: su iOS Safari la concessione è euristica, installare l'app in schermata Home resta la garanzia migliore.

### Fixed
- `isIOS()` non usa più `navigator.platform` (API legacy, segnalata come deprecata da TypeScript): la detection iOS ora si basa su `userAgent` + `navigator.maxTouchPoints`. Verifica MDN: `navigator.userAgentData` è assente su Safari/iOS (quindi inutile per rilevare iOS), `maxTouchPoints` è supportato da iOS/Safari 13+. Riconoscimento di iPhone e iPadOS (che si presenta come "Macintosh") invariato, distinto da un Mac reale tramite il touch. (#47)

### Documentation
- Allineate alla realtà (verifica su MDN Browser Compatibility Data) le assunzioni di compatibilità di piattaforma in codice e documentazione: feedback aptico non attivo su Firefox (desktop rimosso in v129, Android lo no-op pur esponendo l'API), opzione `vibrate` delle notifiche limitata ad Android Chromium, detection PWA iOS che dipende da `navigator.standalone` (WebKit riporta `display-mode: fullscreen` per le PWA installate, webkit#264218), push iOS solo da 16.4+ con app in Home.

## [1.7.5] - 2026-06-16

### Fixed
- I filtri rapidi "In scadenza" e "Scaduti" ora funzionano anche offline e restano sempre coerenti con il conteggio delle card: filtro e ordinamento sono calcolati dai dati già in cache (stessa fonte dei conteggi), invece di una query separata che offline non era disponibile.

### Changed
- Aggiornato **Vite da 6 a 8** (nuovo bundler Rolldown + transformer Oxc) con i plugin correlati (`vite-plugin-pwa` 1.3, `@vitejs/plugin-react-swc` 4.3); il raggruppamento dei chunk passa da `manualChunks` a `advancedChunks`. Nessun cambiamento funzionale per chi usa l'app.
- Suite di test resa compatibile con Node 25+ (polyfill di `localStorage` per l'ambiente jsdom).

### Security
- Risolte le ultime 2 segnalazioni Dependabot:
  - **esbuild** (GHSA-gv7w-rqvm-qjhr, severità alta): l'upgrade a Vite 8 rimuove esbuild dall'albero delle dipendenze (sostituito da Rolldown/Oxc).
  - **js-yaml** (GHSA-h67p-54hq-rp68, DoS): forzato a 4.2.0 via `overrides` (dipendenza di sviluppo, tramite eslint).
- `npm audit`: 0 vulnerabilità.

## [1.7.4] - 2026-06-16

### Fixed
- **Feedback aptico onesto su iOS**: WebKit non espone la Vibration API e il workaround `<input switch>` non vibra su trigger programmatico, quindi su iPhone/Safari (anche come PWA installata) il feedback aptico non può funzionare. L'impostazione "Feedback aptico" ora compare solo dove il browser supporta davvero la vibrazione (Android) e non viene più mostrata su iOS, dove prometteva qualcosa che non poteva mantenere.
- **Movimento ridotto rispettato ovunque**: la preferenza di sistema "riduci movimento" (`prefers-reduced-motion`) è ora onorata globalmente per tutte le animazioni (spinner, swipe, transizioni, toast); la dimostrazione automatica dello swipe non parte più con il movimento ridotto.

### Changed
- Le sezioni del modulo "aggiungi/modifica alimento" (accordion) ora si aprono e si chiudono con una transizione fluida invece di comparire e sparire di scatto.

## [1.7.3] - 2026-06-11

### Removed
- Rimossa la pagina di diagnostica `/test-connection`, un residuo del setup iniziale (verifica della connessione a Supabase): non era collegata da nessuna parte dell'app ma restava raggiungibile in produzione dagli utenti autenticati, mostrando dettagli tecnici interni.

## [1.7.2] - 2026-06-11

### Changed
- Form "Aggiungi/Modifica alimento": la sezione richiudibile "Dettagli aggiuntivi", quando è chiusa, mostra ora uno sfondo neutro invece di una leggera velatura verde — il verde resta riservato agli elementi attivi dell'identità dell'app.
- Liste di alimenti più leggere su smartphone: il rilevamento del dispositivo touch è ora condiviso da tutte le card con un'unica sottoscrizione, invece di registrarne una per ogni card della lista.

### Fixed
- Eliminazione account: con una dispensa vuota (0 alimenti) la finestra non ripete più il conteggio degli alimenti a ogni apertura.

## [1.7.1] - 2026-06-11

### Security
- Aggiornate le dipendenze per risolvere 8 segnalazioni di sicurezza Dependabot ancora aperte sul branch principale:
  - `react-router` / `react-router-dom` da 7.12.0 a **7.16.0** — risolve 6 segnalazioni: una vulnerabilità di esecuzione di codice non autenticata (RCE) tramite il turbo-stream incluso, due cross-site scripting (XSS), un open redirect e due denial-of-service.
  - `vitest` da 4.0.18 a **4.1.8** — risolve la segnalazione critica di lettura/esecuzione di file arbitrari quando il server della UI di test è in ascolto (solo ambiente di sviluppo).
  - `ws` da 8.19.0 a **8.21.0** (tramite `overrides`, dipendenza transitiva di `@supabase/supabase-js`) — risolve la divulgazione di memoria non inizializzata.
- `npm audit` ora riporta 0 vulnerabilità.

### Removed
- Rimossa la dipendenza inutilizzata `@radix-ui/react-toast`: dalla revisione UI il sistema di notifiche temporanee usa `sonner`, ma la libreria Radix era rimasta nel `package.json` senza alcun utilizzo nel codice.

## [1.7.0] - 2026-06-10

### Added
- Colori semantici per gli stati di scadenza ("in scadenza" ambra, "fresco" verde) come token del tema: ora gli stati si adattano correttamente al tema scuro e restano coerenti con l'identità dell'app.

### Changed
- Pagine di autenticazione (accesso, registrazione, conferma email) uniformate a uno stile coerente basato sui token del tema: rimosso lo sfondo a gradiente, layout e tipografia allineati alle pagine di recupero password e pronti per il tema scuro.
- Dashboard e lista alimenti allineate all'identità verde del brand: lo stato selezionato delle statistiche rapide (Totali / In scadenza / Scaduti) usa ora il verde del brand invece del blu, e la card "Come funziona" passa da un tema blu a uno coerente col brand.
- Form "Aggiungi/Modifica alimento": campi (nome, categoria, posizione, data, quantità) e pulsanti principali portati a un'area tattile di almeno 44px, più comoda da toccare con una mano.
- Vista calendario ridisegnata ad agenda verticale: ora vedi l'intera settimana a colpo d'occhio in un'unica schermata, scorrendo in verticale, invece di scorrere di lato tra colonne quasi vuote. Ogni giorno mostra "Oggi"/"Domani", il numero di alimenti in scadenza e l'urgenza (oggi evidenziato in rosso, i giorni successivi in ambra).
- Filtri e ricerca allineati all'identità verde del brand: il contatore dei filtri attivi usa ora il verde invece del blu; il campo di ricerca e i menu dei filtri sono portati a un'area tattile di almeno 44px, e l'etichetta "Cancella" è visibile anche su smartphone.
- Intestazione dell'app uniformata: le icone di guida, tema e account hanno ora lo stesso stile (rimosso l'accento verde isolato sull'icona account) e un'area tattile di almeno 44px; la descrizione sotto il logo è in italiano ("Scadenze sotto controllo").
- Condivisione e inviti: la schermata "Crea invito" indica ora per quanto è valido il codice ("Valido per 7 giorni"); i titoli e i testi degli inviti sono uniformati (es. "Crea invito") e l'icona della voce "Inviti" nel menu account è più riconoscibile.
- Impostazioni: titoli e testi uniformati allo stile italiano del resto dell'app (es. "Esporta i tuoi dati", "Privacy e dati", "Zona pericolosa", "Feedback aptico"); i pulsanti di notifiche, feedback aptico, esportazione dati ed eliminazione account, le caselle degli avvisi e i menu a tendina delle notifiche sono portati a un'area tattile di almeno 44px.
- Guida utente: le icone delle sezioni sono ora neutre e coerenti (prima ognuna aveva un colore diverso, fuori dall'identità verde dell'app), i titoli sono in stile italiano come il resto dell'app, e l'istruzione per aggiungere un alimento distingue ora tra smartphone (pulsante verde tondo in basso a destra) e computer; la voce è allineata all'etichetta corrente "Crea invito".
- Tema scuro su tutte le pagine pubbliche: accesso, registrazione, conferma email, recupero password e adesione a una lista rispettano ora la preferenza di tema (chiaro / scuro / sistema). Prima queste pagine restavano sempre chiare anche con il tema scuro attivo.
- Notifiche e messaggi temporanei (toast): i colori seguono ora l'identità dell'app e si adattano al tema scuro, invece di una palette fissa con accenti azzurri fuori dal brand.
- Finestre di dialogo e conferme: i pulsanti di azione e annulla e il pulsante di chiusura (X) hanno ora un'area tattile di almeno 44px su tutta l'app; l'etichetta di chiusura è in italiano ("Chiudi").

### Removed
- Rimosse le pagine interne segnaposto Privacy (`/privacy`) e Termini (`/terms`): non erano collegate da nessuna parte dell'app (i link legali puntano già ai documenti ospitati su LegalBlink) e mostravano solo un avviso "documento in preparazione".

### Fixed
- Avvisi "sei offline" e "sincronizzazione in corso": usano ora i colori del tema (ambra per offline, verde per la sincronizzazione) invece di tinte fisse fuori dall'identità, si adattano al tema scuro e vengono annunciati agli screen reader; l'icona di sincronizzazione rispetta la preferenza di sistema "riduci animazioni".
- Invito ad attivare le notifiche: i pulsanti "Attiva"/"Non ora" e la X di chiusura hanno ora un'area tattile di almeno 44px.
- Note degli alimenti: il riquadro delle note usa ora un colore neutro del tema, leggibile anche in tema scuro (prima un'ambra fissa fuori palette).
- Accessibilità dei moduli di autenticazione: il pulsante mostra/nascondi password è ora raggiungibile da tastiera e annunciato dagli screen reader, i titoli di pagina sono heading semantici (`<h1>`) e gli stati di caricamento vengono annunciati.
- Gli errori di accesso e registrazione restano visibili come messaggio sotto il modulo invece di comparire come notifica temporanea.
- Risolto un raro reindirizzamento errato dalla pagina di conferma email alla registrazione.
- Tema scuro della Dashboard: i badge di scadenza degli alimenti e i conteggi per giorno del calendario ora si adattano allo sfondo scuro invece di restare riquadri chiari poco leggibili.
- Caricamento di lista e calendario ora annunciato agli screen reader.
- Etichetta di scadenza al singolare corretta ("1 giorno" invece di "1 giorni"); nome dell'alimento reso come heading per una navigazione più chiara con screen reader; pulsanti Lista/Calendario portati a un'area tattile di almeno 44px.
- Scanner barcode: i messaggi di errore della fotocamera sono ora in italiano e spiegano cosa fare (fotocamera non supportata dal browser, permesso negato, fotocamera occupata da un'altra app) invece del testo tecnico in inglese.
- Caricamento foto dell'alimento: il pulsante "Rimuovi" è ora sempre visibile su smartphone (prima compariva solo al passaggio del mouse, di fatto irraggiungibile da touch).
- Tema scuro del form alimento: anteprima foto, riquadri di errore e testi di aiuto del caricamento immagine si adattano ora allo sfondo scuro usando i colori del tema; il banner "alimento modificato da un altro utente" usa l'ambra di sistema.
- Accessibilità del form alimento: gli stati di caricamento (scanner, conversione foto, salvataggio) sono annunciati agli screen reader e il pulsante "Scansiona Barcode" è identificabile dal suo testo visibile, utile per i comandi vocali.
- Vista calendario: gli alimenti sono ora raggiungibili e apribili da tastiera (prima erano selezionabili solo con tocco o mouse), con area tattile di almeno 44px e struttura per giorno leggibile dagli screen reader.
- Coerenza in tema scuro dello sfondo che appare facendo swipe sulle card (verde "modifica" / rosso "elimina"): ora usa i colori del tema invece di tinte fisse.
- Guida rapida: la voce sullo stato di scadenza ora spiega che ogni alimento mostra i giorni mancanti e un'etichetta colorata (verde oltre una settimana, ambra negli ultimi 7 giorni, rossa alla scadenza e dopo), invece di elencare colori che non corrispondevano all'app e che escludevano chi non distingue bene le tinte.
- Guida utente, sezione "Stato di scadenza": ora mostra i tre stati reali dell'app con la stessa etichetta testuale e colorata che vedi sulle card ("5 giorni"/"3 giorni" su verde o ambra, "Scade oggi" e "Scaduto" su rosso), invece di elencare quattro colori — incluso giallo e arancione — che nell'app non esistono e che affidavano l'informazione al solo colore, escludendo chi non distingue bene le tinte.
- Accessibilità della Guida utente: i titoli delle sezioni sono ora heading semantici (`<h2>`) per una navigazione più chiara con screen reader (prima erano semplici riquadri senza struttura).
- Selettore del tema (Chiaro / Scuro / Sistema): l'opzione attiva è ora annunciata correttamente agli screen reader.
- Schermata di caricamento a tutta pagina: ora viene annunciata agli screen reader e rispetta la preferenza di sistema "riduci animazioni".
- Link legali nel footer (Privacy, Termini, Cookie): area tattile più ampia su smartphone e indicazione, per gli screen reader, che si aprono in una nuova scheda.
- Pulsante di disconnessione nel menu account: usa ora il colore di pericolo del tema, leggibile anche in tema scuro.
- Accessibilità del menu account: la voce "Inviti" è ora una voce di menu standard, raggiungibile con la tastiera, che chiude il menu alla selezione (prima restava aperto dietro la finestra inviti); il codice invito appena creato viene annunciato agli screen reader.
- Accetta invito: gli errori sul codice (campo vuoto, lunghezza diversa da 6 caratteri, codice non valido) compaiono ora come messaggio sotto il campo invece che come notifica temporanea, e restano visibili mentre correggi.
- Apertura di un link d'invito (/join): la pagina mostra ora il logo e una breve spiegazione dietro la finestra di adesione, invece di una finestra su sfondo vuoto.
- Le animazioni di caricamento delle finestre di condivisione rispettano ora la preferenza di sistema "riduci animazioni".
- Eliminazione account: se la password di conferma è errata, il messaggio compare ora sotto il campo e la finestra resta aperta per riprovare, invece di chiudersi mostrando solo una notifica temporanea.
- Accessibilità della pagina Impostazioni: i titoli delle sezioni (Profilo, Notifiche, Privacy e dati, Zona pericolosa…) sono ora heading semantici per una navigazione più chiara con screen reader; gli interruttori Notifiche e Feedback aptico annunciano il proprio stato attivo/disattivo.
- Notifiche: il banner "installa l'app" su iOS usa ora l'ambra di sistema (corretta anche in tema scuro); i menu a tendina di ore silenziose e numero massimo di notifiche hanno un'etichetta leggibile dagli screen reader; togliendo l'ultimo intervallo di avviso l'app spiega ora che ne deve restare almeno uno attivo, invece di non rispondere.
- Patch vulnerabilità `vite` (≤ 6.4.1): Arbitrary File Read via Dev Server WebSocket ([GHSA-p9ff-h696-f583](https://github.com/advisories/GHSA-p9ff-h696-f583), High) e Path Traversal in Optimized Deps `.map` Handling ([GHSA-4w7w-66w2-5vf9](https://github.com/advisories/GHSA-4w7w-66w2-5vf9), Moderate) — bump a `^6.4.2`
- Patch vulnerabilità `postcss` (< 8.5.10): XSS via Unescaped `</style>` in CSS Stringify Output ([GHSA-qx2v-qp2m-jg93](https://github.com/advisories/GHSA-qx2v-qp2m-jg93), Moderate) — bump a `^8.5.10`
- Patch vulnerabilità `fast-uri` (≤ 3.1.1) via npm override `^3.1.2`: path traversal via percent-encoded dot segments ([GHSA-q3j6-qgpj-74h6](https://github.com/advisories/GHSA-q3j6-qgpj-74h6), High) e host confusion via percent-encoded authority delimiters ([GHSA-v39h-62p7-jpjc](https://github.com/advisories/GHSA-v39h-62p7-jpjc), High) — transitiva da `vite-plugin-pwa` → `workbox-build` → `ajv`
- Patch vulnerabilità `@babel/plugin-transform-modules-systemjs` (≤ 7.29.3) via npm override `^7.29.4`: generazione arbitraria di codice da input malevolo ([GHSA-fv7c-fp4j-7gwp](https://github.com/advisories/GHSA-fv7c-fp4j-7gwp), High) — transitiva da `vite-plugin-pwa` → `workbox-build` → `@babel/preset-env`
- Patch vulnerabilità `brace-expansion`: DoS via "Zero-step sequence causes process hang and memory exhaustion" ([GHSA-f886-m6hf-6m8v](https://github.com/advisories/GHSA-f886-m6hf-6m8v), Moderate) — override per-parente in tre rami (`minimatch@3` → `^1.1.13`, `minimatch@5` → `^2.0.3`, fallback `^5.0.5`) perché l'API tra le major v1/v2/v5 non è retro-compatibile

## [1.6.2] - 2026-05-17

### Fixed
- Orario notifiche push allineato a 10:00 ora italiana tutto l'anno: `pg_cron` non supporta timezone per-job, quindi lo schedule è stato spostato da `0 9 * * *` (UTC) a `0 8 * * *` (UTC) — durante l'ora legale CEST le notifiche arrivavano alle 11:00 anziché alle 10:00

### Security
- Opt-in anticipato al [Supabase Data API hardening](https://github.com/orgs/supabase/discussions/45329): revocati i default privileges su `public` schema. Le tabelle esistenti restano raggiungibili (grandfathered), ma ogni nuova tabella/funzione richiederà `GRANT` espliciti — allineamento al comportamento che Supabase applicherà di default a tutti i progetti il 30 ottobre 2026
- Aggiunto `CLAUDE.md` alla root con template obbligatorio (CREATE TABLE + RLS + GRANT) per future migrazioni, così da prevenire tabelle silenziosamente non esposte

## [1.6.1] - 2026-04-04

### Changed
- Layout mobile del form inserimento/modifica alimenti: accordion a due sezioni ("Dati alimento" e "Dettagli aggiuntivi") per eliminare lo scroll su smartphone. I campi obbligatori e la quantità sono visibili in un unico schermo; foto e note sono collassate in una sezione espandibile. I pulsanti d'azione restano sempre visibili
- Rimossa la descrizione ridondante sotto il titolo nei dialog di aggiunta e modifica alimento per recuperare spazio verticale su mobile
- Auto-apertura intelligente della sezione "Dati alimento" se la validazione trova un campo obbligatorio mancante
- Le sezioni accordion chiuse ora hanno uno sfondo sottile (`bg-muted`) per renderle più visibili, sia in light che dark mode

### Fixed
- La scansione barcode non sposta più il focus sulla sezione "Dettagli aggiuntivi" — la sezione principale resta aperta per permettere l'inserimento di data di scadenza e quantità
- Aggiornata la guida utente con il comportamento corretto dopo scansione barcode
- Corretto link rotto a DATABASE_SCHEMA.md nel README

### Security
- Patch vulnerabilità serialize-javascript (RCE) e flatted
- Patch vulnerabilità picomatch via npm override

### Removed
- Rimossi documenti di sviluppo interni dal repository pubblico (spostati in .gitignore)

## [1.6.0] - 2026-03-07

### Added
- Feedback aptico (vibrazione) sulle interazioni principali tramite libreria `web-haptics`
  - Swipe card: `nudge` al raggiungimento della soglia, `buzz` all'azione confermata
  - Crea/modifica alimento: `success`
  - Elimina alimento/account: `error` (warning tattile)
- Toggle feedback aptico nella pagina Impostazioni (nascosto su dispositivi non supportati)
- Supporto iOS Safari 17.4+ tramite workaround `<input type="checkbox" switch>` (la Vibration API non esiste su iOS)
- Preferenza utente in `localStorage` con cache in memoria per performance durante swipe
- Sezione "Supporto" nella pagina Impostazioni con link email per contattare lo sviluppatore (`mailto:support@entroapp.it`)

## [1.5.2] - 2026-03-01

### Fixed
- Query notifiche push: cibi senza `list_id` o `category_id` venivano esclusi silenziosamente dalle notifiche a causa di INNER JOIN nella funzione SQL — convertiti in LEFT JOIN
- Sincronizzazione subscription push: se il browser rigenera la subscription (es. iOS mensile) senza finestra aperta, l'endpoint veniva perso — aggiunta ri-registrazione automatica al caricamento dell'app
- Rate limiter notifiche: il contatore giornaliero veniva sovrascritto invece di essere incrementato in caso di esecuzioni multiple del cron

### Changed
- Estratti helper `restorePreviousLists()` e `onlineToast()` in `useFoods.ts` per ridurre duplicazione nei mutation hooks

## [1.5.1] - 2026-03-01

### Fixed
- Attivazione notifiche push offline: aggiunto controllo connessione prima del tentativo e rollback della subscription locale se la registrazione server fallisce, evitando stato inconsistente
- Documentazione: completata lista delle funzionalità non disponibili offline — aggiunte preferenze notifiche, gestione liste condivise/inviti, esportazione dati (USER_GUIDE e guida in-app)

## [1.5.0] - 2026-03-01

### Added
- Persistenza immagini offline: le foto scattate durante la creazione/modifica di un alimento offline vengono compresse e salvate in IndexedDB, mostrate in anteprima locale e caricate su Supabase Storage alla riconnessione

## [1.4.1] - 2026-03-01

### Changed
- Guida utente in-app: sezione "Utilizzo Offline" riscritta per distinguere tra app installata (cache persistente, offline completo, push su tutti i dispositivi) e browser mobile (limitazioni iOS Safari: cache cancellata dopo 7 giorni, no push)
- Guida rapida: voce "Installa app" aggiornata con benefici offline e nota su iPhone
- FAQ in-app: aggiunta domanda "Perché offline non vedo i miei dati su iPhone?"
- README: aggiunte funzionalità offline e push notifications, aggiornati tech stack, architettura e scelte tecniche; corretti link documentazione (rimossi riferimenti a docs/private/ non accessibili pubblicamente)
- USER_GUIDE.md: aggiunta sezione "Notifiche Scadenza", aggiornati vantaggi installazione PWA, riscritta sezione offline con distinzione PWA vs browser, aggiunte FAQ su notifiche e offline iPhone

## [1.4.0] - 2026-03-01

### Added
- Esperienza offline completa: cache persistente in IndexedDB e mutazioni offline con coda automatica
- Creazione, modifica, eliminazione e cambio stato alimenti funzionano offline con optimistic updates
- UUID generati client-side (`crypto.randomUUID()`) per inserimenti offline
- Le mutazioni in pausa vengono riprese automaticamente al ritorno della connessione
- Le mutazioni persistite sopravvivono al ricaricamento della pagina e vengono rieseguite all'avvio
- Banner offline migliorato: mostra il numero di modifiche in attesa e indicatore di sincronizzazione
- Pulizia automatica della cache IndexedDB al logout per prevenire leak di dati tra account

### Fixed
- Le foto degli alimenti ora sono visibili offline grazie alla normalizzazione delle cache key nel service worker (i token delle signed URL venivano trattati come chiavi uniche, impedendo il cache hit)

### Changed
- Migrazione da `QueryClientProvider` a `PersistQueryClientProvider` con `gcTime` di 24 ore
- Tutte le mutazioni food ora utilizzano `mutationKey` e optimistic updates consistenti
- Logica `mutationFn` centralizzata in `mutationDefaults.ts` (singola fonte di verità)
- Cache immagini Supabase Storage: aumentati limiti a 200 immagini e 7 giorni di retention

## [1.3.1] - 2026-03-01

### Security
- Aggiornamento `serialize-javascript` a 7.0.3 via override npm per vulnerabilità RCE (GHSA-5c6j-r48x-rmvq)

## [1.3.0] - 2026-02-28

### Added
- Push notifications per scadenze alimenti (Web Push API con VAPID)
- Service worker custom con handler push, notificationclick e pushsubscriptionchange
- Edge Functions: `register-push` (subscribe/unsubscribe) e `send-expiry-notifications` (cron giornaliero)
- Tabelle DB: `push_subscriptions` e `notification_preferences` con RLS
- Funzione DB `get_expiring_foods_for_notifications()` per il cron job
- Cron schedule pg_cron (ogni giorno alle 9:00 UTC)
- Impostazioni notifiche nella pagina Settings: toggle, intervalli scadenza, ore silenziose, max giornaliero
- Banner opt-in notifiche nella Dashboard (dismissibile, mostrato dopo 3+ alimenti)
- Navigazione automatica al click su notifica push
- Unsubscribe automatico al logout

### Fixed
- Sostituita libreria `web-push` (Node.js) con `@negrel/webpush` (Deno-nativo) per compatibilità Supabase Edge Functions
- Auth Edge Function cron: sostituito confronto con `SUPABASE_SERVICE_ROLE_KEY` con shared secret `CRON_SECRET` via Vault (compatibile con nuovo formato API key Supabase)
- Stato iniziale bottone notifiche calcolato in modo sincrono da `Notification.permission` per evitare blocco su "Caricamento..."
- Aggiunto timeout 10s a `navigator.serviceWorker.ready` in `subscribeToPush()` per evitare hang dopo cache clear
- Label bottone notifiche contestuali: "Attivazione..." / "Disattivazione..." invece del generico "Caricamento..."

### Changed
- vite-plugin-pwa: switch da `generateSW` a `injectManifest` per supporto push handler nel SW
- Runtime caching migrato da config Vite al service worker custom

## [1.2.0] - 2026-02-26

### Added
- Changelog completo del progetto con storico da v0.1.0
- Tag git e GitHub Releases per tutte le versioni

## [1.1.0] - 2026-02-26

### Added
- Torcia/flashlight nel barcode scanner per ambienti con poca luce
- Guida utente in-app con dialog di aiuto rapido e pagina guida completa
- SEO: robots.txt, sitemap, titoli dinamici per pagina, canonical URL, lazy loading immagini

### Fixed
- Le statistiche ora vengono calcolate sul dataset completo, stabili anche filtrando per stato

### Changed
- Lazy-load di FoodForm e heic2any — chunk della DashboardPage ridotto da 1416 KB a 46 KB
- Semplificazione codebase: deduplica auth helpers, rimosso try/catch ridondanti, pulizia utils
- Rimossi console.log di sviluppo residui

## [1.0.0] - 2026-02-19

Lancio pubblico di Entro su LinkedIn.

### Changed
- Migliorata UX di registrazione con requisiti password più robusti

### Security
- Fix persistenza sessione e vulnerabilità auto-login
- Pulizia selettiva dello storage al logout (preserva service worker e preferenze)
- Fix errore 400 alla cancellazione account

## [0.10.0] - 2026-02-01

### Added
- Dettagli tecnici espandibili nel dialog di cancellazione account
- UX dialog mobile migliorata con padding e layout bottoni responsive

### Fixed
- Cascade delete manuale nella funzione delete_user
- Gestione corretta delle liste eliminate in getUserList
- Eliminazione inviti ricevuti dall'utente alla cancellazione account
- Migliorato contrasto dark mode e allineamento liste su mobile
- Testo bianco sui bottoni di azione rossi in dark mode
- Spaziatura consistente tra bottoni di azione su mobile

## [0.9.0] - 2026-01-31

### Added
- Conformità GDPR (Art. 17, 20) con pagina impostazioni
- Esportazione dati completa con URL firmati per le immagini
- Funzione RPC delete_user per cancellazione account GDPR-compliant
- Bottone supporto Ko-fi con configurazione via variabile d'ambiente
- Integrazione documenti legali Aruba LegalBlink
- Navigazione migliorata: logo cliccabile, dashboard semplificata
- Licenza MIT

### Fixed
- Recovery real-time su mobile per iOS Safari e Android Chrome
- Risolto dipendenza circolare tra useRealtimeFoods e useFoods
- Prevenuto loop di riconnessione cancellando timeout pendenti
- Aggiunto reconnectTrigger per forzare re-setup subscription su iOS
- Refresh sessione dopo ripristino rete su iOS
- Prevenuto caching di index.html per evitare errori di caricamento chunk
- Layout pagine auth ristrutturato per prevenire sovrapposizione footer
- Aggiornamento lodash a 4.17.23 per vulnerabilità di sicurezza

## [0.8.0] - 2026-01-27

### Added
- Sincronizzazione real-time per gli alimenti
- UX Single List con flusso di conferma inviti

### Fixed
- Race condition RLS nella creazione lista personale alla conferma email
- Funzione PostgreSQL per creazione lista personale (risolve race condition RLS)
- Case sensitivity delle email nel flusso di accettazione inviti
- Robustezza del flusso di accettazione inviti, prevenuti stati bloccati
- Policy RLS DELETE per permettere l'uscita dalle liste condivise
- Invalidazione cache alimenti dopo accettazione inviti e uscita da liste
- Policy RLS corrette per prevenire visibilità dati tra liste diverse
- Prevenuto input di quantità negative nel form
- Migliorata visibilità icona date picker in dark mode
- Migliorato layout e leggibilità dei dialog di avviso

## [0.7.0] - 2026-01-24

### Added
- Funzionalità di reset password
- Toggle visibilità password
- Dominio personalizzato entroapp.it con Netlify e Resend

### Fixed
- Creazione lista personale spostata dal signup al primo login
- Gestione evento PASSWORD_RECOVERY per prevenire redirect indesiderati
- `force=false` nei redirect Netlify per non intercettare asset statici

## [0.6.0] - 2026-01-21

### Added
- Liste condivise con inviti via email
- Integrazione Resend per invio email di invito
- Codici invito brevi anonimi per condivisione mobile
- Prefill e blocco campo email per signup da invito
- Mostra nome del creatore invece del nome lista nei messaggi di invito
- Bottone di chiusura desktop per InstructionCard

### Fixed
- Auto-accettazione inviti dopo conferma email
- Accettazione inviti tramite pending_user_email
- Migliorata messaggistica toast durante il flusso inviti
- Consistenza dark mode per select nel FoodForm

## [0.5.0] - 2026-01-16

### Added
- Dark mode con toggle tema
- Accessibilità WCAG AA completa
- Campo nome completo per registrazione e saluto personalizzato

### Changed
- Code splitting e ottimizzazione bundle

### Fixed
- Errore bottone annidato in FoodFilters, migliorato stile stats cards
- Gestione errori migliorata per immagini mancanti nello storage
- Soppressi errori console "Auth session missing" al logout/refresh
- Fotocamera posteriore forzata per scanner barcode su iOS
- Prevenuta doppia estensione file e invii form duplicati

## [0.4.0] - 2026-01-14

### Added
- Supporto PWA con service worker e modalità offline
- Icona header aggiornata in stile PWA

## [0.3.0] - 2026-01-13

### Added
- Gesture di swipe per le card alimenti su mobile
- Card istruzioni per nuovi utenti con demo swipe
- Calendario WeekView con finestra scorrevole di 7 giorni

### Changed
- Sostituito html5-qrcode con @zxing/browser per compatibilità iOS/Android
- Hint animato al posto dei visual cues sulle card

### Fixed
- Calcolo dinamico qrbox basato sulle dimensioni video
- Risolto loop infinito scanner e problemi rilevamento fotocamera iPhone
- Stop scanner immediato dopo prima rilevazione barcode
- Debounce 500ms per prevenire spam callback ZXing
- Fuso orario locale per formattazione date calendario

## [0.2.0] - 2026-01-10

### Added
- Upload immagini con pattern upload-on-submit
- Supporto HEIC/HEIF per compatibilità foto iPhone
- Sistema filtri e ricerca completo
- Layout ottimizzato mobile-first
- Scanner barcode con integrazione Open Food Facts
- Configurazione deploy Netlify
- Bottoni separati fotocamera e galleria per Android 14+

### Fixed
- Date normalizzate a mezzanotte nel calcolo statistiche
- Video fotocamera non visibile su iPhone — forzato display con CSS inline
- Errori inizializzazione scanner su iOS Safari

## [0.1.0] - 2026-01-09

### Added
- Setup iniziale progetto con React, TypeScript e Supabase
- Setup database Supabase con migration e test connessione
- Sistema di autenticazione Supabase completo
- CRUD completo gestione alimenti con React Query

[Unreleased]: https://github.com/E-Lop/entro/compare/v1.25.15...HEAD
[1.25.15]: https://github.com/E-Lop/entro/compare/v1.25.14...v1.25.15
[1.25.14]: https://github.com/E-Lop/entro/compare/v1.25.13...v1.25.14
[1.25.13]: https://github.com/E-Lop/entro/compare/v1.25.12...v1.25.13
[1.25.12]: https://github.com/E-Lop/entro/compare/v1.25.11...v1.25.12
[1.25.11]: https://github.com/E-Lop/entro/compare/v1.25.10...v1.25.11
[1.25.10]: https://github.com/E-Lop/entro/compare/v1.25.9...v1.25.10
[1.25.9]: https://github.com/E-Lop/entro/compare/v1.25.8...v1.25.9
[1.25.8]: https://github.com/E-Lop/entro/compare/v1.25.7...v1.25.8
[1.25.7]: https://github.com/E-Lop/entro/compare/v1.25.6...v1.25.7
[1.25.6]: https://github.com/E-Lop/entro/compare/v1.25.5...v1.25.6
[1.25.5]: https://github.com/E-Lop/entro/compare/v1.25.4...v1.25.5
[1.25.4]: https://github.com/E-Lop/entro/compare/v1.25.3...v1.25.4
[1.25.3]: https://github.com/E-Lop/entro/compare/v1.25.2...v1.25.3
[1.25.2]: https://github.com/E-Lop/entro/compare/v1.25.1...v1.25.2
[1.25.1]: https://github.com/E-Lop/entro/compare/v1.25.0...v1.25.1
[1.25.0]: https://github.com/E-Lop/entro/compare/v1.24.11...v1.25.0
[1.24.11]: https://github.com/E-Lop/entro/compare/v1.24.10...v1.24.11
[1.24.10]: https://github.com/E-Lop/entro/compare/v1.24.9...v1.24.10
[1.24.9]: https://github.com/E-Lop/entro/compare/v1.24.8...v1.24.9
[1.24.8]: https://github.com/E-Lop/entro/compare/v1.24.7...v1.24.8
[1.24.7]: https://github.com/E-Lop/entro/compare/v1.24.6...v1.24.7
[1.24.6]: https://github.com/E-Lop/entro/compare/v1.24.5...v1.24.6
[1.24.5]: https://github.com/E-Lop/entro/compare/v1.24.4...v1.24.5
[1.24.4]: https://github.com/E-Lop/entro/compare/v1.24.3...v1.24.4
[1.24.3]: https://github.com/E-Lop/entro/compare/v1.24.2...v1.24.3
[1.24.2]: https://github.com/E-Lop/entro/compare/v1.24.1...v1.24.2
[1.24.1]: https://github.com/E-Lop/entro/compare/v1.24.0...v1.24.1
[1.24.0]: https://github.com/E-Lop/entro/compare/v1.23.0...v1.24.0
[1.23.0]: https://github.com/E-Lop/entro/compare/v1.22.5...v1.23.0
[1.22.5]: https://github.com/E-Lop/entro/compare/v1.22.4...v1.22.5
[1.22.4]: https://github.com/E-Lop/entro/compare/v1.22.3...v1.22.4
[1.22.3]: https://github.com/E-Lop/entro/compare/v1.22.2...v1.22.3
[1.22.2]: https://github.com/E-Lop/entro/compare/v1.22.1...v1.22.2
[1.22.1]: https://github.com/E-Lop/entro/compare/v1.22.0...v1.22.1
[1.22.0]: https://github.com/E-Lop/entro/compare/v1.21.1...v1.22.0
[1.21.1]: https://github.com/E-Lop/entro/compare/v1.21.0...v1.21.1
[1.21.0]: https://github.com/E-Lop/entro/compare/v1.20.4...v1.21.0
[1.20.4]: https://github.com/E-Lop/entro/compare/v1.20.3...v1.20.4
[1.20.3]: https://github.com/E-Lop/entro/compare/v1.20.2...v1.20.3
[1.20.2]: https://github.com/E-Lop/entro/compare/v1.20.1...v1.20.2
[1.20.1]: https://github.com/E-Lop/entro/compare/v1.20.0...v1.20.1
[1.20.0]: https://github.com/E-Lop/entro/compare/v1.19.9...v1.20.0
[1.19.9]: https://github.com/E-Lop/entro/compare/v1.19.8...v1.19.9
[1.19.8]: https://github.com/E-Lop/entro/compare/v1.19.7...v1.19.8
[1.19.7]: https://github.com/E-Lop/entro/compare/v1.19.6...v1.19.7
[1.19.6]: https://github.com/E-Lop/entro/compare/v1.19.5...v1.19.6
[1.19.5]: https://github.com/E-Lop/entro/compare/v1.19.4...v1.19.5
[1.19.4]: https://github.com/E-Lop/entro/compare/v1.19.3...v1.19.4
[1.19.3]: https://github.com/E-Lop/entro/compare/v1.19.2...v1.19.3
[1.19.2]: https://github.com/E-Lop/entro/compare/v1.19.1...v1.19.2
[1.19.1]: https://github.com/E-Lop/entro/compare/v1.19.0...v1.19.1
[1.19.0]: https://github.com/E-Lop/entro/compare/v1.18.0...v1.19.0
[1.18.0]: https://github.com/E-Lop/entro/compare/v1.17.6...v1.18.0
[1.17.6]: https://github.com/E-Lop/entro/compare/v1.17.5...v1.17.6
[1.17.5]: https://github.com/E-Lop/entro/compare/v1.17.4...v1.17.5
[1.17.4]: https://github.com/E-Lop/entro/compare/v1.17.3...v1.17.4
[1.17.3]: https://github.com/E-Lop/entro/compare/v1.17.2...v1.17.3
[1.17.2]: https://github.com/E-Lop/entro/compare/v1.17.1...v1.17.2
[1.17.1]: https://github.com/E-Lop/entro/compare/v1.17.0...v1.17.1
[1.17.0]: https://github.com/E-Lop/entro/compare/v1.16.0...v1.17.0
[1.16.0]: https://github.com/E-Lop/entro/compare/v1.15.13...v1.16.0
[1.15.13]: https://github.com/E-Lop/entro/compare/v1.15.12...v1.15.13
[1.15.12]: https://github.com/E-Lop/entro/compare/v1.15.11...v1.15.12
[1.15.11]: https://github.com/E-Lop/entro/compare/v1.15.10...v1.15.11
[1.15.10]: https://github.com/E-Lop/entro/compare/v1.15.9...v1.15.10
[1.15.9]: https://github.com/E-Lop/entro/compare/v1.15.8...v1.15.9
[1.15.8]: https://github.com/E-Lop/entro/compare/v1.15.7...v1.15.8
[1.15.7]: https://github.com/E-Lop/entro/compare/v1.15.6...v1.15.7
[1.15.6]: https://github.com/E-Lop/entro/compare/v1.15.5...v1.15.6
[1.15.5]: https://github.com/E-Lop/entro/compare/v1.15.4...v1.15.5
[1.15.4]: https://github.com/E-Lop/entro/compare/v1.15.3...v1.15.4
[1.15.3]: https://github.com/E-Lop/entro/compare/v1.15.2...v1.15.3
[1.15.2]: https://github.com/E-Lop/entro/compare/v1.15.1...v1.15.2
[1.15.1]: https://github.com/E-Lop/entro/compare/v1.15.0...v1.15.1
[1.15.0]: https://github.com/E-Lop/entro/compare/v1.14.4...v1.15.0
[1.14.4]: https://github.com/E-Lop/entro/compare/v1.14.3...v1.14.4
[1.14.3]: https://github.com/E-Lop/entro/compare/v1.14.2...v1.14.3
[1.14.2]: https://github.com/E-Lop/entro/compare/v1.14.1...v1.14.2
[1.14.1]: https://github.com/E-Lop/entro/compare/v1.14.0...v1.14.1
[1.14.0]: https://github.com/E-Lop/entro/compare/v1.13.0...v1.14.0
[1.13.0]: https://github.com/E-Lop/entro/compare/v1.12.32...v1.13.0
[1.12.32]: https://github.com/E-Lop/entro/compare/v1.12.31...v1.12.32
[1.12.31]: https://github.com/E-Lop/entro/compare/v1.12.30...v1.12.31
[1.12.30]: https://github.com/E-Lop/entro/compare/v1.12.29...v1.12.30
[1.12.29]: https://github.com/E-Lop/entro/compare/v1.12.28...v1.12.29
[1.12.28]: https://github.com/E-Lop/entro/compare/v1.12.27...v1.12.28
[1.12.27]: https://github.com/E-Lop/entro/compare/v1.12.26...v1.12.27
[1.12.26]: https://github.com/E-Lop/entro/compare/v1.12.25...v1.12.26
[1.12.25]: https://github.com/E-Lop/entro/compare/v1.12.24...v1.12.25
[1.12.24]: https://github.com/E-Lop/entro/compare/v1.12.23...v1.12.24
[1.12.23]: https://github.com/E-Lop/entro/compare/v1.12.22...v1.12.23
[1.12.22]: https://github.com/E-Lop/entro/compare/v1.12.21...v1.12.22
[1.12.21]: https://github.com/E-Lop/entro/compare/v1.12.20...v1.12.21
[1.12.20]: https://github.com/E-Lop/entro/compare/v1.12.19...v1.12.20
[1.12.19]: https://github.com/E-Lop/entro/compare/v1.12.18...v1.12.19
[1.12.18]: https://github.com/E-Lop/entro/compare/v1.12.17...v1.12.18
[1.12.17]: https://github.com/E-Lop/entro/compare/v1.12.16...v1.12.17
[1.12.16]: https://github.com/E-Lop/entro/compare/v1.12.15...v1.12.16
[1.12.15]: https://github.com/E-Lop/entro/compare/v1.12.14...v1.12.15
[1.12.14]: https://github.com/E-Lop/entro/compare/v1.12.13...v1.12.14
[1.12.13]: https://github.com/E-Lop/entro/compare/v1.12.12...v1.12.13
[1.12.12]: https://github.com/E-Lop/entro/compare/v1.12.11...v1.12.12
[1.12.11]: https://github.com/E-Lop/entro/compare/v1.12.10...v1.12.11
[1.12.10]: https://github.com/E-Lop/entro/compare/v1.12.9...v1.12.10
[1.12.9]: https://github.com/E-Lop/entro/compare/v1.12.8...v1.12.9
[1.12.8]: https://github.com/E-Lop/entro/compare/v1.12.7...v1.12.8
[1.12.7]: https://github.com/E-Lop/entro/compare/v1.12.6...v1.12.7
[1.12.6]: https://github.com/E-Lop/entro/compare/v1.12.5...v1.12.6
[1.12.5]: https://github.com/E-Lop/entro/compare/v1.12.4...v1.12.5
[1.12.4]: https://github.com/E-Lop/entro/compare/v1.12.3...v1.12.4
[1.12.3]: https://github.com/E-Lop/entro/compare/v1.12.2...v1.12.3
[1.12.2]: https://github.com/E-Lop/entro/compare/v1.12.1...v1.12.2
[1.12.1]: https://github.com/E-Lop/entro/compare/v1.12.0...v1.12.1
[1.12.0]: https://github.com/E-Lop/entro/compare/v1.11.15...v1.12.0
[1.11.15]: https://github.com/E-Lop/entro/compare/v1.11.14...v1.11.15
[1.11.14]: https://github.com/E-Lop/entro/compare/v1.11.13...v1.11.14
[1.11.13]: https://github.com/E-Lop/entro/compare/v1.11.12...v1.11.13
[1.11.12]: https://github.com/E-Lop/entro/compare/v1.11.11...v1.11.12
[1.11.11]: https://github.com/E-Lop/entro/compare/v1.11.10...v1.11.11
[1.11.10]: https://github.com/E-Lop/entro/compare/v1.11.9...v1.11.10
[1.11.9]: https://github.com/E-Lop/entro/compare/v1.11.8...v1.11.9
[1.11.8]: https://github.com/E-Lop/entro/compare/v1.11.7...v1.11.8
[1.11.7]: https://github.com/E-Lop/entro/compare/v1.11.6...v1.11.7
[1.11.6]: https://github.com/E-Lop/entro/compare/v1.11.5...v1.11.6
[1.11.5]: https://github.com/E-Lop/entro/compare/v1.11.4...v1.11.5
[1.11.4]: https://github.com/E-Lop/entro/compare/v1.11.3...v1.11.4
[1.11.3]: https://github.com/E-Lop/entro/compare/v1.11.2...v1.11.3
[1.11.2]: https://github.com/E-Lop/entro/compare/v1.11.1...v1.11.2
[1.11.1]: https://github.com/E-Lop/entro/compare/v1.11.0...v1.11.1
[1.11.0]: https://github.com/E-Lop/entro/compare/v1.10.7...v1.11.0
[1.10.7]: https://github.com/E-Lop/entro/compare/v1.10.6...v1.10.7
[1.10.6]: https://github.com/E-Lop/entro/compare/v1.10.5...v1.10.6
[1.10.5]: https://github.com/E-Lop/entro/compare/v1.10.4...v1.10.5
[1.10.4]: https://github.com/E-Lop/entro/compare/v1.10.3...v1.10.4
[1.10.3]: https://github.com/E-Lop/entro/compare/v1.10.2...v1.10.3
[1.10.2]: https://github.com/E-Lop/entro/compare/v1.10.1...v1.10.2
[1.10.1]: https://github.com/E-Lop/entro/compare/v1.10.0...v1.10.1
[1.10.0]: https://github.com/E-Lop/entro/compare/v1.9.0...v1.10.0
[1.9.0]: https://github.com/E-Lop/entro/compare/v1.8.0...v1.9.0
[1.8.0]: https://github.com/E-Lop/entro/compare/v1.7.5...v1.8.0
[1.7.5]: https://github.com/E-Lop/entro/compare/v1.7.4...v1.7.5
[1.7.4]: https://github.com/E-Lop/entro/compare/v1.7.3...v1.7.4
[1.7.3]: https://github.com/E-Lop/entro/compare/v1.7.2...v1.7.3
[1.7.2]: https://github.com/E-Lop/entro/compare/v1.7.1...v1.7.2
[1.7.1]: https://github.com/E-Lop/entro/compare/v1.7.0...v1.7.1
[1.7.0]: https://github.com/E-Lop/entro/compare/v1.6.3...v1.7.0
[1.6.3]: https://github.com/E-Lop/entro/compare/v1.6.2...v1.6.3
[1.6.2]: https://github.com/E-Lop/entro/compare/v1.6.1...v1.6.2
[1.6.1]: https://github.com/E-Lop/entro/compare/v1.6.0...v1.6.1
[1.6.0]: https://github.com/E-Lop/entro/compare/v1.5.2...v1.6.0
[1.5.2]: https://github.com/E-Lop/entro/compare/v1.5.1...v1.5.2
[1.5.1]: https://github.com/E-Lop/entro/compare/v1.5.0...v1.5.1
[1.5.0]: https://github.com/E-Lop/entro/compare/v1.4.1...v1.5.0
[1.4.1]: https://github.com/E-Lop/entro/compare/v1.4.0...v1.4.1
[1.4.0]: https://github.com/E-Lop/entro/compare/v1.3.1...v1.4.0
[1.3.1]: https://github.com/E-Lop/entro/compare/v1.3.0...v1.3.1
[1.3.0]: https://github.com/E-Lop/entro/compare/v1.2.0...v1.3.0
[1.2.0]: https://github.com/E-Lop/entro/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/E-Lop/entro/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/E-Lop/entro/compare/v0.10.0...v1.0.0
[0.10.0]: https://github.com/E-Lop/entro/compare/v0.9.0...v0.10.0
[0.9.0]: https://github.com/E-Lop/entro/compare/v0.8.0...v0.9.0
[0.8.0]: https://github.com/E-Lop/entro/compare/v0.7.0...v0.8.0
[0.7.0]: https://github.com/E-Lop/entro/compare/v0.6.0...v0.7.0
[0.6.0]: https://github.com/E-Lop/entro/compare/v0.5.0...v0.6.0
[0.5.0]: https://github.com/E-Lop/entro/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/E-Lop/entro/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/E-Lop/entro/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/E-Lop/entro/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/E-Lop/entro/releases/tag/v0.1.0
