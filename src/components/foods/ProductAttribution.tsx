import { useWatch, type Control } from 'react-hook-form'
import { fillValuesOf } from '@/hooks/useProductFill'
import { hasProductData, type FillValues } from '@/lib/productFill'
import type { FoodFormData } from '@/lib/validations/food.schemas'

/**
 * «Dati da Open Food Facts», finché nel form resta un loro dato: lo chiede la
 * licenza ODbL.
 *
 * È un componente a sé perché osserva i campi: così a ogni tasto si ridisegna
 * questa riga e non il form.
 */
export function ProductAttribution({
  control,
  written,
}: {
  control: Control<FoodFormData>
  /** I campi scritti dall'ultima ricerca. */
  written: Partial<FillValues>
}) {
  const values = useWatch({ control })
  if (!hasProductData(fillValuesOf(values), written)) return null

  return (
    <p className="text-sm text-muted-foreground mt-2">
      Dati da{' '}
      <a
        href="https://world.openfoodfacts.org"
        target="_blank"
        rel="noopener noreferrer"
        className="text-primary underline underline-offset-4"
      >
        Open Food Facts
      </a>
      . Controllali prima di salvare.
    </p>
  )
}
