import { format } from 'date-fns'
import { it } from 'date-fns/locale'
import { Calendar, Package, Trash2, Edit, MapPin, ImageIcon, Loader2, MoreVertical } from 'lucide-react'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '../ui/card'
import { Button } from '../ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu'
import type { Food, Category } from '@/lib/foods'
import type { FoodWithRealtimeMetadata, ExpiryStatus } from '@/types/food.types'
import { getExpiryStatus, getDaysUntilExpiry } from '@/lib/expiry'
import { getExpiryLabel } from '@/lib/expiryLabels'
import { STORAGE_LABELS } from '@/lib/storageLabels'
import { formatQuantity } from '@/lib/quantity'
import { cn } from '@/lib/utils'
import { FOOD_ACTIONS_ATTR } from '@/lib/focusAfterRemoval'
import { useSignedUrl } from '@/hooks/useSignedUrl'
import { SwipeableCard } from './SwipeableCard'
import { QuickQuantityEditor } from './QuickQuantityEditor'

interface FoodCardProps {
  food: Food | FoodWithRealtimeMetadata
  category?: Category
  onEdit?: (food: Food) => void
  onDelete?: (food: Food) => void
  showHintAnimation?: boolean
}

/**
 * Map the canonical expiry status to the card's visual treatment (colors + Italian badge).
 * Classification lives in @/lib/expiry; this only maps status → presentation.
 */
function getExpiryPresentation(expiryDate: string): {
  status: ExpiryStatus
  colorClasses: string
  badgeText: string
  daysUntilExpiry: number
} {
  const now = new Date()
  const status = getExpiryStatus(expiryDate, now)
  const daysUntilExpiry = getDaysUntilExpiry(expiryDate, now)
  // Il testo arriva dal modulo condiviso: è dominio, e viveva scritto a mano
  // qui e sul client nativo (entro-mobile#44). Qui restano i colori, che
  // dominio non sono.
  const badgeText = getExpiryLabel(status, daysUntilExpiry)

  switch (status) {
    case 'expired':
    case 'expires_today':
      return { status, colorClasses: 'bg-destructive text-destructive-foreground border-transparent', badgeText, daysUntilExpiry }
    case 'expires_soon':
    case 'expires_this_week':
      return { status, colorClasses: 'bg-warning/10 text-warning border-warning/30', badgeText, daysUntilExpiry }
    case 'fresh':
      return { status, colorClasses: 'bg-success/10 text-success border-success/30', badgeText, daysUntilExpiry }
  }
}

/**
 * Determine which image state to render
 */
type ImageState = 'loading' | 'error' | 'loaded' | 'none'

function getImageState(
  hasImageUrl: boolean,
  isLoading: boolean,
  hasError: boolean,
  signedUrl: string | null
): ImageState {
  if (!hasImageUrl) {
    return 'none'
  }
  if (isLoading) {
    return 'loading'
  }
  if (hasError || !signedUrl) {
    return 'error'
  }
  return 'loaded'
}

/**
 * FoodCard Component - Displays a single food item with expiry status
 */
export function FoodCard({ food, category, onEdit, onDelete, showHintAnimation = false }: FoodCardProps) {
  const { status, colorClasses, badgeText, daysUntilExpiry } = getExpiryPresentation(food.expiry_date)
  const formattedExpiryDate = format(new Date(food.expiry_date), 'dd MMM yyyy', { locale: it })

  // Generate signed URL for private image
  const {
    signedUrl,
    isLoading: imageLoading,
    error: imageError,
    loadFailed: imageLoadFailed,
    onLoadError: onImageLoadError,
  } = useSignedUrl(food.image_url)

  // Check if this is a remote update
  const foodWithMetadata = food as FoodWithRealtimeMetadata
  const isRemoteUpdate = foodWithMetadata.isRemoteUpdate || false

  return (
    <SwipeableCard
      id={food.id}
      onEdit={onEdit ? () => onEdit(food) : undefined}
      onDelete={onDelete ? () => onDelete(food) : undefined}
      renderQuickEditor={
        onEdit
          ? ({ close }) => (
              <QuickQuantityEditor
                food={food}
                onOpenFullEdit={(updated) => {
                  close()
                  onEdit(updated)
                }}
              />
            )
          : undefined
      }
      showHintAnimation={showHintAnimation}
    >
      <Card
        className={cn(
          'hover:shadow-md transition-shadow',
          (status === 'expired' || status === 'expires_today') && 'border-destructive/40',
          (status === 'expires_soon' || status === 'expires_this_week') && daysUntilExpiry <= 3 && 'border-warning/50',
          isRemoteUpdate && 'ring-2 ring-primary animate-pulse motion-reduce:animate-none',
          // Il fuoco può atterrare qui dopo l'eliminazione della card
          // precedente: senza un anello si sposterebbe in silenzio.
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2'
        )}
        // Bersaglio del fuoco dopo una rimozione (entro#87). Marca la **riga**
        // e non un suo pulsante perché i controlli cambiano col breakpoint —
        // il ⋮ è `sm:hidden`, i pulsanti del footer sono `hidden sm:flex` — e
        // `.focus()` su un elemento con `display: none` non fa nulla.
        // `tabIndex={-1}` la rende raggiungibile per via programmatica senza
        // aggiungerla all'ordine di tabulazione.
        {...{ [FOOD_ACTIONS_ATTR]: food.id }}
        tabIndex={-1}
      >
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-inner">
            <div className="flex-1">
              <CardTitle as="h3" className="text-lg font-semibold text-foreground line-clamp-2">
                {food.name}
                {food.quantity && (
                  <span className="font-normal text-muted-foreground ml-1">
                    {/* La composizione passa da `formatQuantity`, che accorda
                        l'unità col numero: scritta a mano qui dava «Petto di
                        pollo (1 confezioni)», visto in produzione
                        (entro-mobile#43). */}
                    ({formatQuantity(food.quantity, food.quantity_unit)})
                  </span>
                )}
              </CardTitle>
            </div>
            <div
              className={cn('px-2.5 py-1 rounded-full text-xs font-medium border whitespace-nowrap', colorClasses)}
              role="status"
              aria-label={`Stato scadenza: ${badgeText}`}
            >
              {badgeText}
            </div>

            {/* Alternativa allo swipe sotto i 640px, dove il footer non c'è.
                I pulsanti del footer sono `hidden sm:flex`, e `display: none`
                non è «nascosto visivamente»: toglie dall'albero di
                accessibilità. Sotto i 640px lo swipe di SwipeableCard era
                l'unico modo di modificare o eliminare, ed è `aria-hidden`.
                Un gesto basato su percorso deve avere un'alternativa a
                puntatore singolo (WCAG 2.5.1 Pointer Gestures, livello A).

                `sm:hidden` è il complemento esatto di `hidden sm:flex` sul
                footer: sotto i 640px c'è questo menu, sopra ci sono i
                pulsanti, mai entrambi e mai nessuno dei due. È un invariante
                fragile — due classi in due punti diversi — quindi c'è un test
                che lo tiene fermo. */}
            {(onEdit || onDelete) && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-11 w-11 shrink-0 -mr-2 -mt-1 sm:hidden"
                    aria-label={`Azioni per ${food.name}`}
                  >
                    <MoreVertical className="h-5 w-5" aria-hidden="true" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {onEdit && (
                    <DropdownMenuItem onSelect={() => onEdit(food)} className="h-11">
                      <Edit className="h-4 w-4 mr-2" aria-hidden="true" />
                      Modifica
                    </DropdownMenuItem>
                  )}
                  {onDelete && (
                    <DropdownMenuItem
                      onSelect={() => onDelete(food)}
                      className="h-11 text-destructive focus:text-destructive"
                    >
                      <Trash2 className="h-4 w-4 mr-2" aria-hidden="true" />
                      Elimina
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </CardHeader>

      <CardContent className="pb-3 space-y-inner">
        {/* Food Image */}
        {(() => {
          // Una foto che non si carica si mostra come un alimento senza foto,
          // non con l'icona dell'immagine rotta del browser (#211).
          const imageState = getImageState(
            !!food.image_url && !imageLoadFailed,
            imageLoading,
            !!imageError,
            signedUrl
          )

          switch (imageState) {
            case 'loading':
              return (
                <div className="w-full h-40 rounded-lg overflow-hidden bg-muted/20 mb-3 relative">
                  <div className="w-full h-full flex items-center justify-center">
                    <Loader2 className="w-8 h-8 text-muted-foreground/70 animate-spin motion-reduce:animate-none" />
                  </div>
                </div>
              )

            case 'error':
              return (
                <div className="w-full h-40 rounded-lg overflow-hidden bg-muted/20 mb-3 relative">
                  <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground/70">
                    <ImageIcon className="w-12 h-12 mb-2" />
                    <span className="text-xs">Errore caricamento</span>
                  </div>
                </div>
              )

            case 'loaded':
              return (
                <div className="w-full h-40 rounded-lg overflow-hidden bg-muted/20 mb-3 relative">
                  <img
                    src={signedUrl!}
                    alt={food.name}
                    // In CORS, o la risposta è opaca e il service worker non
                    // distingue la foto da un errore (#211, `signedImageCache`).
                    crossOrigin="anonymous"
                    loading="lazy"
                    onError={onImageLoadError}
                    className="w-full h-full object-cover"
                  />
                </div>
              )

            case 'none':
              return (
                <div className="w-full h-40 rounded-lg bg-muted/20 flex items-center justify-center mb-3 border-2 border-dashed border-border">
                  <ImageIcon className="w-12 h-12 text-muted-foreground/50" />
                </div>
              )
          }
        })()}

        {/* Category + Storage Location (same row with space between) */}
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          {category && (
            <div className="flex items-center gap-inner">
              <Package className="h-4 w-4 text-muted-foreground/70" />
              <span>{category.name_it}</span>
            </div>
          )}
          <div className="flex items-center gap-inner">
            <MapPin className="h-4 w-4 text-muted-foreground/70" />
            <span>{STORAGE_LABELS[food.storage_location]}</span>
          </div>
        </div>

        {/* Expiry Date */}
        <div className="flex items-center gap-inner text-sm text-muted-foreground">
          <Calendar className="h-4 w-4 text-muted-foreground/70" />
          <span>Scadenza: {formattedExpiryDate}</span>
        </div>

        {/* Notes - Highlighted as user content.
            Il padding sta sul riquadro e il taglio sul testo dentro: `line-clamp`
            ritaglia al bordo del padding, e con tutti e due sullo stesso
            elemento la terza riga spuntava nel padding di sotto (#133).
            `whitespace-pre-line` tiene l'a capo che la scansione mette fra
            «Marca» e «Categorie OFF». */}
        {food.notes && (
          <div
            data-food-notes
            className="text-sm text-foreground/90 mt-2 bg-muted rounded-md px-3 py-2 border border-border"
          >
            <p className="line-clamp-2 whitespace-pre-line">{food.notes}</p>
          </div>
        )}
      </CardContent>

      {/* Action buttons - hidden on mobile (swipe gestures), visible on desktop */}
      <CardFooter className="hidden sm:flex gap-siblings pt-2">
        {onEdit && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => onEdit(food)}
            className="flex-1"
            aria-label={`Modifica ${food.name}`}
          >
            <Edit className="h-4 w-4 mr-2" aria-hidden="true" />
            Modifica
          </Button>
        )}
        {onDelete && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => onDelete(food)}
            className="flex-1 text-destructive hover:text-destructive hover:bg-destructive/10"
            aria-label={`Elimina ${food.name}`}
          >
            <Trash2 className="h-4 w-4 mr-2" aria-hidden="true" />
            Elimina
          </Button>
        )}
      </CardFooter>
    </Card>
    </SwipeableCard>
  )
}
