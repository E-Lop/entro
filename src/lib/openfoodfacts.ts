/**
 * Open Food Facts API Service
 * Documentation: https://openfoodfacts.github.io/openfoodfacts-server/api/
 */

import type {
  OpenFoodFactsResponse,
  OpenFoodFactsProduct,
  MappedProductData,
  CategoryMapping,
} from '@/types/openfoodfacts.types'

const OFF_API_BASE = 'https://world.openfoodfacts.org/api/v3'

/**
 * Dai tag di Open Food Facts alle categorie del database.
 *
 * Si aggancia a `categories.name`, l'identificativo stabile del bundle
 * (`entro-family/core/categories.md`), e non al nome a schermo: il confronto
 * con nomi italiani scritti qui lasciava senza categoria quattro voci su dieci,
 * che nel database si chiamano diversamente (#146). La posizione non sta qui:
 * la decide la categoria, come quando la si sceglie a mano (#122).
 */
const CATEGORY_MAPPINGS: CategoryMapping[] = [
  {
    offTags: ['dairies', 'milk', 'cheese', 'yogurt', 'latte', 'formaggio', 'yogurt', 'latticini'],
    categoryName: 'dairy',
  },
  {
    offTags: ['meats', 'chicken', 'beef', 'pork', 'carne', 'pollo', 'manzo', 'maiale'],
    categoryName: 'meat',
  },
  {
    offTags: ['fish', 'seafood', 'pesce', 'frutti di mare', 'salmone', 'tonno'],
    categoryName: 'fish',
  },
  {
    offTags: ['fruits', 'fruit', 'frutta', 'mela', 'banana', 'arancia'],
    categoryName: 'fruits',
  },
  {
    offTags: ['vegetables', 'verdure', 'insalata', 'pomodoro', 'carota', 'spinaci'],
    categoryName: 'vegetables',
  },
  {
    offTags: ['cereals', 'bread', 'pasta', 'rice', 'cereali', 'pane', 'pasta', 'riso'],
    categoryName: 'bakery',
  },
  {
    offTags: ['beverages', 'drinks', 'bevande', 'succo', 'bibita', 'acqua', 'water', 'juice'],
    categoryName: 'beverages',
  },
  {
    offTags: ['sweets', 'desserts', 'chocolate', 'dolci', 'cioccolato', 'biscotti', 'cookies'],
    categoryName: 'snacks',
  },
  {
    offTags: ['condiments', 'sauces', 'oils', 'condimenti', 'salse', 'olio', 'aceto'],
    categoryName: 'condiments',
  },
  {
    offTags: ['frozen', 'surgelati', 'gelato', 'ice cream'],
    categoryName: 'frozen',
  },
]

/**
 * Perché una ricerca non ha dato un prodotto. `not-found`: Open Food Facts ha
 * risposto che non lo conosce, e riprovare non serve. `failed`: tutto il resto.
 */
export class ProductLookupError extends Error {
  readonly reason: 'not-found' | 'failed'
  /** Il codice HTTP, se una risposta è arrivata ma non è quella attesa: 429, 5xx. */
  readonly status?: number

  constructor(reason: 'not-found' | 'failed', message: string, status?: number) {
    super(message)
    this.name = 'ProductLookupError'
    this.reason = reason
    this.status = status
  }
}

const lookupFailed = (status?: number) =>
  new ProductLookupError(
    'failed',
    'Ricerca del prodotto non riuscita. Controlla la connessione e riprova.',
    status
  )

/**
 * Fetch product data from Open Food Facts by barcode
 *
 * `headers` serve al client nativo, che dichiara il contatto nello `User-Agent`.
 * La PWA non lo passa: Chrome scarta quell'intestazione in silenzio (MDN,
 * *Forbidden request header*, letta il 22 dic 2026).
 */
export async function fetchProductByBarcode(
  barcode: string,
  options: { signal?: AbortSignal; headers?: Record<string, string> } = {}
): Promise<
  { data: OpenFoodFactsProduct; error: null } | { data: null; error: ProductLookupError }
> {
  // Clean barcode (remove spaces, dashes)
  const cleanBarcode = barcode.replace(/[\s-]/g, '')

  // EAN-8 e UPC-E hanno 8 cifre, UPC-A 12, EAN-13 13. Il testo entra
  // nell'indirizzo: tutto il resto si ferma qui (entro#330).
  if (!/^(\d{8}|\d{12}|\d{13})$/.test(cleanBarcode)) {
    return { data: null, error: new ProductLookupError('failed', 'Barcode non valido') }
  }

  try {
    const response = await fetch(`${OFF_API_BASE}/product/${cleanBarcode}`, options)

    // Un prodotto assente è un 404 con un corpo che lo dice. Un 404 senza quel
    // corpo viene da altro, e non prova che il prodotto manchi.
    if (!response.ok && response.status !== 404) {
      return { data: null, error: lookupFailed(response.status) }
    }

    const body: OpenFoodFactsResponse = await response.json()

    if (response.ok && body.product) {
      return { data: body.product, error: null }
    }

    return {
      data: null,
      error:
        response.status === 404 && body.result?.id === 'product_not_found'
          ? new ProductLookupError(
              'not-found',
              'Prodotto non trovato nel database Open Food Facts'
            )
          : lookupFailed(),
    }
  } catch {
    // Rete assente, richiesta interrotta o corpo illeggibile.
    return { data: null, error: lookupFailed() }
  }
}

/**
 * Map Open Food Facts product to our app's product data structure
 * Returns suggested values for form pre-filling
 */
export function mapProductToFormData(
  product: OpenFoodFactsProduct,
  availableCategories: Array<{ id: string; name: string }>
): MappedProductData {
  // Get product name (prefer Italian, fallback to generic)
  const name = product.product_name_it || product.product_name || 'Prodotto sconosciuto'

  // Extract category suggestion
  const categoryMapping = detectCategoryFromProduct(product)

  // Find matching category ID from our database
  const matchedCategory = availableCategories.find(cat => cat.name === categoryMapping.categoryName)

  const amount = readQuantity(product)

  // Build mapped data
  const mappedData: MappedProductData = {
    name: formatProductName(name, product.brands),
    image_url: product.image_front_small_url || product.image_front_url || product.image_url,
  }

  // Add category_id if found
  if (matchedCategory) {
    mappedData.category_id = matchedCategory.id
  }

  if (amount) {
    mappedData.quantity = amount.quantity
    mappedData.quantity_unit = amount.unit
  }

  // Add notes with brands and categories info
  const notes: string[] = []
  if (product.brands) {
    notes.push(`Marca: ${product.brands}`)
  }
  if (product.categories && !matchedCategory) {
    notes.push(`Categorie OFF: ${product.categories}`)
  }
  if (notes.length > 0) {
    mappedData.notes = notes.join('\n')
  }

  return mappedData
}

/**
 * Detect category from product data using keyword matching
 */
function detectCategoryFromProduct(product: OpenFoodFactsProduct): CategoryMapping {
  const searchText = [
    product.product_name_it || '',
    product.product_name || '',
    product.categories || '',
    ...(product.categories_tags || []),
  ]
    .join(' ')
    .toLowerCase()

  // Try to match category based on keywords
  for (const mapping of CATEGORY_MAPPINGS) {
    for (const tag of mapping.offTags) {
      if (searchText.includes(tag.toLowerCase())) {
        return mapping
      }
    }
  }

  // Default fallback category
  return {
    offTags: [],
    categoryName: 'other',
  }
}

/**
 * Format product name with brand if available
 */
function formatProductName(name: string, brands?: string): string {
  if (!brands) return name

  // If brand is not already in the name, prepend it
  const lowerName = name.toLowerCase()
  const brandsList = brands.split(',').map(b => b.trim())

  const hasBrand = brandsList.some(brand => lowerName.includes(brand.toLowerCase()))

  if (!hasBrand && brandsList[0]) {
    return `${brandsList[0]} ${name}`
  }

  return name
}

const round2 = (n: number) => Math.round(n * 100) / 100

/** Da 1000 in su si passa all'unità grande: un litro di latte è «1 l». */
const LARGER_UNIT = { g: 'kg', ml: 'l' } as const

/**
 * La quantità dai campi strutturati, mai dal testo della confezione.
 *
 * Interpretare il testo dava 250 l per «250 ml» e 6 l per «6 x 330 ml» (entro#321).
 * Open Food Facts dà già il totale in grammi o in millilitri. Se uno dei due
 * campi manca o non si capisce, non si propone niente: un campo vuoto si nota,
 * una quantità sbagliata no.
 */
function readQuantity(
  product: OpenFoodFactsProduct
): { quantity: number; unit: 'g' | 'kg' | 'ml' | 'l' } | undefined {
  const { product_quantity: raw, product_quantity_unit: unit } = product
  if (unit !== 'g' && unit !== 'ml') return undefined

  const amount = typeof raw === 'string' ? Number(raw) : raw
  if (typeof amount !== 'number' || !Number.isFinite(amount)) return undefined

  // Due decimali: la colonna è `numeric(10,2)`, e lo zero non è ammesso. Si
  // arrotonda prima della soglia, o 999,996 g diventerebbe «1000 g».
  const rounded = round2(amount)
  if (rounded <= 0) return undefined
  if (rounded < 1000) return { quantity: rounded, unit }

  return { quantity: round2(rounded / 1000), unit: LARGER_UNIT[unit] }
}
