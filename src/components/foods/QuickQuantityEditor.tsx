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
  // Il testo che si sta scrivendo, non ancora confermato: vince su `pendingRef`.
  const draftRef = useRef<string | null>(null)
  const unitRef = useRef(unit)
  const lastPersistedRef = useRef<number | null>(food.quantity)
  // L'ultima scrittura partita da qui. `savedAt` è l'`updated_at` della riga salvata,
  // e manca finché il server non risponde.
  const sentRef = useRef<{ quantity: number; savedAt?: string | null } | null>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const offlineNotifiedRef = useRef(false)

  const persist = (next: number | null) => {
    if (next == null || next === lastPersistedRef.current) return
    lastPersistedRef.current = next
    sentRef.current = { quantity: next }
    // Con più scritture di fila queste callback scattano solo per l'ultima.
    updateMutation.mutate(
      { id: food.id, data: { quantity: next } },
      {
        onSuccess: (saved) => {
          sentRef.current = { quantity: next, savedAt: (saved as Food).updated_at }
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

  // La chiusura legge l'unità di adesso, che può cambiare da un altro dispositivo.
  useEffect(() => {
    unitRef.current = unit
  }, [unit])

  /** Salva subito la modifica in sospeso, compreso il numero che si sta scrivendo. */
  const flush = () => {
    clearTimeout(timerRef.current)
    const typed = draftRef.current == null ? null : parseQuantityDraft(draftRef.current, unitRef.current)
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
    // Fra la riga salvata da qui e quella in cache vale la più recente: una rilettura
    // può riportare la cache indietro, un altro dispositivo può portarla avanti.
    const isCacheBehind =
      sent != null && (sent.savedAt == null || Date.parse(food.updated_at ?? '') < Date.parse(sent.savedAt))
    onOpenFullEdit(isCacheBehind ? { ...food, quantity: sent.quantity } : food)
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
