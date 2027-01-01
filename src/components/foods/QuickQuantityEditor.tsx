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
   * Se c'è una modifica che la cache non ha ancora, l'alimento arriva con la
   * quantità nuova: un form aperto col valore vecchio lo riscriverebbe (#338).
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
  // La modifica fatta qui che la cache non ha ancora; `null` se non ce n'è.
  const pendingRef = useRef<number | null>(null)
  // La quantità che si sta scrivendo, non ancora confermata: vince su `pendingRef`.
  const draftRef = useRef<number | null>(null)
  const lastPersistedRef = useRef<number | null>(food.quantity)
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const offlineNotifiedRef = useRef(false)

  const persist = (next: number | null) => {
    if (next == null || next === lastPersistedRef.current) return
    lastPersistedRef.current = next
    updateMutation.mutate({ id: food.id, data: { quantity: next } })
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

  // Arrivata in cache, la modifica non è più in sospeso: da qui in poi vale la cache,
  // che può ricevere una quantità cambiata da un altro dispositivo.
  useEffect(() => {
    if (food.quantity === pendingRef.current) pendingRef.current = null
  }, [food.quantity])

  /** Salva subito la modifica in sospeso e la restituisce; `null` se non ce n'è. */
  const flush = () => {
    clearTimeout(timerRef.current)
    const latest = draftRef.current ?? pendingRef.current
    persist(latest)
    return latest
  }

  // Flush della modifica pendente alla chiusura della card (l'editor viene smontato).
  // Non si conta sul `blur` del campo: se l'editor si smonta mentre si scrive non
  // arriva allo stepper, in Chromium come in WebKit (#338).
  useEffect(() => {
    return () => {
      flush()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const openFullEdit = () => {
    const quantity = flush()
    onOpenFullEdit(quantity == null ? food : { ...food, quantity })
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
