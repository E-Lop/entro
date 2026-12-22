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

// Radix's FocusScope schedules a `setTimeout(0)` when a dialog unmounts. If it fires
// after Vitest has removed jsdom, it dispatches Node's `CustomEvent` on a jsdom
// element, and the run fails with every test green (#323). "after" hooks run in
// reverse order, so this one is the last. `setTimeout` is read here because a file
// may leave fake timers on.
const realSetTimeout = globalThis.setTimeout
if (typeof window !== 'undefined') {
  afterAll(() => new Promise<void>((resolve) => realSetTimeout(resolve, 0)))
}
