import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js'
import {
  assertLocalSupabase,
  LOCAL_ANON_KEY,
  LOCAL_SERVICE_ROLE_KEY,
  LOCAL_SUPABASE_URL,
} from './localSupabase.ts'

export { assertLocalSupabase }

const supabaseUrl = process.env.E2E_SUPABASE_URL ?? LOCAL_SUPABASE_URL
const serviceRoleKey = process.env.E2E_SUPABASE_SERVICE_ROLE_KEY ?? LOCAL_SERVICE_ROLE_KEY
const anonKey = process.env.E2E_SUPABASE_ANON_KEY ?? LOCAL_ANON_KEY

// Al caricamento del modulo, prima di ogni client: una spec che importa questi
// helper fallisce così prima di aprire una connessione.
assertLocalSupabase(supabaseUrl, serviceRoleKey)

// Esportato per lo script del seme (#234), che scrive gli alimenti dell'utente
// canonico e passa da qui per avere la stessa guardia.
export const adminClient = createClient(supabaseUrl, serviceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
})

/**
 * La password degli utenti E2E, e questa è la sua unica fonte: le spec la
 * importano, e `tests/e2ePassword.test.ts` fallisce se una ne scrive una sua.
 * Vale solo sullo stack locale. È una per repo: entro-mobile ha la sua.
 */
export const E2E_PASSWORD = 'E2ePassword!2026'

export interface E2EUser {
  id: string
  email: string
  password: string
}

export function createE2EEmail(): string {
  return `e2e-${Date.now()}-${crypto.randomUUID()}@example.test`
}

export async function createE2EUser(email: string, password: string): Promise<E2EUser> {
  await deleteE2EUserByEmail(email)

  const { data, error } = await adminClient.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: 'Utente E2E' },
  })

  if (error) {
    throw new Error(`Impossibile creare utente E2E. Supabase locale e' avviato? ${error.message}`)
  }
  if (!data.user) {
    throw new Error('Supabase non ha restituito l\'utente E2E creato')
  }

  return { id: data.user.id, email, password }
}

/** Una pagina di `auth.admin.listUsers()`, dal più recente (via service-role). */
export async function listUsersPage(page: number, perPage: number): Promise<User[]> {
  const { data, error } = await adminClient.auth.admin.listUsers({ page, perPage })
  if (error) {
    throw new Error(`Impossibile leggere gli utenti E2E. Supabase locale e' avviato? ${error.message}`)
  }
  return data.users
}

/**
 * L'utente con quella email, o `null`, cercato in **tutte** le pagine.
 *
 * `listUsers()` senza parametri restituisce solo i 50 utenti più recenti: un
 * utente più vecchio risultava inesistente, senza errore (#186). Si scorre
 * finché una pagina arriva più corta di `perPage`, e non si usa `nextPage`:
 * `@supabase/auth-js` 2.98 lo ricava dall'header `link` leggendo una cifra
 * sola, quindi dalla pagina 10 in poi è sbagliato. In modalità offset GoTrue
 * non mette un tetto a `per_page`, quindi una pagina corta è davvero l'ultima.
 */
export async function findUserByEmail(email: string, perPage = 1000): Promise<User | null> {
  for (let page = 1; ; page++) {
    const users = await listUsersPage(page, perPage)
    const user = users.find((candidate) => candidate.email === email)
    if (user) return user
    if (users.length < perPage) return null
  }
}

export async function deleteE2EUserByEmail(email: string): Promise<void> {
  const user = await findUserByEmail(email)
  if (!user) return

  const { error: deleteError } = await adminClient.auth.admin.deleteUser(user.id)
  if (deleteError) {
    throw new Error(`Impossibile eliminare l'utente E2E ${email}: ${deleteError.message}`)
  }
}

/**
 * Quanti alimenti ha davvero **nel database** l'utente con quella email.
 *
 * Serve perché entro persiste la cache di React Query: dopo un ricaricamento
 * una card inserita in modo ottimistico ricompare dal `localStorage` anche se
 * la scrittura è stata rifiutata. Vedere la card a schermo non prova che il
 * dato ci sia; solo questa interrogazione lo prova.
 */
export async function countFoodsByUserEmail(email: string): Promise<number> {
  const user = await findUserByEmail(email)
  if (!user) return 0

  const { count, error: countError } = await adminClient
    .from('foods')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', user.id)

  if (countError) throw new Error(`Impossibile contare i foods: ${countError.message}`)
  return count ?? 0
}

/**
 * Rende condivisa la lista personale dell'utente aggiungendo un secondo membro
 * (via service-role, bypassando RLS). Così l'app rileva `isInSharedList` e il
 * menu inviti mostra anche l'opzione "Abbandona lista condivisa".
 * Ritorna il co-membro creato, da eliminare nel teardown.
 */
export async function makeUserListShared(userId: string, coMemberPassword: string): Promise<E2EUser> {
  // Dalla #94 la lista personale la crea il trigger `on_auth_user_created`:
  // qui si riusa quella, invece di crearne una seconda. Due appartenenze per
  // lo stesso utente farebbero fallire `getUserList`, che usa `maybeSingle()`.
  const listId = await createListForUser(userId)

  const coMember = await createE2EUser(createE2EEmail(), coMemberPassword)
  // Chi entra in una lista altrui lascia la propria, come fa lo swap del
  // percorso di invito: senza questo il co-membro ne avrebbe due.
  await removeUserList(coMember.id)

  const { error: membersError } = await adminClient
    .from('list_members')
    .insert({ list_id: listId, user_id: coMember.id })

  if (membersError) {
    throw new Error(`Impossibile aggiungere i membri alla lista E2E: ${membersError.message}`)
  }

  return coMember
}

/**
 * Toglie a un utente la lista che il trigger gli ha dato.
 *
 * Serve ai test dello scenario «utente senza lista», che l'RPC di join
 * continua a supportare — ci si arriva dopo uno swap — ma che dalla #94 non è
 * più lo stato iniziale di un utente appena creato.
 */
export async function removeUserList(userId: string): Promise<void> {
  // Ogni errore si lancia: chi resta con la sua lista viene rifiutato dalle RPC
  // di join, e un test che si aspetta un rifiuto passerebbe per quello.
  const { data: membership, error: readError } = await adminClient
    .from('list_members')
    .select('list_id')
    .eq('user_id', userId)
    .maybeSingle()
  if (readError) throw new Error(`Impossibile leggere la lista E2E: ${readError.message}`)

  if (!membership?.list_id) return

  const { error: memberError } = await adminClient.from('list_members').delete().eq('user_id', userId)
  if (memberError) throw new Error(`Impossibile togliere il membro E2E: ${memberError.message}`)
  const { error: listError } = await adminClient.from('lists').delete().eq('id', membership.list_id)
  if (listError) throw new Error(`Impossibile togliere la lista E2E: ${listError.message}`)
}

/**
 * Toglie la riga di `userId` da `list_members` e lascia la lista, senza membri.
 *
 * È lo stato delle liste orfane nate prima della #184, quando un utente poteva
 * cancellare la propria riga. Dalla #184 un utente non ci arriva più, ma la
 * cancellazione dell'account le deve ancora portare via.
 */
export async function orphanUserList(userId: string): Promise<void> {
  await adminClient.from('list_members').delete().eq('user_id', userId)
}

/**
 * Crea una lista per `ownerId` e un invito pending indirizzato a `inviteeEmail`.
 * Ritorna il list_id. Usa il service-role (bypassa RLS).
 */
export async function seedPendingInviteByEmail(ownerId: string, inviteeEmail: string): Promise<string> {
  const { data: list, error: listError } = await adminClient
    .from('lists')
    .insert({ created_by: ownerId, name: 'Lista invito E2E' })
    .select('id')
    .single()
  if (listError || !list) throw new Error(`Impossibile creare la lista invito: ${listError?.message}`)

  await adminClient.from('list_members').insert({ list_id: list.id, user_id: ownerId })

  const { error: inviteError } = await adminClient.from('invites').insert({
    list_id: list.id,
    email: inviteeEmail,
    pending_user_email: inviteeEmail.toLowerCase(),
    token: `e2e-${crypto.randomUUID()}`,
    short_code: crypto.randomUUID().slice(0, 8).toUpperCase(),
    created_by: ownerId,
    status: 'pending',
    expires_at: new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString(),
  })
  if (inviteError) throw new Error(`Impossibile creare l'invito: ${inviteError.message}`)
  return list.id
}

/**
 * Client anonimo (ruolo `anon`), senza persistenza di sessione: usato come
 * base per l'autenticazione via password nei test e2e.
 */
export function anonClient(): SupabaseClient {
  return createClient(supabaseUrl, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}

/**
 * Autentica un client anonimo come l'utente indicato (email + password) e
 * restituisce il client autenticato, da usare per esercitare RPC/RLS con i
 * permessi reali dell'utente (non service-role).
 */
export async function signInAsUser(email: string, password: string): Promise<SupabaseClient> {
  const client = anonClient()
  const { error } = await client.auth.signInWithPassword({ email, password })
  if (error) {
    throw new Error(`Impossibile autenticarsi come ${email}: ${error.message}`)
  }
  return client
}

/**
 * Crea una lista con owner e un invito pending con short_code noto. Ritorna { listId, shortCode }.
 * `options.expiresAt` permette di seedare un invito già scaduto (default: +7 giorni).
 */
export async function seedPendingInviteByCode(
  ownerId: string,
  options?: { expiresAt?: Date },
): Promise<{ listId: string; shortCode: string }> {
  // La lista dell'owner esiste già: gliela dà il trigger alla creazione (#94).
  const listId = await createListForUser(ownerId)
  const shortCode = crypto.randomUUID().slice(0, 8).toUpperCase()
  const expiresAt = options?.expiresAt ?? new Date(Date.now() + 7 * 24 * 3600 * 1000)
  const { error } = await adminClient.from('invites').insert({
    list_id: listId,
    token: `e2e-${crypto.randomUUID()}`,
    short_code: shortCode,
    created_by: ownerId,
    status: 'pending',
    // il check constraint `valid_expiry` impone expires_at > created_at: per
    // seedare un invito già scaduto retrodatiamo anche created_at.
    created_at: expiresAt < new Date() ? new Date(expiresAt.getTime() - 3600_000).toISOString() : undefined,
    expires_at: expiresAt.toISOString(),
  })
  if (error) throw new Error(`Impossibile creare l'invito: ${error.message}`)
  return { listId, shortCode }
}

/**
 * Crea un ulteriore invito pending per una lista GIÀ esistente (stesso owner).
 * Usato per simulare un secondo link di invito verso una lista di cui l'utente
 * è già membro (es. link riutilizzato/duplicato). Ritorna lo short_code.
 */
export async function seedAdditionalInviteForList(
  listId: string,
  ownerId: string,
  options?: { expiresAt?: Date },
): Promise<string> {
  const shortCode = crypto.randomUUID().slice(0, 8).toUpperCase()
  const { error } = await adminClient.from('invites').insert({
    list_id: listId,
    token: `e2e-${crypto.randomUUID()}`,
    short_code: shortCode,
    created_by: ownerId,
    status: 'pending',
    expires_at: (options?.expiresAt ?? new Date(Date.now() + 7 * 24 * 3600 * 1000)).toISOString(),
  })
  if (error) throw new Error(`Impossibile creare l'invito aggiuntivo: ${error.message}`)
  return shortCode
}

/** True se la lista esiste ancora (via service-role). */
export async function listExists(listId: string): Promise<boolean> {
  const { data } = await adminClient.from('lists').select('id').eq('id', listId).maybeSingle()
  return data !== null
}

/**
 * Toglie una lista di prova con i suoi alimenti (via service-role).
 *
 * Serve dalla #152: cancellare un utente non porta più via le liste che ha
 * creato, quindi una lista condivisa sopravvive al teardown dei suoi membri.
 */
export async function deleteList(listId: string): Promise<void> {
  const { error } = await adminClient.from('lists').delete().eq('id', listId)
  if (error) throw new Error(`Impossibile togliere la lista di prova: ${error.message}`)
}

/** True se l'utente risulta membro della lista indicata (via service-role). */
export async function isMember(listId: string, userId: string): Promise<boolean> {
  const { data } = await adminClient
    .from('list_members')
    .select('id')
    .eq('list_id', listId)
    .eq('user_id', userId)
    .maybeSingle()
  return data !== null
}

/** Numero di righe list_members per (lista, utente) — per verificare l'assenza di duplicati. */
export async function countListMemberships(listId: string, userId: string): Promise<number> {
  const { count, error } = await adminClient
    .from('list_members')
    .select('id', { count: 'exact', head: true })
    .eq('list_id', listId)
    .eq('user_id', userId)
  if (error) throw new Error(`Impossibile contare le membership: ${error.message}`)
  return count ?? 0
}

/** Stato corrente dell'invito identificato da short_code (via service-role). */
export async function getInviteStatusByShortCode(shortCode: string): Promise<string | null> {
  const { data } = await adminClient
    .from('invites')
    .select('status')
    .eq('short_code', shortCode)
    .maybeSingle()
  return data?.status ?? null
}

/**
 * Aggiunge `n` foods a una lista (per testare food_count / cascade).
 * `category_id` è FK obbligatoria verso `public.categories` (schema baseline
 * 20260109): usiamo la categoria seed 'dairy'. `storage_location` accetta solo
 * 'fridge' | 'freezer' | 'pantry' (check constraint), non le label italiane.
 */
/**
 * La lista personale di un utente, creandola se non c'è.
 *
 * Dalla #94 la crea il trigger `on_auth_user_created`, quindi per un utente
 * appena creato **esiste già**: crearne un'altra darebbe due appartenenze allo
 * stesso utente, e `getUserList` — che usa `maybeSingle()` — fallirebbe con
 * «multiple rows». Resta il ramo che la crea, perché chi ha un invito pendente
 * dal trigger non la riceve.
 */
export async function createListForUser(ownerId: string): Promise<string> {
  const { data: existing } = await adminClient
    .from('list_members')
    .select('list_id')
    .eq('user_id', ownerId)
    .maybeSingle()

  if (existing?.list_id) return existing.list_id

  const { data: list, error } = await adminClient
    .from('lists')
    .insert({ created_by: ownerId, name: 'Lista E2E' })
    .select('id')
    .single()
  if (error || !list) throw new Error(`Impossibile creare la lista: ${error?.message}`)

  await adminClient.from('list_members').insert({ list_id: list.id, user_id: ownerId })
  return list.id
}

export async function seedFoods(listId: string, ownerId: string, n: number): Promise<void> {
  const { data: category, error: categoryError } = await adminClient
    .from('categories')
    .select('id')
    .eq('name', 'dairy')
    .single()
  if (categoryError || !category) {
    throw new Error(`Impossibile trovare la categoria seed 'dairy': ${categoryError?.message}`)
  }
  const rows = Array.from({ length: n }, (_, i) => ({
    list_id: listId,
    user_id: ownerId,
    name: `Food E2E ${i}`,
    category_id: category.id,
    storage_location: 'fridge',
    quantity: 1,
    quantity_unit: 'pz',
    expiry_date: new Date(Date.now() + 5 * 24 * 3600 * 1000).toISOString().slice(0, 10),
  }))
  const { error } = await adminClient.from('foods').insert(rows)
  if (error) throw new Error(`Impossibile creare i foods: ${error.message}`)
}

/** Un JPEG valido da 1×1: basta a far esistere l'oggetto, e il bucket accetta solo immagini. */
const TINY_JPEG = Buffer.from(
  '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=',
  'base64'
)

/**
 * Carica una foto nel bucket, nella cartella dell'utente, e ne restituisce il
 * percorso d'archivio — cioè ciò che va in `foods.image_url`.
 */
export async function uploadE2EFoodImage(
  userId: string,
  name: string,
  body: Buffer = TINY_JPEG
): Promise<string> {
  const path = `${userId}/${name}`
  const { error } = await adminClient.storage
    .from('food-images')
    .upload(path, body, { contentType: 'image/jpeg', upsert: true })
  if (error) throw new Error(`Impossibile caricare la foto di prova: ${error.message}`)
  return path
}

/** I nomi degli oggetti nella cartella `{userId}/` del bucket (via service-role). */
export async function listE2EFoodImages(userId: string): Promise<string[]> {
  const { data, error } = await adminClient.storage.from('food-images').list(userId)
  if (error) throw new Error(`Impossibile elencare le foto di prova: ${error.message}`)
  return (data ?? []).map((object) => `${userId}/${object.name}`)
}

/**
 * True se l'utente esiste ancora (via service-role). Per id e non per email:
 * `listUsers()` restituisce solo la prima pagina, e un utente oltre la prima
 * risulterebbe «cancellato» anche quando non lo è.
 */
export async function userExists(userId: string): Promise<boolean> {
  const { data, error } = await adminClient.auth.admin.getUserById(userId)
  if (error && error.status !== 404) {
    throw new Error(`Impossibile leggere l'utente E2E: ${error.message}`)
  }
  return Boolean(data?.user)
}

/** Toglie dal bucket le foto di prova: cancellare l'utente non cancella i suoi oggetti. */
export async function removeE2EFoodImages(paths: string[]): Promise<void> {
  if (paths.length === 0) return
  const { error } = await adminClient.storage.from('food-images').remove(paths)
  if (error) throw new Error(`Impossibile togliere le foto di prova: ${error.message}`)
}

/** Quanti alimenti della lista risultano tolti (`deleted_at` valorizzato) nel database. */
export async function countRemovedFoods(listId: string): Promise<number> {
  const { count, error } = await adminClient
    .from('foods')
    .select('id', { count: 'exact', head: true })
    .eq('list_id', listId)
    .not('deleted_at', 'is', null)
  if (error) throw new Error(`Impossibile contare gli alimenti tolti: ${error.message}`)
  return count ?? 0
}
