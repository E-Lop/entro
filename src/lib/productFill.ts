import type { QuantityUnit, StorageLocation } from './validations/food.schemas'
import type { MappedProductData } from '@/types/openfoodfacts.types'
import { storageLocationForCategory } from './foodDefaults'

/**
 * Quali campi del form scrive una ricerca su Open Food Facts.
 *
 * È dominio: la stessa scansione deve lasciare gli stessi dati sui due client.
 * Le regole sono in `docs/specs/04-barcode.md` di entro-mobile, «Le regole di
 * dominio», e questa funzione è gemella: le due copie le confronta un guardiano.
 */

/** I campi che una ricerca può scrivere. La data non c'è, e non è una svista. */
export interface FillValues {
  name: string
  category_id: string
  /** `null` finché non c'è un luogo: nell'app nativa il form parte così. */
  storage_location: StorageLocation | null
  quantity: number | null
  quantity_unit: QuantityUnit | null
  notes: string | null
}

export interface ProductFillInput {
  /** I valori del form **quando arriva la risposta**, non quando parte la ricerca. */
  current: FillValues
  /** Ciò che ha scritto la ricerca precedente: `written` del giro prima. */
  previous: Partial<FillValues>
  /** Il luogo con cui il form nasce: vuoto nell'app, «Frigo» nella PWA. */
  initialStorage: StorageLocation | null
  /** Se l'utente ha toccato il controllo del luogo, almeno una volta. */
  storageTouched: boolean
  /** Il prodotto, o `null` se è assente o se la ricerca è fallita. */
  product: MappedProductData | null
  /** Il luogo predefinito della categoria di `product`. */
  suggestedStorage: StorageLocation | null
}

export interface ProductFillResult {
  /** I soli campi da cambiare nel form. */
  changes: Partial<FillValues>
  /** Ciò che nel form viene da questa ricerca: serve al giro successivo. */
  written: Partial<FillValues>
}

const isBlank = (text: string | null) => !text?.trim()

/**
 * Se un campo ha ancora il valore che ci ha messo la ricerca.
 *
 * Quantità e unità sono un campo solo: chi cambia l'unità ha deciso anche del
 * numero.
 */
function isStillWritten(
  field: 'name' | 'category_id' | 'quantity' | 'notes',
  current: FillValues,
  written: Partial<FillValues>
): boolean {
  if (written[field] === undefined || written[field] !== current[field]) return false
  return field !== 'quantity' || written.quantity_unit === current.quantity_unit
}

/**
 * Se nel form resta almeno un dato del prodotto, cioè se serve l'attribuzione.
 *
 * Il nome e le note riempiti dalla ricerca contano se non sono vuoti, anche riscritti:
 * Open Food Facts la chiede anche per le opere derivate. Una quantità o una categoria
 * diversa da quella trovata è invece una scelta dell'utente.
 */
export function hasProductData(current: FillValues, written: Partial<FillValues>): boolean {
  return (
    (['name', 'notes'] as const).some(
      (field) => written[field] !== undefined && !isBlank(current[field])
    ) ||
    (['category_id', 'quantity'] as const).some((field) => isStillWritten(field, current, written))
  )
}

/**
 * Prima si toglie ciò che ha scritto la ricerca precedente e che l'utente non
 * ha cambiato, poi si riempie ciò che è vuoto.
 *
 * Il primo passo vale anche senza prodotto: il codice che si salva è l'ultimo,
 * e tenere i dati di quello di prima darebbe una riga con due prodotti dentro.
 */
export function productFill({
  current,
  previous,
  initialStorage,
  storageTouched,
  product,
  suggestedStorage,
}: ProductFillInput): ProductFillResult {
  const next: FillValues = { ...current }

  if (isStillWritten('name', current, previous)) next.name = ''
  if (isStillWritten('notes', current, previous)) next.notes = null
  if (isStillWritten('quantity', current, previous)) {
    next.quantity = null
    next.quantity_unit = null
  } else if (
    // Il numero l'ha tolto l'utente: l'unità che lo accompagnava non resta sola.
    current.quantity === null &&
    previous.quantity_unit &&
    current.quantity_unit === previous.quantity_unit
  ) {
    next.quantity_unit = null
  }
  if (isStillWritten('category_id', current, previous)) {
    next.category_id = ''
    if (!storageTouched) next.storage_location = initialStorage
  }

  const written: Partial<FillValues> = {}

  if (product) {
    if (isBlank(next.name) && !isBlank(product.name)) written.name = product.name
    if (isBlank(next.notes) && product.notes) written.notes = product.notes
    if (next.quantity === null && product.quantity !== undefined) {
      written.quantity = product.quantity
      written.quantity_unit = product.quantity_unit ?? null
    }
    if (!next.category_id && product.category_id) {
      written.category_id = product.category_id
      next.storage_location = storageLocationForCategory(
        suggestedStorage ? { default_storage: suggestedStorage } : null,
        { current: next.storage_location, touched: storageTouched, isCreate: true }
      )
    }
    Object.assign(next, written)
  }

  const changes = Object.fromEntries(
    Object.entries(next).filter(([field, value]) => value !== current[field as keyof FillValues])
  ) as Partial<FillValues>

  return { changes, written }
}
