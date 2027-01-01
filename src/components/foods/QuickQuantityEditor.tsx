import { useEffect, useRef, useState } from 'react'
import { Edit } from 'lucide-react'
import { onlineManager } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Button } from '../ui/button'
import { QuantityStepper } from './QuantityStepper'
import { useUpdateFood } from '@/hooks/useFoods'
import { triggerHaptic } from '@/lib/haptics'
import type { Food } from '@/lib/foods'

interface QuickQuantityEditorProps {
  food: Food
  /**
   * Apre la modale di modifica completa (comportamento swipe→destra precedente).
   * Se una scrittura partita da qui non è ancora confermata, l'alimento arriva con
   * quella quantità: un form aperto col valore vecchio lo riscriverebbe (#338).
   */
  onOpenFullEdit: (food: Food) => void
}

/** Attende l'ultimo tap prima di persistere, per coalescere i tap rapidi su +/−. */
const PERSIST_DEBOUNCE_MS = 600

/**
 * QuickQuantityEditor — faccia "quantità" mostrata quando la card è agganciata aperta.
 *
 * Auto-save ottimistico: ogni tap aggiorna il valore locale e programma la persistenza
 * con debounce; alla chiusura (unmount) la modifica pendente viene subito salvata via
 * `useUpdateFood` (optimistic update + coda offline già gestiti nel hook), compreso il
 * numero che si sta ancora scrivendo. Cambia solo il numero; l'unità si modifica in
 * "Modifica completa".
 */
export function QuickQuantityEditor({ food, onOpenFullEdit }: QuickQuantityEditorProps) {
  const updateMutation = useUpdateFood()
  const unit = food.quantity_unit

  const [value, setValue] = useState<number | null>(food.quantity)
  const pendingRef = useRef<number | null>(food.quantity)
  // La quantità che si sta scrivendo, non ancora confermata: vince su `pendingRef`.
  const draftRef = useRef<number | null>(null)
  const lastPersistedRef = useRef<number | null>(food.quantity)
  // L'ultima scrittura partita da qui, finché la cache può non averla; `null` se
  // vale la cache, che riceve anche le quantità cambiate da altri dispositivi.
  const sentRef = useRef<{ quantity: number; saved: boolean } | null>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const offlineNotifiedRef = useRef(false)

  const persist = (next: number | null) => {
    if (next == null || next === lastPersistedRef.current) return
    lastPersistedRef.current = next
    const sent = { quantity: next, saved: false }
    sentRef.current = sent
    // Con più scritture di fila queste callback scattano solo per l'ultima.
    updateMutation.mutate(
      { id: food.id, data: { quantity: next } },
      {
        onSuccess: () => {
          sent.saved = true
        },
        onError: () => {
          sentRef.current = null
        },
      },
    )
    if (!onlineManager.isOnline() && !offlineNotifiedRef.current) {
      offlineNotifiedRef.current = true
      toast.info('Modifica salvata offline. Verrà sincronizzata quando torni online.')
    }
  }

  const handleChange = (next: number) => {
    setValue(next)
    pendingRef.current = next
    triggerHaptic('nudge')
    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => persist(next), PERSIST_DEBOUNCE_MS)
  }

  // Prima dell'esito la cache può tornare indietro: la rilettura che segue una
  // scrittura non ha ancora quella dopo. Il primo aggiornamento dopo l'esito vale.
  useEffect(() => {
    if (sentRef.current?.saved) sentRef.current = null
  }, [food])

  /** Salva subito la modifica in sospeso, compreso il numero che si sta scrivendo. */
  const flush = () => {
    clearTimeout(timerRef.current)
    persist(draftRef.current ?? pendingRef.current)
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
    onOpenFullEdit(sent ? { ...food, quantity: sent.quantity } : food)
  }

  return (
    <div className="flex h-full flex-col items-center justify-center gap-inner bg-card px-4 py-3">
      <p className="max-w-full truncate text-sm font-medium text-foreground">{food.name}</p>

      <QuantityStepper
        value={value}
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
