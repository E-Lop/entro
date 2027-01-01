import { useCallback, useEffect, useState } from 'react'
import { SwipeableCardContext } from './swipeableCardContext'

const SCROLL_GESTURES = ['touchmove', 'wheel', 'keydown'] as const
const SCROLL_KEYS = ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ']

/**
 * Coordina le card apribili (editor rapido di quantità) di una lista:
 * - **una sola aperta per volta** (aprirne un'altra chiude la precedente);
 * - **chiusura allo scroll verticale** della lista, se lo fa l'utente.
 *
 * I listener usano `capture: true` su `window`, così intercettano lo scroll di
 * qualsiasi contenitore annidato senza bisogno di passare un ref.
 *
 * L'evento `scroll` non dice chi ha mosso la pagina, e aprire una card la muove per
 * portare l'editor nello schermo (#339). Conta quindi solo lo scroll che arriva dopo un
 * gesto fatto a card aperta: un dito che si muove, la rotella o un tasto che scorre.
 * I tasti premuti nel campo della quantità non contano: se la tastiera del telefono copre il campo è il
 * browser a scorrere, e l'editor si chiuderebbe alla prima cifra.
 */
export function SwipeableCardProvider({ children }: { children: React.ReactNode }) {
  const [openId, setOpenId] = useState<string | null>(null)

  const open = useCallback((id: string) => setOpenId(id), [])
  // React salta il re-render se lo stato non cambia (Object.is(null, null)), quindi
  // chiudere quando è già chiuso è a costo zero: nessun guard sul valore precedente.
  const close = useCallback(() => setOpenId(null), [])

  useEffect(() => {
    if (openId == null) return
    let userMoved = false
    const onGesture = (event: Event) => {
      if (event instanceof KeyboardEvent) {
        if (event.target instanceof HTMLInputElement || !SCROLL_KEYS.includes(event.key)) return
      }
      userMoved = true
    }
    const onScroll = () => {
      if (userMoved) close()
    }
    const opts: AddEventListenerOptions = { capture: true, passive: true }
    for (const gesture of SCROLL_GESTURES) window.addEventListener(gesture, onGesture, opts)
    window.addEventListener('scroll', onScroll, opts)
    return () => {
      for (const gesture of SCROLL_GESTURES) window.removeEventListener(gesture, onGesture, opts)
      window.removeEventListener('scroll', onScroll, opts)
    }
  }, [openId, close])

  return (
    <SwipeableCardContext.Provider value={{ openId, open, close }}>
      {children}
    </SwipeableCardContext.Provider>
  )
}
