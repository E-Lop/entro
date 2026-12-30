// @vitest-environment jsdom
/**
 * Lo scanner legge solo i codici dei prodotti (#330).
 *
 * Il lettore di ZXing è quello vero, con la configurazione che l'hook gli
 * passa: qui sono finti solo la fotocamera e l'involucro che la guida. Le
 * immagini si generano, barra per barra.
 */
import { act, cleanup, renderHook } from '@testing-library/react'
import {
  BarcodeFormat,
  BinaryBitmap,
  Code128Reader,
  type DecodeHintType,
  HybridBinarizer,
  MultiFormatReader,
  QRCodeWriter,
  RGBLuminanceSource,
} from '@zxing/library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useBarcodeScanner } from '@/hooks/useBarcodeScanner'

type Hints = Map<DecodeHintType, unknown> | undefined
const { readerHints } = vi.hoisted(() => ({ readerHints: [] as unknown[] }))

vi.mock('@zxing/browser', () => ({
  BrowserMultiFormatReader: class {
    constructor(hints: unknown) {
      readerHints.push(hints)
    }
    decodeFromVideoDevice = async () => ({ stop: vi.fn() })
  },
  BrowserCodeReader: { releaseAllStreams: vi.fn(), cleanVideoSource: vi.fn() },
}))

/** Le cifre EAN/UPC: L a sinistra, R è il suo negativo, G è R letta al contrario. */
const L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011']
const R = L.map((bars) => bars.replace(/[01]/g, (bar) => (bar === '1' ? '0' : '1')))
const G = R.map((bars) => [...bars].reverse().join(''))

/** Nell'EAN-13 la prima cifra non ha barre: la dice l'alternanza di L e G. */
const EAN13_PARITY = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL']
/** Nell'UPC-E l'alternanza dice la cifra di controllo. */
const UPCE_PARITY = ['GGGLLL', 'GGLGLL', 'GGLLGL', 'GGLLLG', 'GLGGLL', 'GLLGGL', 'GLLLGG', 'GLGLGL', 'GLGLLG', 'GLLGLG']

const digits = (code: string, parity: string) =>
  [...code].map((digit, i) => ({ L, G, R })[parity[i] as 'L' | 'G' | 'R'][Number(digit)]).join('')

const ean13 = (code: string) =>
  `101${digits(code.slice(1, 7), EAN13_PARITY[Number(code[0])])}01010${digits(code.slice(7), 'RRRRRR')}101`
const ean8 = (code: string) => `101${digits(code.slice(0, 4), 'LLLL')}01010${digits(code.slice(4), 'RRRR')}101`
const upcE = (code: string) => `101${digits(code.slice(1, 7), UPCE_PARITY[Number(code[7])])}010101`

/** Le larghezze del Code 128, dalla libreria: per i tipi il campo è privato. */
const { CODE_PATTERNS } = Code128Reader as unknown as { CODE_PATTERNS: Int32Array[] }

function code128(text: string) {
  const START_B = 104
  const STOP = 106
  const values = [START_B, ...[...text].map((char) => char.charCodeAt(0) - 32)]
  const checksum = values.reduce((sum, value, i) => sum + value * Math.max(i, 1), 0) % 103
  return [...values, checksum, STOP]
    .map((value) => Array.from(CODE_PATTERNS[value], (width, i) => (i % 2 ? '0' : '1').repeat(width)).join(''))
    .join('')
}

/** Barre larghe tre pixel, con il margine bianco che i lettori pretendono. */
function linear(bars: string): boolean[][] {
  const quiet = '0'.repeat(20)
  const row = [...`${quiet}${bars}${quiet}`].flatMap((bar) => Array<boolean>(3).fill(bar === '1'))
  return Array<boolean[]>(100).fill(row)
}

function qr(text: string): boolean[][] {
  const matrix = new QRCodeWriter().encode(text, BarcodeFormat.QR_CODE, 240, 240, new Map())
  return Array.from({ length: 240 }, (_, y) => Array.from({ length: 240 }, (_, x) => matrix.get(x, y)))
}

function decode(image: boolean[][], hints: Hints): string | null {
  const pixels = Uint8ClampedArray.from(image.flat(), (black) => (black ? 0 : 255))
  const source = new RGBLuminanceSource(pixels, image[0].length, image.length)
  try {
    return new MultiFormatReader().decode(new BinaryBitmap(new HybridBinarizer(source)), hints as never).getText()
  } catch {
    return null
  }
}

async function scannerHints(): Promise<Hints> {
  const { result } = renderHook(() => useBarcodeScanner())
  const video = document.createElement('video')
  video.id = result.current.elementId
  document.body.append(video)
  await act(() => result.current.startScanning())
  expect(result.current.error).toBeNull()
  expect(readerHints).toHaveLength(1)
  return readerHints[0] as Hints
}

describe('useBarcodeScanner — i codici che legge', () => {
  beforeEach(() => {
    readerHints.length = 0
    // jsdom non ha la fotocamera, e l'hook si ferma se non la trova.
    Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia: vi.fn() }, configurable: true })
  })
  afterEach(() => {
    cleanup()
    document.body.replaceChildren()
    Reflect.deleteProperty(navigator, 'mediaDevices')
  })

  it.each([
    ['EAN-13', ean13('8076800195057'), '8076800195057'],
    ['EAN-8', ean8('80177173'), '80177173'],
    ['UPC-A', ean13('0049000042566'), '049000042566'],
  ])('legge un %s', async (_, bars, text) => {
    expect(decode(linear(bars), await scannerHints())).toBe(text)
  })

  it.each([
    ['EAN-13', ean13('8076800195058')],
    ['EAN-8', ean8('80177174')],
    ['UPC-A', ean13('0049000042567')],
  ])('non legge un %s con la cifra di controllo sbagliata', async (_, bars) => {
    expect(decode(linear(bars), await scannerHints())).toBeNull()
  })

  // La 0.21.3 di `@zxing/library` non legge nessun UPC-E: `decodeMiddle` del suo
  // lettore restituisce un numero, e chi lo chiama si aspetta un oggetto
  // (zxing-js/library#576). Il formato resta nell'elenco: quando la libreria si
  // corregge questo test diventa rosso, e si toglie `.fails`.
  it.fails('legge un UPC-E', async () => {
    expect(decode(linear(upcE('04252614')), await scannerHints())).toBe('04252614')
  })

  it.each([
    ['un QR con un link', () => qr('https://example.com/promo?id=1')],
    ['un Code 128 con un lotto', () => linear(code128('LOTTO-2026/12'))],
    ['un Code 128 di 13 cifre', () => linear(code128('8076800195057'))],
  ])('non legge %s', async (_, image) => {
    // Senza configurazione si legge: l'immagine è valida, e a scartarla è l'hook.
    expect(decode(image(), undefined)).not.toBeNull()
    expect(decode(image(), await scannerHints())).toBeNull()
  })
})
