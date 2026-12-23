import { afterAll } from 'vitest'
import { makeLocalStorage } from './localStorage'

// Install a working `localStorage` global for every test file. Node 25+ defines a
// built-in experimental `localStorage` accessor that returns `undefined` without
// `--localstorage-file`, and because the global already "exists" the jsdom
// environment doesn't install a usable one over it (vitest#8757, closed as an
// upstream Node behaviour). `defineProperty` reliably replaces whatever shape the
// built-in takes across Node versions; tests that need isolation call `.clear()`.
Object.defineProperty(globalThis, 'localStorage', {
  value: makeLocalStorage(),
  writable: true,
  configurable: true,
})

// Quando un dialog si smonta, FocusScope di Radix programma un `setTimeout(0)`. Se
// scatta dopo che Vitest ha tolto jsdom, manda il `CustomEvent` di Node a un elemento
// di jsdom, e la corsa fallisce con tutti i test verdi (#323). I ganci "after" girano
// in ordine inverso, quindi questo è l'ultimo. `setTimeout` si legge qui perché un
// file può lasciare attivi i timer finti.
const realSetTimeout = globalThis.setTimeout
if (typeof window !== 'undefined') {
  afterAll(() => new Promise<void>((resolve) => realSetTimeout(resolve, 0)))
}
