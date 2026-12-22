/**
 * Open Food Facts API Types
 * Documentation: https://openfoodfacts.github.io/openfoodfacts-server/api/
 */
import type { QuantityUnit } from '@/lib/validations/food.schemas'

/**
 * Main product response from Open Food Facts API
 */
export interface OpenFoodFactsProduct {
  code: string
  product_name?: string
  product_name_it?: string
  brands?: string
  categories?: string
  categories_tags?: string[]
  image_url?: string
  image_front_url?: string
  image_front_small_url?: string
  /** Il testo della confezione, «6 x 330 ml»: non si interpreta (entro#321). */
  quantity?: string
  /** La quantità totale già convertita, in `product_quantity_unit`. A volte è una stringa. */
  product_quantity?: number | string
  product_quantity_unit?: string
  packaging?: string
  expiration_date?: string
  serving_quantity?: string
  nutriments?: {
    energy?: number
    fat?: number
    carbohydrates?: number
    proteins?: number
    salt?: number
    [key: string]: number | undefined
  }
}

/**
 * La risposta dell'API v3. `status` non basta a riconoscere un prodotto
 * trovato: con un UPC-A di 12 cifre vale `success_with_warnings`.
 */
export interface OpenFoodFactsResponse {
  status: string
  code: string
  result?: { id: string }
  product?: OpenFoodFactsProduct
}

/**
 * Mapped product data for our app
 */
export interface MappedProductData {
  name: string
  category_id?: string
  quantity?: number
  quantity_unit?: QuantityUnit
  image_url?: string
  notes?: string
}

/**
 * Category mapping from OFF to our categories
 */
export interface CategoryMapping {
  offTags: string[]
  /** `categories.name`: l'identificativo stabile, non il nome a schermo. */
  categoryName: string
}
