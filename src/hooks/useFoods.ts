import { useQuery, useMutation, useQueryClient, hashKey, onlineManager, type Mutation, type QueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import {
  getFoods,
  getCategories,
  type Food,
  type FoodInsert,
  type FoodUpdate,
  type FilterParams,
} from '@/lib/foods'
import { mutationKeys, type DeleteFoodVariables } from '@/lib/mutationDefaults'
import { announceWriteError } from '@/lib/writeErrorAnnouncer'

/**
 * Un errore di scrittura, dopo il rollback: il toast per chi guarda, e
 * l'annuncio assertivo per chi usa uno screen reader (#121). Il toast da solo
 * sta nella live region `polite` di sonner, che accoda invece di interrompere.
 */
function reportWriteError(message: string) {
  toast.error(message)
  announceWriteError(message)
}

/**
 * Le scritture sugli alimenti vanno al server in fila, nell'ordine in cui sono
 * state fatte (#141): `onMutate` parte subito, la chiamata aspetta la fine
 * della precedente. Serve quando due scritture toccano lo stesso alimento, per
 * esempio una modifica fatta offline a un alimento creato offline. Lo scope è
 * uno solo per tutti gli alimenti perché in TanStack Query 5 è un'opzione del
 * `useMutation`, non della singola chiamata a `mutate()`.
 */
const FOOD_WRITES_SCOPE = { id: 'food-writes' }

/**
 * Cosa ha cambiato una modifica ottimistica su un alimento: per ogni lista in
 * cache (e per il dettaglio), i valori di prima dei soli campi toccati.
 */
type FoodPatch = {
  id: string
  /** Sono le variabili della mutazione: `mutationDefaults` ci scrive il percorso della foto caricata. */
  applied: Partial<Food>
  /** I valori messi in lista all'inizio, che non cambiano. */
  optimistic: Partial<Food>
  previous: [readonly unknown[], Partial<Food>][]
}

function pick(food: Food, keys: string[]): Partial<Food> {
  return Object.fromEntries(keys.map((k) => [k, food[k as keyof Food]])) as Partial<Food>
}

/** Applica `changes` all'alimento `id` in tutte le liste e nel dettaglio, ricordando i valori di prima. */
function patchFood(queryClient: QueryClient, id: string, changes: Partial<Food>): FoodPatch {
  const keys = Object.keys(changes)
  const previous: FoodPatch['previous'] = []
  for (const [queryKey, list] of queryClient.getQueriesData<Food[]>({ queryKey: foodsKeys.lists() })) {
    const current = list?.find((food) => food.id === id)
    if (!current) continue
    previous.push([queryKey, pick(current, keys)])
    queryClient.setQueryData<Food[]>(queryKey, list!.map((food) => (food.id === id ? { ...food, ...changes } : food)))
  }
  const detail = queryClient.getQueryData<Food>(foodsKeys.detail(id))
  if (detail) {
    previous.push([foodsKeys.detail(id), pick(detail, keys)])
    queryClient.setQueryData<Food>(foodsKeys.detail(id), { ...detail, ...changes })
  }
  return { id, applied: changes, optimistic: { ...changes }, previous }
}

/**
 * Annulla una modifica fallita, un campo alla volta: il valore di prima torna
 * solo se nessuna scrittura in coda ha riscritto il campo. Così non si
 * cancella una mutazione successiva sullo stesso alimento, né su un altro
 * (#141): prima si rimetteva una fotografia di tutte le liste.
 *
 * Il valore in lista non basta a dirlo (#346): la scrittura dietro può aver messo
 * lo stesso, e `mutationDefaults` cambia `applied` quando carica una foto.
 */
function revertFoodPatch(queryClient: QueryClient, patch: FoodPatch | undefined) {
  if (!patch) return
  const rewritten = writesBehind(queryClient).flatMap(({ state }) => {
    const behind = (state.context as WriteContext | undefined)?.patch
    return behind?.id === patch.id ? Object.keys(behind.applied) : []
  })
  const revert = (food: Food, previous: Partial<Food>): Food => ({
    ...food,
    ...Object.fromEntries(Object.entries(previous).filter(([key]) => !rewritten.includes(key))),
  })
  for (const [queryKey, previous] of patch.previous) {
    const data = queryClient.getQueryData<Food[] | Food>(queryKey)
    if (Array.isArray(data)) {
      queryClient.setQueryData<Food[]>(queryKey, data.map((food) => (food.id === patch.id ? revert(food, previous) : food)))
    } else if (data) {
      queryClient.setQueryData<Food>(queryKey, revert(data, previous))
    }
  }
}

/** Dove stava un alimento tolto, lista per lista, per rimetterlo al suo posto se la rimozione fallisce. */
type FoodRemoval = { id: string; positions: [readonly unknown[], number, Food, string | undefined][] }

function removeFood(queryClient: QueryClient, id: string): FoodRemoval {
  const positions: FoodRemoval['positions'] = []
  for (const [queryKey, list] of queryClient.getQueriesData<Food[]>({ queryKey: foodsKeys.lists() })) {
    const index = list?.findIndex((food) => food.id === id) ?? -1
    if (index < 0) continue
    positions.push([queryKey, index, list![index], list![index + 1]?.id])
    queryClient.setQueryData<Food[]>(queryKey, list!.filter((food) => food.id !== id))
  }
  return { id, positions }
}

/**
 * Rimette l'alimento dov'era, in ogni lista in cui non è già tornato: prima
 * dell'alimento che lo seguiva, se c'è ancora, in fondo se era l'ultimo,
 * altrimenti allo stesso indice.
 * Con più rimozioni fallite l'indice da solo non basta, perché ognuna l'ha
 * preso su una lista già accorciata dalle altre.
 */
function restoreRemovedFood(queryClient: QueryClient, removal: FoodRemoval | undefined) {
  if (!removal) return
  for (const [queryKey, index, food, nextId] of removal.positions) {
    const list = queryClient.getQueryData<Food[]>(queryKey)
    if (!list || list.some((f) => f.id === removal.id)) continue
    const nextAt = nextId === undefined ? list.length : list.findIndex((f) => f.id === nextId)
    const at = nextAt >= 0 ? nextAt : Math.min(index, list.length)
    queryClient.setQueryData<Food[]>(queryKey, [...list.slice(0, at), food, ...list.slice(at)])
  }
}

/** Ciò che `onMutate` ricorda di una scrittura: cosa ha messo in lista prima della risposta. */
type WriteContext = {
  patch?: FoodPatch
  removal?: FoodRemoval
  optimisticFood?: Food
  /** C'è da quando la scrittura è finita: la riga mandata dal server, o niente se è fallita. */
  settled?: { saved: Food | undefined }
}

/**
 * Le scritture sugli alimenti in coda, nell'ordine in cui sono state fatte.
 * Contano anche quelle in pausa senza rete e quelle che aspettano il loro turno.
 */
function queuedWrites(queryClient: QueryClient) {
  return queryClient
    .getMutationCache()
    .findAll({ status: 'pending', predicate: (mutation) => mutation.options.scope?.id === FOOD_WRITES_SCOPE.id })
}

/**
 * Le scritture in coda dietro a quella che sta finendo. Si chiama dalle sue
 * callback, quando è ancora `pending`: la coda è una sola e va in ordine, quindi
 * quella che finisce è la prima.
 */
function writesBehind(queryClient: QueryClient) {
  return queuedWrites(queryClient).slice(1)
}

/** I campi che una modifica scrive davvero: `undefined` vuol dire «non toccare la colonna». */
function definedFields(changes: Partial<Food>): Partial<Food> {
  return Object.fromEntries(Object.entries(changes).filter(([, value]) => value !== undefined)) as Partial<Food>
}

/**
 * La lista `queryKey` arrivata dal server, con sopra le scritture che non contiene
 * ancora: di quelle in coda ciò che ha scelto l'utente, di quelle riuscite nel
 * frattempo ciò che ha salvato il server, di quelle fallite niente (#349).
 *
 * Una scrittura in coda ricorda il valore a cui tornare se fallisce. Da qui in poi
 * è quello appena arrivato, che può averlo cambiato un altro membro.
 */
function withWrites(queryKey: readonly unknown[], foods: Food[], writes: Mutation[]): Food[] {
  const isThisList = ([key]: readonly [readonly unknown[], ...unknown[]]) => hashKey(key) === hashKey(queryKey)

  return writes.reduce((list, { state }) => {
    const { patch, removal, optimisticFood, settled } = (state.context ?? {}) as WriteContext
    // Nelle callback la scrittura è finita ma ancora `pending`: lo dice `settled`.
    const outcome = settled ?? (state.status === 'pending' ? undefined : { saved: state.data as Food | undefined })
    if (outcome && !outcome.saved) return list
    // Salvata mentre la risposta era in viaggio: se la riga arrivata è più recente la
    // contiene già, con sopra ciò che un altro ha fatto dopo.
    const saved = outcome?.saved
    const arrived = saved && list.find((food) => food.id === saved.id)
    if (arrived && Date.parse(arrived.updated_at ?? '') > Date.parse(saved.updated_at ?? '')) return list
    if (removal) {
      const index = list.findIndex((food) => food.id === removal.id)
      const others = removal.positions.filter((position) => !isThisList(position))
      removal.positions = index < 0 ? others : [...others, [queryKey, index, list[index], list[index + 1]?.id]]
      return list.filter((food) => food.id !== removal.id)
    }
    if (patch) {
      const keys = Object.keys(patch.applied)
      const changes = outcome?.saved ? pick(outcome.saved, keys) : definedFields(patch.applied)
      return list.map((food) => {
        if (food.id !== patch.id) return food
        patch.previous = [...patch.previous.filter((entry) => !isThisList(entry)), [queryKey, pick(food, keys)]]
        return { ...food, ...changes }
      })
    }
    // Una creazione. Fatta con la rete presente non ha una card finché non riesce (#248).
    const created = outcome?.saved ?? optimisticFood
    return created && !list.some((food) => food.id === created.id) ? [created, ...list] : list
  }, foods)
}

/**
 * La riga appena mandata dal server, con sopra le modifiche ottimistiche ancora in
 * coda sullo stesso alimento. `null` se in coda c'è la sua eliminazione.
 */
function withWritesBehind(queryClient: QueryClient, saved: Food): Food | null {
  let food = saved
  for (const { state } of writesBehind(queryClient)) {
    const context = state.context as WriteContext | undefined
    if (context?.removal?.id === saved.id) return null
    if (context?.patch?.id === saved.id) food = { ...food, ...context.patch.applied }
  }
  return food
}

/**
 * Una scrittura è finita, e quelle dietro sullo stesso alimento ricordano come valore
 * di prima il suo, che era ottimistico. Campo per campo, la prima che la segue prende
 * quello vero: `baseFor` lo dà per ogni lista. Alle altre lo passerà lei, quando finisce.
 */
function handDownBase(
  queryClient: QueryClient,
  id: string,
  baseFor: (queryKey: readonly unknown[], remembered: Partial<Food>) => Partial<Food>,
) {
  const taken = new Set<string>()
  const rebase = (queryKey: readonly unknown[], remembered: Partial<Food>) => ({
    ...remembered,
    ...Object.fromEntries(Object.entries(baseFor(queryKey, remembered)).filter(([key]) => !taken.has(key))),
  }) as Food

  for (const { state } of writesBehind(queryClient)) {
    const { patch, removal } = (state.context ?? {}) as WriteContext
    if (removal?.id === id) {
      for (const position of removal.positions) position[2] = rebase(position[0], position[2])
    }
    if (patch?.id === id) {
      for (const entry of patch.previous) entry[1] = pick(rebase(entry[0], entry[1]), Object.keys(entry[1]))
      Object.keys(patch.applied).forEach((key) => taken.add(key))
    }
  }
}

/**
 * Passa alle scritture dietro il valore a cui tornare: quello salvato dal server se
 * questa è riuscita, quello che c'era prima di lei se è fallita (#346).
 */
function handDownOutcome(queryClient: QueryClient, saved: Food | undefined, { patch, optimisticFood }: WriteContext) {
  const optimistic = patch?.optimistic ?? optimisticFood
  if (saved && optimistic) {
    // Solo dove il valore ricordato è ancora quello messo da questa scrittura: altrimenti
    // una rilettura ha già portato ciò che un altro ha cambiato dopo.
    const isStillOptimistic = (key: string, remembered: Partial<Food>) =>
      Object.is(remembered[key as keyof Food], optimistic[key as keyof Food])
    handDownBase(queryClient, saved.id, (_queryKey, remembered) =>
      pick(saved, Object.keys(optimistic).filter((key) => isStillOptimistic(key, remembered))))
  }
  if (patch && !saved) {
    handDownBase(queryClient, patch.id, (queryKey) =>
      patch.previous.find(([key]) => hashKey(key) === hashKey(queryKey))?.[1] ?? {})
  }
  if (optimisticFood && !saved) {
    // L'alimento non è mai esistito: la sua eliminazione, se fallisce, non ha niente da rimettere.
    for (const { state } of writesBehind(queryClient)) {
      const { removal } = (state.context ?? {}) as WriteContext
      if (removal?.id === optimisticFood.id) removal.positions = []
    }
  }
}

/**
 * Rilegge liste e dettaglio, ma solo dopo l'ultima scrittura in coda (#343): una
 * rilettura in mezzo riporterebbe il valore di prima sopra quello ottimistico
 * delle scritture ancora in viaggio. Nel frattempo in lista va la riga che il
 * server ha appena mandato, per esempio con il percorso della foto caricata.
 *
 * L'ultima rilegge tutti i dettagli, perché le altre hanno saltato il loro.
 */
function settleFoodWrite(queryClient: QueryClient, saved: Food | undefined, context: WriteContext | undefined) {
  if (context) {
    context.settled = { saved }
    handDownOutcome(queryClient, saved, context)
  }
  if (writesBehind(queryClient).length === 0) {
    queryClient.invalidateQueries({ queryKey: foodsKeys.all })
    return
  }
  const food = saved && withWritesBehind(queryClient, saved)
  if (!food) return
  queryClient.setQueriesData<Food[]>(
    { queryKey: foodsKeys.lists() },
    (old) => old?.map((item) => (item.id === food.id ? food : item)),
  )
}

function onlineToast(message: string) {
  if (onlineManager.isOnline()) {
    toast.success(message)
  }
}

/**
 * Query keys for React Query cache management
 */
export const foodsKeys = {
  all: ['foods'] as const,
  lists: () => [...foodsKeys.all, 'list'] as const,
  list: (filters?: FilterParams) => [...foodsKeys.lists(), filters || {}] as const,
  details: () => [...foodsKeys.all, 'detail'] as const,
  detail: (id: string) => [...foodsKeys.details(), id] as const,
}

export const categoriesKeys = {
  all: ['categories'] as const,
}

/**
 * Fetch all categories
 */
export function useCategories() {
  return useQuery({
    queryKey: categoriesKeys.all,
    queryFn: async () => {
      const { categories, error } = await getCategories()
      if (error) throw error
      return categories
    },
    staleTime: 1000 * 60 * 60, // Categories are relatively static (1 hour)
  })
}

/**
 * Fetch all foods for current user with optional filters
 *
 * La lista si rilegge per molte ragioni, anche con una scrittura in viaggio:
 * ritorno sull'app, Realtime, ritorno della rete, «Riprova». Le scritture si
 * rimettono sopra qui, dove arriva ogni risposta. Contano anche quelle finite
 * mentre la risposta era in viaggio, perché può essere partita prima.
 */
export function useFoods(filters?: FilterParams) {
  const queryClient = useQueryClient()

  return useQuery({
    queryKey: foodsKeys.list(filters),
    queryFn: async (context) => {
      // Contano le scritture in coda adesso. Una già finita è nella risposta, che può
      // contenere anche ciò che un altro ha fatto dopo: è il caso della rilettura
      // finale. Una che comincia più tardi annulla questa lettura.
      const writes = queuedWrites(queryClient).filter(({ state }) => !(state.context as WriteContext | undefined)?.settled)
      const { foods, error } = await getFoods(filters)
      if (error) throw error
      // Annullata, o superata da una rilettura più nuova: React Query la scarta, ma
      // `withWrites` cambierebbe lo stesso il valore a cui tornano le scritture in coda.
      // Il `signal` si legge solo qui: letto prima della risposta, lasciando la pagina
      // React Query annullerebbe la lettura invece di tenerne il risultato.
      if (context.signal.aborted) return foods
      return withWrites(context.queryKey, foods, writes)
    },
  })
}

/**
 * Create a new food item.
 * Generates a client-side UUID so the item appears in the cache immediately
 * (optimistic update) and works offline.
 *
 * Note: mutationFn is provided by registerMutationDefaults() so that
 * paused mutations can resume after a page reload.
 */
export function useCreateFood() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: mutationKeys.createFood,
    scope: FOOD_WRITES_SCOPE,
    onMutate: async (variables: { data: FoodInsert; id: string }) => {
      await queryClient.cancelQueries({ queryKey: foodsKeys.lists() })

      // A rete presente il form aspetta l'esito (#248), e l'alimento entra in
      // lista con la riga del server, in `onSuccess`. Una card che compare
      // dietro al dialogo e sparisce se la scrittura fallisce non direbbe
      // niente di vero. La card serve offline, dove la scrittura va in pausa
      // ed è la sola traccia di ciò che l'utente ha inserito.
      if (onlineManager.isOnline()) return {}

      const optimisticFood: Food = {
        id: variables.id,
        name: variables.data.name,
        expiry_date: variables.data.expiry_date,
        category_id: variables.data.category_id ?? null,
        storage_location: variables.data.storage_location ?? 'fridge',
        quantity: variables.data.quantity ?? null,
        quantity_unit: variables.data.quantity_unit ?? null,
        notes: variables.data.notes ?? null,
        image_url: variables.data.image_url ?? null,
        barcode: variables.data.barcode ?? null,
        status: variables.data.status ?? 'active',
        consumed_at: null,
        deleted_at: null,
        user_id: '',
        list_id: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }

      queryClient.setQueriesData<Food[]>(
        { queryKey: foodsKeys.lists() },
        (old) => old ? [optimisticFood, ...old] : [optimisticFood],
      )

      return { optimisticFood }
    },
    onSuccess: (saved: Food) => {
      // La riga del server prende il posto della card, se c'era (creazione
      // ripartita dopo l'offline), o entra in testa. Le modifiche fatte offline
      // dopo la creazione sono ancora in coda, e restano sopra (#343).
      const food = withWritesBehind(queryClient, saved)
      if (food) queryClient.setQueriesData<Food[]>(
        { queryKey: foodsKeys.lists() },
        (old) => [food, ...(old ?? []).filter((item) => item.id !== food.id)],
      )
      onlineToast('Alimento aggiunto con successo')
    },
    onError: (error: Error, variables: { data: FoodInsert; id: string }) => {
      // La card ottimistica si toglie qui, e non si lascia alla rilettura di
      // `onSettled`: se fallisce anche quella — il server irraggiungibile, che
      // è quando una creazione fallisce — in lista resterebbe un alimento che
      // non esiste (#139). Per id, come fanno anche le altre tre mutazioni
      // dalla #141: con più mutazioni in volo una fotografia delle liste
      // cancellerebbe le card delle altre.
      queryClient.setQueriesData<Food[]>(
        { queryKey: foodsKeys.lists() },
        (old) => old?.filter((food) => food.id !== variables.id),
      )
      reportWriteError(error.message || 'Errore nella creazione dell\'alimento')
    },
    onSettled: (saved: Food | undefined, _error, _variables, context) => settleFoodWrite(queryClient, saved, context),
  })
}

/**
 * Update an existing food item.
 *
 * Note: mutationFn is provided by registerMutationDefaults().
 */
export function useUpdateFood() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: mutationKeys.updateFood,
    scope: FOOD_WRITES_SCOPE,
    onMutate: async ({ id, data }: { id: string; data: FoodUpdate }) => {
      await queryClient.cancelQueries({ queryKey: foodsKeys.lists() })
      await queryClient.cancelQueries({ queryKey: foodsKeys.detail(id) })

      return { patch: patchFood(queryClient, id, data as Partial<Food>) }
    },
    onSuccess: () => onlineToast('Alimento aggiornato con successo'),
    onError: (error: Error, _variables: { id: string; data: FoodUpdate }, context) => {
      revertFoodPatch(queryClient, context?.patch)
      reportWriteError(error.message || 'Errore nell\'aggiornamento dell\'alimento')
    },
    onSettled: (saved: Food | undefined, _error, _variables, context) => settleFoodWrite(queryClient, saved, context),
  })
}

/**
 * Toglie un alimento dalla lista, registrandone l'esito quando c'è.
 *
 * Note: mutationFn is provided by registerMutationDefaults().
 */
export function useDeleteFood() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: mutationKeys.deleteFood,
    scope: FOOD_WRITES_SCOPE,
    onMutate: async ({ id }: DeleteFoodVariables) => {
      await queryClient.cancelQueries({ queryKey: foodsKeys.lists() })

      return { removal: removeFood(queryClient, id) }
    },
    onError: (error: Error, _variables: DeleteFoodVariables, context) => {
      restoreRemovedFood(queryClient, context?.removal)
      reportWriteError(error.message || 'Errore nell\'eliminazione dell\'alimento')
    },
    onSuccess: () => onlineToast('Alimento eliminato con successo'),
    onSettled: (saved: Food | undefined, _error, _variables, context) => settleFoodWrite(queryClient, saved, context),
  })
}

/**
 * Update food status (consumed, expired, wasted).
 *
 * Note: mutationFn is provided by registerMutationDefaults().
 */
export function useUpdateFoodStatus() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: mutationKeys.updateFoodStatus,
    scope: FOOD_WRITES_SCOPE,
    onMutate: async ({ id, status }: { id: string; status: Food['status'] }) => {
      await queryClient.cancelQueries({ queryKey: foodsKeys.lists() })
      await queryClient.cancelQueries({ queryKey: foodsKeys.detail(id) })

      const statusUpdate: Partial<Food> = { status }
      if (status === 'consumed') {
        statusUpdate.consumed_at = new Date().toISOString()
      }

      return { patch: patchFood(queryClient, id, statusUpdate) }
    },
    onSuccess: () => onlineToast('Stato aggiornato con successo'),
    onError: (error: Error, _variables: { id: string; status: Food['status'] }, context) => {
      revertFoodPatch(queryClient, context?.patch)
      reportWriteError(error.message || 'Errore nell\'aggiornamento dello stato')
    },
    onSettled: (saved: Food | undefined, _error, _variables, context) => settleFoodWrite(queryClient, saved, context),
  })
}
