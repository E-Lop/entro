import { useEffect, useRef, useState } from 'react'
import { Edit } from 'lucide-react'
import { onlineManager } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Button } from '../ui/button'
import { QuantityStepper } from './QuantityStepper'
import { useUpdateFood } from '@/hooks/useFoods'
import { triggerHaptic } from '@/lib/haptics'
import { parseQuantityDraft } from '@/lib/quantity'
import type { Food } from '@/lib/foods'

interface QuickQuantityEditorProps {
  food: Food
  /**
   * Apre la modale di modifica completa (comportamento swipe→destra precedente).
   * Se la cache non ha ancora l'ultima scrittura partita da qui, l'alimento arriva
   * con quella quantità: un form aperto col valore vecchio lo riscriverebbe (#338).
   */
  onOpenFullEdit: (food: Food) => void
}

/** Attende l'ultimo tap prima di persistere, per coalescere i tap rapidi su +/−. */
const PERSIST_DEBOUNCE_MS = 600

/** Una quantità scelta qui. `savedAt` è l'`updated_at` della riga salvata, e manca finché il server non risponde. */
type OwnQuantity = { quantity: number; savedAt?: string | null }

/**
 * Se la quantità scelta qui vale ancora più di quella in cache: non è salvata, o la
 * riga in cache è più vecchia di quella salvata. Una rilettura può riportare la cache
 * indietro, un altro dispositivo può portarla avanti (#348).
 */
function isAhead(own: OwnQuantity | null, food: Food): own is OwnQuantity {
  return own != null && (own.savedAt == null || Date.parse(food.updated_at ?? '') < Date.parse(own.savedAt))
}

/**
 * QuickQuantityEditor — faccia "quantità" mostrata quando la card è agganciata aperta.
 *
 * Auto-save ottimistico: ogni tap aggiorna il valore locale e programma la persistenza
 * con debounce; alla chiusura (unmount) la modifica pendente viene subito salvata via
 * `useUpdateFood` (optimistic update + coda offline già gestiti nel hook), compreso il
 * numero che si sta ancora scrivendo. Cambia solo il numero; l'unità si modifica in
 * "Modifica completa".
 *
 * Senza modifiche mostra la quantità dell'alimento, che viene dalla cache. Ci torna
 * anche quando un salvataggio fallisce, così card ed editor dicono lo stesso numero
 * e riscriverlo lo salva (#342), e quando la cache ha una riga più recente di quella
 * salvata da qui (#348).
 */
export function QuickQuantityEditor({ food, onOpenFullEdit }: QuickQuantityEditorProps) {
  const updateMutation = useUpdateFood()
  const unit = food.quantity_unit

  // La quantità cambiata da qui; `null` finché vale quella dell'alimento.
  const [edited, setEdited] = useState<OwnQuantity | null>(null)
  const isEdited = isAhead(edited, food)
  // La quantità che c'era alla prima modifica: tornarci vuol dire non aver cambiato niente.
  // È `null` quando non c'è una modifica, e da quando parte una scrittura.
  const startRef = useRef<number | null>(null)
  // La modifica non ancora salvata, in attesa della pausa.
  const pendingRef = useRef<number | null>(null)
  // Il testo che si sta scrivendo, non ancora confermato: vince su `pendingRef`.
  const draftRef = useRef<string | null>(null)
  const foodRef = useRef(food)
  // L'ultima scrittura partita da qui, se non è fallita.
  const sentRef = useRef<OwnQuantity | null>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const offlineNotifiedRef = useRef(false)

  const discardEdit = () => {
    setEdited(null)
    startRef.current = null
    pendingRef.current = null
  }

  const persist = (next: number | null) => {
    pendingRef.current = null
    const sent = isAhead(sentRef.current, foodRef.current) ? sentRef.current : null
    if (next == null) return
    if (next === (sent ?? foodRef.current).quantity || next === startRef.current) {
      // Il numero è già quello salvato, o in viaggio: non è più una modifica in sospeso.
      if (sent) setEdited(sent)
      else discardEdit()
      return
    }
    sentRef.current = { quantity: next }
    startRef.current = null
    // Con più scritture di fila queste callback scattano solo per l'ultima.
    updateMutation.mutate(
      { id: food.id, data: { quantity: next } },
      {
        onSuccess: (saved) => {
          sentRef.current = { quantity: next, savedAt: (saved as Food).updated_at }
          if (pendingRef.current == null) setEdited(sentRef.current)
        },
        onError: () => {
          sentRef.current = null
          // Una modifica fatta nel frattempo resta, e si salva da sola.
          if (pendingRef.current == null) setEdited(null)
        },
      },
    )
    if (!onlineManager.isOnline() && !offlineNotifiedRef.current) {
      offlineNotifiedRef.current = true
      toast.info('Modifica salvata offline. Verrà sincronizzata quando torni online.')
    }
  }

  const handleChange = (next: number) => {
    triggerHaptic('nudge')
    clearTimeout(timerRef.current)
    if (!isEdited) startRef.current = food.quantity
    // Tornati al punto di partenza senza aver salvato niente: non è una modifica.
    if (next === startRef.current) return discardEdit()
    setEdited({ quantity: next })
    pendingRef.current = next
    timerRef.current = setTimeout(() => persist(next), PERSIST_DEBOUNCE_MS)
  }

  // La chiusura legge l'alimento di adesso, che può cambiare da un altro dispositivo.
  useEffect(() => {
    foodRef.current = food
  }, [food])

  /** Salva subito la modifica in sospeso, compreso il numero che si sta scrivendo. */
  const flush = () => {
    clearTimeout(timerRef.current)
    const typed = draftRef.current == null ? null : parseQuantityDraft(draftRef.current, foodRef.current.quantity_unit)
    persist(typed ?? pendingRef.current)
  }

  // Flush della modifica pendente alla chiusura della card (l'editor viene smontato).
  // Non si conta sul `blur` del campo: se l'editor si smonta mentre si scrive non
  // arriva allo stepper, in Chromium come in WebKit (#338).
  useEffect(() => {
    return flush
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const openFullEdit = () => {
    flush()
    const sent = sentRef.current
    onOpenFullEdit(isAhead(sent, food) ? { ...food, quantity: sent.quantity } : food)
  }

  return (
    <div className="flex h-full flex-col items-center justify-center gap-inner bg-card px-4 py-3">
      <p className="max-w-full truncate text-sm font-medium text-foreground">{food.name}</p>

      <QuantityStepper
        value={isEdited ? edited.quantity : food.quantity}
        unit={unit}
        onChange={handleChange}
        onDraftChange={(draft) => {
          draftRef.current = draft
        }}
      />

      <Button variant="outline" size="sm" className="gap-inner" onClick={openFullEdit}>
        <Edit className="h-4 w-4" aria-hidden="true" />
        Modifica completa
      </Button>
    </div>
  )
}
