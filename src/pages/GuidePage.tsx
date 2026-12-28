import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  Plus,
  ScanBarcode,
  Pencil,
  Trash2,
  Palette,
  Search,
  Calendar,
  Users,
  Share2,
  Bell,
  Smartphone,
  WifiOff,
  CircleHelp,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { useDocumentMeta } from '../hooks/useDocumentMeta'

export function GuidePage() {
  useDocumentMeta('Guida')

  return (
    <div className="max-w-4xl mx-auto space-y-sections">
      <Button asChild variant="ghost" className="min-h-[44px] -ml-2 gap-inner">
        <Link to="/">
          <ArrowLeft className="h-4 w-4" />
          Torna alla dashboard
        </Link>
      </Button>

      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Guida utente</h1>
        <p className="text-muted-foreground mt-2">
          Tutto quello che serve per usare entro al meglio
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle as="h2" className="flex items-center gap-inner">
            <Plus className="h-5 w-5 text-muted-foreground" />
            Aggiungere alimenti
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-blocks">
          <div>
            <h3 className="font-medium mb-2">Inserimento manuale</h3>
            <ol className="list-decimal list-inside space-y-inner text-sm text-muted-foreground">
              <li>Tocca il pulsante per aggiungere un alimento: su smartphone è il <strong className="text-foreground">pulsante verde tondo in basso a destra</strong>, su computer il pulsante <strong className="text-foreground">"+ Alimento"</strong> in alto a destra</li>
              <li>Compila i dati nella sezione <strong className="text-foreground">"Dati alimento"</strong>: nome, categoria, posizione, scadenza e quantità</li>
              <li>Per aggiungere foto o note, tocca <strong className="text-foreground">"Dettagli aggiuntivi"</strong></li>
              <li>Premi <strong className="text-foreground">"Aggiungi alimento"</strong></li>
            </ol>
            <p className="text-sm text-muted-foreground mt-2">
              Quando scegli la categoria, la posizione si compila da sola: Latticini va in frigo, Surgelati in freezer, Pane e Pasta in dispensa.
              Se la posizione l'hai già scelta tu, la categoria non la cambia. Vale per gli alimenti nuovi: in modifica la posizione resta quella salvata.
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              Se chiudi il modulo dopo averci scritto qualcosa, o dopo una scansione che l'ha compilato, l'app chiede <strong className="text-foreground">"Scartare le modifiche?"</strong>.
              <strong className="text-foreground"> "Annulla"</strong> ti riporta al modulo com'era, <strong className="text-foreground">"Scarta"</strong> lo chiude e perde quello che hai scritto.
            </p>
          </div>
          <div>
            <h3 className="font-medium mb-2 flex items-center gap-inner">
              <ScanBarcode className="h-4 w-4" />
              Scansione barcode
            </h3>
            <ol className="list-decimal list-inside space-y-inner text-sm text-muted-foreground">
              <li>Apri il modulo con il pulsante tondo <strong className="text-foreground">+</strong> (su computer <strong className="text-foreground">"+ Alimento"</strong>)</li>
              <li>Premi <strong className="text-foreground">"Scansiona Barcode"</strong></li>
              <li>Inquadra il codice a barre con la fotocamera</li>
              <li>L'app compila i campi ancora vuoti: nome, categoria, la quantità se è scritta sulla confezione, e nelle note la marca. La posizione, che parte da Frigo, segue la categoria compilata, a meno che tu non l'abbia già scelta</li>
              <li>Aggiungi la data di scadenza, che il codice a barre non contiene, e salva</li>
            </ol>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle as="h2" className="flex items-center gap-inner">
            <Pencil className="h-5 w-5 text-muted-foreground" />
            Gestire gli alimenti
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-blocks">
          <div>
            <h3 className="font-medium mb-2">Modificare la quantità (veloce)</h3>
            <ul className="list-disc list-inside space-y-inner text-sm text-muted-foreground">
              <li><strong className="text-foreground">Mobile:</strong> swipe verso destra sulla card: si apre l'editor rapido con i pulsanti <strong className="text-foreground">−</strong> e <strong className="text-foreground">+</strong> (o tocca il numero per digitarlo). Resta uno spicchio della card a destra per richiuderla; scorrendo la lista si chiude da sola. Con vibrazione dove supportata</li>
              <li><strong className="text-foreground">Desktop:</strong> clicca il pulsante "Modifica" e cambia la quantità nel modulo</li>
            </ul>
          </div>
          <div>
            <h3 className="font-medium mb-2">Modificare tutto il resto</h3>
            <ul className="list-disc list-inside space-y-inner text-sm text-muted-foreground">
              <li><strong className="text-foreground">Mobile:</strong> nell'editor rapido tocca <strong className="text-foreground">"Modifica completa"</strong> per aprire il modulo (nome, scadenza, unità, categoria, foto…), oppure usa il menu <strong className="text-foreground">⋮</strong> della card e scegli <strong className="text-foreground">"Modifica"</strong></li>
              <li><strong className="text-foreground">Desktop:</strong> clicca il pulsante "Modifica"</li>
            </ul>
          </div>
          <div>
            <h3 className="font-medium mb-2 flex items-center gap-inner">
              <Trash2 className="h-4 w-4" />
              Eliminare
            </h3>
            <ul className="list-disc list-inside space-y-inner text-sm text-muted-foreground">
              <li><strong className="text-foreground">Mobile:</strong> swipe verso sinistra sulla card, oppure menu <strong className="text-foreground">⋮</strong> e <strong className="text-foreground">"Elimina"</strong></li>
              <li><strong className="text-foreground">Desktop:</strong> clicca il pulsante "Elimina"</li>
            </ul>
            <p className="text-sm text-muted-foreground mt-2">
              L'app chiede <strong className="text-foreground">"Com'è finita?"</strong> e propone tre risposte:
            </p>
            <ul className="list-disc list-inside space-y-inner text-sm text-muted-foreground mt-1">
              <li><strong className="text-foreground">"L'ho consumato"</strong>: l'hai mangiato o usato</li>
              <li><strong className="text-foreground">"L'ho buttato"</strong>: è finito nella spazzatura</li>
              <li><strong className="text-foreground">"Toglilo e basta"</strong>: l'avevi inserito per sbaglio, e non conta né come consumato né come buttato</li>
            </ul>
            <p className="text-sm text-muted-foreground mt-2">
              In tutti e tre i casi l'alimento esce dalla lista e la sua foto viene cancellata: la foto non si recupera.
              <strong className="text-foreground"> "Annulla"</strong> lascia tutto com'era.
            </p>
          </div>
          <div>
            <h3 className="font-medium mb-2">Il menu ⋮ su telefono</h3>
            <p className="text-sm text-muted-foreground">
              Sotto i 640 px di larghezza le card non hanno i pulsanti in basso: al loro posto c'è <strong className="text-foreground">⋮</strong> in alto a destra,
              con <strong className="text-foreground">"Modifica"</strong> ed <strong className="text-foreground">"Elimina"</strong>. Fa le stesse cose degli swipe.
              Con VoiceOver o TalkBack è la strada da usare, perché gli swipe sulla card non sono raggiungibili da uno screen reader.
            </p>
          </div>
          <div>
            <h3 className="font-medium mb-2 flex items-center gap-inner">
              <Palette className="h-4 w-4" />
              Stato di scadenza
            </h3>
            <p className="text-sm text-muted-foreground mb-3">
              Ogni alimento mostra un'etichetta con il colore e il testo dello stato, così lo riconosci
              a colpo d'occhio anche senza distinguere i colori:
            </p>
            <ul className="space-y-inner text-sm">
              <li className="flex items-center gap-inner">
                <span className="inline-flex shrink-0 items-center rounded-md border border-success/30 bg-success/10 px-2 py-0.5 text-xs font-medium text-success">
                  10 giorni
                </span>
                <span className="text-muted-foreground">Manca più di una settimana alla scadenza</span>
              </li>
              <li className="flex items-center gap-inner">
                <span className="inline-flex shrink-0 items-center rounded-md border border-warning/30 bg-warning/10 px-2 py-0.5 text-xs font-medium text-warning">
                  3 giorni
                </span>
                <span className="text-muted-foreground">Scade entro 7 giorni: consumalo presto</span>
              </li>
              <li className="flex items-center gap-inner">
                <span className="inline-flex shrink-0 items-center rounded-md border border-transparent bg-destructive px-2 py-0.5 text-xs font-medium text-destructive-foreground">
                  Scade oggi
                </span>
                <span className="text-muted-foreground">Scade in giornata</span>
              </li>
              <li className="flex items-center gap-inner">
                <span className="inline-flex shrink-0 items-center rounded-md border border-transparent bg-destructive px-2 py-0.5 text-xs font-medium text-destructive-foreground">
                  Scaduto
                </span>
                <span className="text-muted-foreground">La data di scadenza è già passata</span>
              </li>
            </ul>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle as="h2" className="flex items-center gap-inner">
            <Search className="h-5 w-5 text-muted-foreground" />
            Filtri e ricerca
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-blocks">
          <div>
            <h3 className="font-medium mb-2">Usare i filtri</h3>
            <ol className="list-decimal list-inside space-y-inner text-sm text-muted-foreground">
              <li>Premi <strong className="text-foreground">"Filtri e Ricerca"</strong> per espandere</li>
              <li>Filtra per categoria (es. Latticini), posizione (es. Frigo) o scadenza: <strong className="text-foreground">"Non scaduti"</strong>, <strong className="text-foreground">"In scadenza (7gg)"</strong> o <strong className="text-foreground">"Scaduti"</strong></li>
              <li>Usa la barra di ricerca per cercare per nome</li>
            </ol>
            <p className="text-sm text-muted-foreground mt-2">
              Con almeno un filtro attivo compare <strong className="text-foreground">"Cancella"</strong>, che li toglie tutti insieme.
            </p>
          </div>
          <div>
            <h3 className="font-medium mb-2">Ordinare la lista</h3>
            <p className="text-sm text-muted-foreground">
              Nello stesso pannello, <strong className="text-foreground">"Ordina per"</strong> mette gli alimenti in ordine di scadenza (prima i prossimi o prima i lontani),
              di nome (A-Z o Z-A) o di data di aggiunta (prima i recenti o prima i vecchi). Si parte dalla scadenza più vicina.
            </p>
          </div>
          <div>
            <h3 className="font-medium mb-2">Filtri rapidi</h3>
            <p className="text-sm text-muted-foreground">
              Tocca le card statistiche in alto per filtrare rapidamente:
              {' '}<strong className="text-foreground">"Totali"</strong>,
              {' '}<strong className="text-foreground">"In scadenza"</strong> (entro 7 giorni),
              {' '}<strong className="text-foreground">"Scaduti"</strong>.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle as="h2" className="flex items-center gap-inner">
            <Calendar className="h-5 w-5 text-muted-foreground" />
            Vista calendario
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-inner text-sm text-muted-foreground">
          <p>Premi <strong className="text-foreground">"Calendario"</strong> (accanto a "Lista") per vedere le scadenze come agenda della settimana.</p>
          <ul className="list-disc list-inside space-y-inner">
            <li>I giorni sono in ordine dall'alto: <strong className="text-foreground">"Oggi"</strong>, <strong className="text-foreground">"Domani"</strong>, poi il resto della settimana. Scorri in verticale per vederli tutti.</li>
            <li>Ogni giorno mostra <strong className="text-foreground">quanti alimenti scadono</strong> e con quale urgenza (oggi in rosso, i giorni successivi in ambra).</li>
            <li>I giorni senza scadenze restano visibili come riga "nessuna scadenza", così vedi a colpo d'occhio dove si concentrano.</li>
            <li>Tocca un alimento (o selezionalo da tastiera) per modificarlo.</li>
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle as="h2" className="flex items-center gap-inner">
            <Users className="h-5 w-5 text-muted-foreground" />
            Condividere la lista
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-blocks">
          <div>
            <h3 className="font-medium mb-2 flex items-center gap-inner">
              <Share2 className="h-4 w-4" />
              Invitare qualcuno
            </h3>
            <ol className="list-decimal list-inside space-y-inner text-sm text-muted-foreground">
              <li>Apri il menu utente in alto a destra e scegli <strong className="text-foreground">"Inviti"</strong></li>
              <li>Seleziona <strong className="text-foreground">"Crea invito"</strong></li>
              <li>Premi <strong className="text-foreground">"Genera codice invito"</strong>: ricevi un codice di 6 caratteri e il link che lo contiene</li>
              <li>Mandali con <strong className="text-foreground">"Condividi"</strong> (WhatsApp, Telegram, SMS, email…) o copia il codice con <strong className="text-foreground">"Copia"</strong></li>
            </ol>
          </div>
          <div>
            <h3 className="font-medium mb-2">Accettare un invito</h3>
            <ul className="list-disc list-inside space-y-inner text-sm text-muted-foreground">
              <li><strong className="text-foreground">Hai già un account:</strong> apri il link ricevuto (es. entroapp.it/join/ABC123) e premi <strong className="text-foreground">"Unisciti"</strong>. Oppure dal menu utente scegli <strong className="text-foreground">"Inviti"</strong> → <strong className="text-foreground">"Accetta invito"</strong>, scrivi il codice e premi <strong className="text-foreground">"Continua"</strong></li>
              <li><strong className="text-foreground">Non hai un account:</strong> il link apre la registrazione con il codice già inserito. Senza link, nella registrazione premi <strong className="text-foreground">"Ho un codice invito"</strong>, scrivi il codice e premi <strong className="text-foreground">"Verifica"</strong>. Dopo la conferma dell'email sei già nella lista di chi ti ha invitato</li>
            </ul>
          </div>
          <div>
            <h3 className="font-medium mb-2">Se hai già una lista</h3>
            <p className="text-sm text-muted-foreground mb-1">
              Si appartiene a una lista sola. Accettando un invito lasci quella in cui sei, e l'app te lo dice prima di farlo:
            </p>
            <ul className="list-disc list-inside space-y-inner text-sm text-muted-foreground">
              <li><strong className="text-foreground">Se eri l'unico membro</strong>, la tua lista viene eliminata insieme ai suoi alimenti. L'avviso dice quanti sono</li>
              <li><strong className="text-foreground">Se la lista era condivisa</strong>, ne esci e gli alimenti restano agli altri membri</li>
            </ul>
            <p className="text-sm text-muted-foreground mt-1">
              Per procedere premi <strong className="text-foreground">"Conferma e unisciti"</strong>. Non si torna indietro.
            </p>
          </div>
          <div>
            <h3 className="font-medium mb-2">Abbandonare una lista condivisa</h3>
            <p className="text-sm text-muted-foreground">
              Dal menu utente scegli <strong className="text-foreground">"Inviti"</strong> → <strong className="text-foreground">"Abbandona lista condivisa"</strong>, poi <strong className="text-foreground">"Abbandona lista"</strong>.
              La voce c'è solo se sei in una lista con altri. Ti ritrovi con una lista personale vuota; gli altri membri tengono la lista e i suoi alimenti.
              Per rientrare serve un nuovo invito.
            </p>
          </div>
          <div>
            <h3 className="font-medium mb-2">Togliere un membro dalla lista</h3>
            <p className="text-sm text-muted-foreground">
              Chi ha creato la lista vede, in fondo al menu <strong className="text-foreground">"Inviti"</strong>, l'elenco <strong className="text-foreground">"Membri della lista"</strong>, con <strong className="text-foreground">"Togli"</strong> accanto a ogni nome.
              Se chi l'ha creata non ne fa più parte, l'elenco lo vede il membro entrato da più tempo. Gli altri membri non lo vedono.
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              Prima di togliere, l'app chiede conferma e dice cosa succede:
            </p>
            <ul className="list-disc list-inside space-y-inner text-sm text-muted-foreground mt-2">
              <li>gli alimenti che quella persona ha inserito restano nella lista, con le loro foto;</li>
              <li>lei riparte da una lista personale vuota, e non vede più la lista condivisa;</li>
              <li>gli inviti ancora attivi della lista smettono di funzionare, di chiunque siano.</li>
            </ul>
            <p className="text-sm text-muted-foreground mt-2">
              Chi è stato tolto lo legge alla prossima apertura dell'app, o tornando sull'app se l'aveva aperta: <strong className="text-foreground">"Non fai più parte della lista condivisa. I tuoi alimenti sono rimasti lì."</strong>{' '}
              L'avviso non dice chi l'ha tolto. Può rientrare con un invito nuovo.
            </p>
          </div>
          <div>
            <h3 className="font-medium mb-2">Come funziona</h3>
            <ul className="list-disc list-inside space-y-inner text-sm text-muted-foreground">
              <li>Tutti i membri vedono gli stessi alimenti in tempo reale</li>
              <li>Ognuno può aggiungere, modificare ed eliminare alimenti</li>
              <li>Le modifiche sono sincronizzate immediatamente</li>
            </ul>
          </div>
          <div>
            <h3 className="font-medium mb-2">Domande frequenti</h3>
            <ul className="list-disc list-inside space-y-inner text-sm text-muted-foreground">
              <li>Ogni codice vale una volta sola: per invitare più persone, generane uno per ciascuna</li>
              <li>I codici scadono dopo 7 giorni. Un codice non ancora usato si può revocare: in <strong className="text-foreground">"Crea invito"</strong>, sotto <strong className="text-foreground">"I tuoi inviti attivi"</strong>, premi <strong className="text-foreground">"Revoca"</strong>. Chi è già entrato resta nella lista</li>
              <li>Il codice non è legato a un'email: entra chi lo usa per primo. Mandalo solo a persone di cui ti fidi</li>
              <li>Non c'è ancora un elenco dei membri, e non si può togliere qualcuno dalla lista</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle as="h2" className="flex items-center gap-inner">
            <Bell className="h-5 w-5 text-muted-foreground" />
            Notifiche di scadenza
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-blocks">
          <div>
            <h3 className="font-medium mb-2">Attivare le notifiche</h3>
            <ol className="list-decimal list-inside space-y-inner text-sm text-muted-foreground">
              <li>Vai in <strong className="text-foreground">Impostazioni</strong> (icona utente in alto a destra)</li>
              <li>Nella sezione <strong className="text-foreground">Notifiche</strong>, premi <strong className="text-foreground">"Attiva"</strong></li>
              <li>Consenti le notifiche quando il browser lo chiede</li>
            </ol>
          </div>
          <div>
            <h3 className="font-medium mb-2">Personalizzare gli avvisi</h3>
            <ul className="list-disc list-inside space-y-inner text-sm text-muted-foreground">
              <li><strong className="text-foreground">Quando avvisarti:</strong> scegli quanti giorni prima della scadenza ricevere l'avviso (7, 3, 2, 1 giorni prima o il giorno stesso)</li>
            </ul>
          </div>
          <div>
            <h3 className="font-medium mb-2">Quando arrivano</h3>
            <p className="text-sm text-muted-foreground">
              Le notifiche vengono inviate una volta al giorno, alle 10:00 d'estate e alle 9:00 d'inverno (ora italiana). Riceverai un unico avviso
              che raggruppa tutti gli alimenti in scadenza secondo le tue preferenze.
            </p>
          </div>
          <div>
            <h3 className="font-medium mb-2">Note importanti</h3>
            <ul className="list-disc list-inside space-y-inner text-sm text-muted-foreground">
              <li><strong className="text-foreground">iPhone:</strong> le notifiche push funzionano solo con l'app installata sulla schermata Home, non dal browser Safari</li>
              <li><strong className="text-foreground">Ogni dispositivo va attivato separatamente:</strong> se usi entro su più dispositivi, attiva le notifiche su ognuno</li>
              <li>Le notifiche funzionano anche quando il browser è chiuso</li>
              <li>Per disattivarle, premi "Disattiva" nelle impostazioni</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle as="h2" className="flex items-center gap-inner">
            <ScanBarcode className="h-5 w-5 text-muted-foreground" />
            Scansione barcode
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-blocks">
          <div>
            <h3 className="font-medium mb-2">Come funziona</h3>
            <ol className="list-decimal list-inside space-y-inner text-sm text-muted-foreground">
              <li>La scansione legge il codice a barre del prodotto</li>
              <li>Cerca le informazioni su Open Food Facts (database pubblico)</li>
              <li>Compila solo i campi vuoti: quello che hai scritto tu resta, anche se l'hai scritto durante la ricerca</li>
              <li>Scrive il nome e la categoria. La posizione segue la categoria, come nell'inserimento manuale, a meno che tu non l'abbia già scelta</li>
              <li>Se la confezione dichiara un peso o un volume (es. 500 g), compila anche la quantità</li>
              <li>Nelle note scrive la marca e le categorie di Open Food Facts; puoi cancellarle o cambiarle prima di salvare</li>
              <li>Se scansioni un altro prodotto, i dati del primo che non hai cambiato si svuotano subito, e arrivano quelli del secondo. Se il secondo non si trova o la ricerca non riesce, quei campi restano vuoti</li>
            </ol>
          </div>
          <div>
            <h3 className="font-medium mb-2">Limiti</h3>
            <ul className="list-disc list-inside space-y-inner text-sm text-muted-foreground">
              <li>Non legge la data di scadenza: va inserita manualmente</li>
              <li>Non tutti i prodotti sono nel database</li>
              <li>Serve buona illuminazione e il barcode deve essere ben inquadrato</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle as="h2" className="flex items-center gap-inner">
            <Smartphone className="h-5 w-5 text-muted-foreground" />
            Feedback aptico
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-inner text-sm text-muted-foreground">
          <p>
            Dove il browser sa far vibrare il telefono (Android), entro vibra quando uno swipe arriva alla soglia,
            quando salvi un alimento e quando lo togli dalla lista. Su iPhone e su computer il browser non lo permette.
          </p>
          <p>
            Per spegnerlo o riaccenderlo vai in <strong className="text-foreground">Impostazioni</strong>, sezione <strong className="text-foreground">"Feedback aptico"</strong>.
            La sezione c'è solo sui dispositivi che vibrano.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle as="h2" className="flex items-center gap-inner">
            <Smartphone className="h-5 w-5 text-muted-foreground" />
            Installare l'app
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-blocks">
          <div>
            <h3 className="font-medium mb-2">iPhone (Safari)</h3>
            <ol className="list-decimal list-inside space-y-inner text-sm text-muted-foreground">
              <li>Apri entroapp.it in Safari</li>
              <li>Tocca l'icona Condividi (quadrato con freccia verso l'alto)</li>
              <li>Seleziona <strong className="text-foreground">"Aggiungi alla schermata Home"</strong></li>
            </ol>
          </div>
          <div>
            <h3 className="font-medium mb-2">Android (Chrome)</h3>
            <ol className="list-decimal list-inside space-y-inner text-sm text-muted-foreground">
              <li>Apri entroapp.it in Chrome</li>
              <li>Tocca i tre puntini in alto a destra</li>
              <li>Seleziona <strong className="text-foreground">"Installa app"</strong> o "Aggiungi a schermata Home"</li>
            </ol>
          </div>
          <div>
            <h3 className="font-medium mb-2">Computer (Chrome/Edge)</h3>
            <ol className="list-decimal list-inside space-y-inner text-sm text-muted-foreground">
              <li>Apri il sito nel browser</li>
              <li>Cerca l'icona di installazione nella barra degli indirizzi</li>
              <li>Clicca e conferma "Installa"</li>
            </ol>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle as="h2" className="flex items-center gap-inner">
            <WifiOff className="h-5 w-5 text-muted-foreground" />
            Utilizzo offline
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-blocks text-sm text-muted-foreground">
          <p>Entro funziona anche senza connessione internet, ma l'esperienza varia in base a come usi l'app.</p>

          <div>
            <h3 className="font-medium mb-2 text-foreground/80 flex items-center gap-inner">
              <Smartphone className="h-4 w-4" />
              Con l'app installata (consigliato)
            </h3>
            <p className="mb-1">Installando entro sulla schermata Home hai l'esperienza offline migliore:</p>
            <ul className="list-disc list-inside space-y-inner">
              <li>I tuoi dati restano in cache <strong className="text-foreground">senza limiti di tempo</strong></li>
              <li>Puoi aggiungere, modificare ed eliminare alimenti anche offline</li>
              <li>Le modifiche vengono sincronizzate automaticamente quando torni online</li>
              <li>Le notifiche push funzionano su tutti i dispositivi, incluso iPhone</li>
            </ul>
          </div>

          <div>
            <h3 className="font-medium mb-2 text-foreground/80">Da browser mobile (senza installare)</h3>
            <ul className="list-disc list-inside space-y-inner">
              <li>
                <strong className="text-foreground">Android (Chrome):</strong> l'offline funziona come con l'app installata, incluse le notifiche push
              </li>
              <li>
                <strong className="text-foreground">iPhone (Safari):</strong> puoi consultare i dati in cache, ma con limitazioni importanti:
                <ul className="list-disc list-inside ml-5 mt-1 space-y-inner">
                  <li>Safari cancella i dati salvati dopo <strong className="text-foreground">7 giorni di non utilizzo</strong></li>
                  <li>Le notifiche push <strong className="text-foreground">non funzionano</strong> da Safari</li>
                  <li>Le modifiche offline potrebbero non essere salvate in modo affidabile</li>
                </ul>
              </li>
            </ul>
          </div>

          <div className="rounded-lg border border-success/30 bg-success/10 p-3">
            <p className="text-foreground/80 font-medium text-xs">
              Per la migliore esperienza offline, installa l'app sulla schermata Home. Su iPhone è particolarmente importante per evitare la perdita dei dati in cache e abilitare le notifiche.
            </p>
          </div>

          <div>
            <h3 className="font-medium mb-2 text-foreground/80">Cosa funziona sempre offline</h3>
            <ul className="list-disc list-inside space-y-inner">
              <li>Visualizzare alimenti, scadenze, filtri e calendario</li>
              <li>Aggiungere, modificare ed eliminare alimenti, anche più di uno di seguito</li>
              <li>Scattare o scegliere una foto, in un alimento nuovo o in uno che stai modificando: resta sul dispositivo e si carica quando torna la rete</li>
              <li>Uscire con <strong className="text-foreground">"Disconnetti"</strong>: esci da questo dispositivo, gli altri su cui hai fatto l'accesso restano collegati</li>
            </ul>
            <p className="mt-2">
              Un alimento che ha già una modifica in attesa non si può modificare né togliere di nuovo finché quella non arriva al server: il dialogo lo dice.
            </p>
          </div>

          <div>
            <h3 className="font-medium mb-2 text-foreground/80">Non disponibile offline</h3>
            <ul className="list-disc list-inside space-y-inner">
              <li>Attivazione notifiche push (richiede registrazione sul server)</li>
              <li>Modifica preferenze notifiche (quando avvisarti)</li>
              <li>Gestione liste condivise e inviti (creare, accettare, abbandonare, togliere un membro)</li>
              <li>Esportazione dati</li>
              <li>Scansione barcode (richiede connessione a Open Food Facts)</li>
              <li>Accesso: per entrare serve la rete</li>
            </ul>
          </div>

          <div>
            <h3 className="font-medium mb-2 text-foreground/80">Quando torni online</h3>
            <ul className="list-disc list-inside space-y-inner">
              <li>Offline in cima alla pagina c'è un banner ambra, <strong className="text-foreground">"Sei offline"</strong>, con il numero di modifiche in attesa</li>
              <li>Quando torna la rete le modifiche partono da sole, nell'ordine in cui le hai fatte, e il banner diventa verde con <strong className="text-foreground">"Sincronizzazione in corso..."</strong></li>
              <li>Finito l'invio il banner sparisce</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle as="h2" className="flex items-center gap-inner">
            <CircleHelp className="h-5 w-5 text-muted-foreground" />
            Domande frequenti
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-blocks">
          <div>
            <h3 className="font-medium mb-1">Come cambio la mia password?</h3>
            <p className="text-sm text-muted-foreground">
              Dal menu utente premi "Disconnetti", poi nella pagina di accesso clicca "Password dimenticata?": ricevi un'email con il link per sceglierne una nuova.
            </p>
          </div>
          <div>
            <h3 className="font-medium mb-1">Ho perso il telefono: come chiudo entro lì sopra?</h3>
            <p className="text-sm text-muted-foreground">
              Da un altro dispositivo in cui sei dentro, apri le Impostazioni e premi "Esci dagli altri dispositivi". Il telefono perso esce entro un'ora al massimo; su quello che stai usando resti dentro. Se non hai un altro dispositivo, cambia la password dalla pagina di accesso con "Password dimenticata?": chiude l'accesso ovunque.
            </p>
          </div>
          <div>
            <h3 className="font-medium mb-1">I miei dati sono al sicuro?</h3>
            <p className="text-sm text-muted-foreground">
              Sì. I dati sono salvati su server sicuri, accessibili solo con il tuo account. Le immagini sono protette con URL temporanei.
            </p>
          </div>
          <div>
            <h3 className="font-medium mb-1">Perché il barcode non riconosce il mio prodotto?</h3>
            <p className="text-sm text-muted-foreground">
              Il database Open Food Facts è mantenuto dalla comunità. Alcuni prodotti locali o nuovi potrebbero non essere presenti. Puoi inserire l'alimento manualmente.
            </p>
          </div>
          <div>
            <h3 className="font-medium mb-1">Cosa succede se la foto non si carica?</h3>
            <p className="text-sm text-muted-foreground">
              Compare "La foto non è stata caricata. Riprova." e il modulo resta aperto, con la foto ancora dentro: l'alimento non è stato salvato.
              Premi di nuovo il pulsante di salvataggio, oppure togli la foto e salva senza.
            </p>
          </div>
          <div>
            <h3 className="font-medium mb-1">Perché non ricevo le notifiche su iPhone?</h3>
            <p className="text-sm text-muted-foreground">
              Su iPhone le notifiche push funzionano solo se hai installato l'app sulla schermata Home.
              Apri entroapp.it in Safari, tocca Condividi e poi "Aggiungi alla schermata Home". Dopo l'installazione, attiva le notifiche dalle impostazioni dell'app.
            </p>
          </div>
          <div>
            <h3 className="font-medium mb-1">Perché offline non vedo i miei dati su iPhone?</h3>
            <p className="text-sm text-muted-foreground">
              Se usi entro da Safari senza installarlo, iOS cancella i dati in cache dopo 7 giorni di non utilizzo.
              Installa l'app sulla schermata Home per avere i dati sempre disponibili offline.
            </p>
          </div>
          <div>
            <h3 className="font-medium mb-1">Come disinstallo l'app?</h3>
            <p className="text-sm text-muted-foreground">
              Su iPhone/Android: tieni premuta l'icona e seleziona "Elimina". Su computer: impostazioni di Chrome &gt; App &gt; Gestisci &gt; Disinstalla.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default GuidePage
