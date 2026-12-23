import { useState, type RefObject } from 'react'
import type { UseFormReturn } from 'react-hook-form'
import type { Category } from '@/lib/foods'
import { fetchProductByBarcode, mapProductToFormData } from '@/lib/openfoodfacts'
import { productFill, type FillValues } from '@/lib/productFill'
import { logError } from '@/lib/safeLog'
import {
  storageLocationEnum,
  type FoodFormData,
  type StorageLocation,
} from '@/lib/validations/food.schemas'
import type { MappedProductData } from '@/types/openfoodfacts.types'

/** Il luogo con cui il form nasce, e a cui torna se la categoria si svuota. */
export const INITIAL_STORAGE: StorageLocation = 'fridge'

/** Ciò che `productFill` guarda del form: un campo facoltativo vuoto lì è `null`. */
export function fillValuesOf(values: Partial<FoodFormData>): FillValues {
  return {
    name: values.name ?? '',
    category_id: values.category_id ?? '',
    storage_location: values.storage_location ?? null,
    quantity: values.quantity ?? null,
    quantity_unit: values.quantity_unit ?? null,
    notes: values.notes ?? null,
  }
}

/**
 * Il luogo predefinito di una categoria, o `null` se non c'è.
 *
 * `default_storage` arriva come `string` dai tipi generati: si restringe a
 * runtime. `safeParse` e non `parse`: una categoria corrotta in tabella non
 * deve far esplodere il form mentre l'utente lo compila, al massimo resta
 * senza suggerimento.
 */
export function defaultStorageOf(
  categories: Category[],
  categoryId: string | undefined
): StorageLocation | null {
  const category = categories.find((c) => c.id === categoryId)
  return storageLocationEnum.safeParse(category?.default_storage).data ?? null
}

/**
 * Dal codice a barre ai campi del form: cerca e compila. **Quali** campi
 * scrivere lo decide `productFill`, che è gemella di quella di entro-mobile.
 */
export function useProductFill({
  form,
  categories,
  storageTouchedRef,
}: {
  form: UseFormReturn<FoodFormData>
  categories: Category[]
  storageTouchedRef: RefObject<boolean>
}) {
  const [isSearching, setIsSearching] = useState(false)
  const [error, setError] = useState<string | null>(null)
  /** L'ultima ricerca ha trovato il prodotto, ma i campi erano già pieni. */
  const [nothingToFill, setNothingToFill] = useState(false)
  /** Ciò che nel form viene dall'ultima ricerca: la successiva lo sostituisce. */
  const [written, setWritten] = useState<Partial<FillValues>>({})

  /** Scrive il prodotto, o con `null` toglie ciò che ha scritto la ricerca di prima. */
  const fill = (product: MappedProductData | null, previous: Partial<FillValues>) => {
    const result = productFill({
      current: fillValuesOf(form.getValues()),
      previous,
      initialStorage: INITIAL_STORAGE,
      storageTouched: storageTouchedRef.current,
      product,
      suggestedStorage: defaultStorageOf(categories, product?.category_id),
    })

    for (const [field, value] of Object.entries(result.changes) as [keyof FillValues, never][]) {
      // `shouldDirty`: i campi riempiti contano come modifiche non salvate. Un
      // nome troppo lungo si vede subito; un campo svuotato non è un errore.
      form.setValue(field, value, { shouldDirty: true, shouldValidate: Boolean(value) })
      if (!value) form.clearErrors(field)
    }
    setWritten(result.written)
    return result.written
  }

  /** Restituisce ciò che ha scritto nel form: niente, se il prodotto manca. */
  const search = async (barcode: string): Promise<Partial<FillValues>> => {
    setIsSearching(true)
    setError(null)
    setNothingToFill(false)

    try {
      // Subito, e non alla risposta: chi salva nel frattempo manderebbe alla
      // riga il codice nuovo con i dati del prodotto di prima.
      const previous = fill(null, written)

      const { data: product, error: lookupError } = await fetchProductByBarcode(barcode)
      if (!product) {
        setError(lookupError?.message || 'Prodotto non trovato')
        return {}
      }

      const filled = fill(mapProductToFormData(product, categories), previous)
      setNothingToFill(Object.keys(filled).length === 0)
      return filled
    } catch (err) {
      logError('Error loading product:', err)
      setError('Errore durante il caricamento dei dati del prodotto')
      return {}
    } finally {
      setIsSearching(false)
    }
  }

  return { search, isSearching, error, nothingToFill, written }
}
