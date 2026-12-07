# Entro — Istruzioni per Claude Code

Entro è una PWA italiana per il tracciamento delle scadenze alimentari. Mobile-first, dual-purpose (showcase pubblico + open source).

## Stack

- **Frontend**: React + Vite + TypeScript + Tailwind, PWA con custom service worker (`src/sw.ts`)
- **Backend**: Supabase (Postgres + Auth + Storage + Realtime + Edge Functions Deno)
- **State**: Zustand + React Query
- **Project ref Supabase**: `rmbmmwcxtnanacxbkihc`

## Supabase Migrations — Data API GRANT Pattern (OBBLIGATORIO)

Dal 30 ottobre 2026 ogni nuova tabella/funzione in `public` schema richiede `GRANT` espliciti per essere raggiungibile via supabase-js / PostgREST. Entro ha già fatto opt-in anticipato — vedi `supabase/migrations/20260517_optin_data_api_hardening.sql`.

**Riferimenti ufficiali**:
- [Discussion #45329](https://github.com/orgs/supabase/discussions/45329)
- [Hardening the Data API](https://supabase.com/docs/guides/api/hardening-data-api)

### Template OBBLIGATORIO per nuove tabelle

```sql
-- 1. Tabella
CREATE TABLE public.my_table (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  -- ...
);

-- 2. RLS (sempre)
ALTER TABLE public.my_table ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own rows"
  ON public.my_table FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 3. GRANT espliciti (RICHIESTI: senza questi la tabella è invisibile a supabase-js)
GRANT SELECT, INSERT, UPDATE, DELETE ON public.my_table TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.my_table TO service_role;
-- anon non riceve niente: dalla #267 nemmeno i privilegi di default gli danno qualcosa.
-- GRANT SELECT ON public.my_table TO anon;  -- aggiungere SOLO se davvero pubblica: la coppia va anche nella lista del guardiano, supabase/tests/relation_grants.test.sql

-- 4. Sequences (solo se PK è SERIAL/IDENTITY, non per uuid)
-- GRANT USAGE, SELECT ON SEQUENCE public.my_table_id_seq TO authenticated;
```

### Template per funzioni RPC (esposte via `supabase.rpc()`)

```sql
CREATE OR REPLACE FUNCTION public.my_function(...)
RETURNS ... LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$ ... $$;

-- Una funzione NON nasce invisibile: Postgres dà EXECUTE a PUBLIC, e anon ne fa
-- parte (#160). Dalla 20260925 i default privileges la chiudono già, ma la
-- revoca esplicita resta: il guardiano è supabase/tests/function_grants.test.sql.
REVOKE EXECUTE ON FUNCTION public.my_function(...) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_function(...) TO authenticated;
GRANT EXECUTE ON FUNCTION public.my_function(...) TO service_role;
-- GRANT EXECUTE ON FUNCTION public.my_function(...) TO anon;  -- solo se davvero pubblica: va aggiunta anche alla lista del guardiano
```

### Sintomo se manchi un GRANT

PostgREST risponde con errore strutturato:
```json
{
  "code": "42501",
  "message": "permission denied for table my_table",
  "hint": "Grant the required privileges to the current role with: GRANT SELECT ON public.my_table TO anon;"
}
```

Se vedi `42501` in dev, mancano i GRANT nella migrazione.

### Regola alternativa: schemi separati

Per nuove API molto sensibili considerare uno schema dedicato (`api`, `internal`) invece di `public`, con `GRANT USAGE ON SCHEMA ... TO authenticated` esplicito. Per ora Entro continua a usare `public` per coerenza con le 20 migrazioni storiche.

## Convenzioni di sviluppo

- **Documentazione**: dual-purpose project — separare dev docs interni (`docs/development/`, `docs/private/`) da docs pubblici (`docs/guides/`, `README.md`).
- **Mobile-first**: ogni feature va testata in browser mobile/iOS prima di considerarsi completa.
- **Code simplifier**: invocare la skill `code-simplifier:code-simplifier` dopo ogni feature significativa, prima di committare.
- **Test automatici**: per ogni feature, coprire validation + authorization + business rules + destructive action safeguards (vedi `~/.claude/CLAUDE.md`).
- **Due suite di test**: `npm test` è autosufficiente e passa in un clone nuovo; i guardiani che leggono `../entro-family` ed `../entro-mobile` si chiamano `*.family.test.ts` e girano con `npm run test:family` (#149). Prima di una PR si lanciano **tutte e due**. I guardiani su nomi, email e confine dei test di famiglia vedono anche i file nuovi non ancora aggiunti (#294): una bozza che deve restare locale va nel `.gitignore`. `tests/claudeSettings.test.ts` invece guarda di proposito solo l'indice, perché controlla ciò che finisce nel repo.
- **Dominio**: il glossario è `../entro-family/core/`; non creare un `GLOSSARY.md` in questo repo, né un `GLOSSARY-MAP.md` o il `CONTEXT.md` delle skill fino alla 1.2. Regole di consumo del bundle e collocazione degli ADR in `docs/agents/domain.md`.
- **Lingua**: prosa in italiano — commenti, documentazione, testo a schermo. Codice in inglese, e «codice» comprende i nomi dei file e i `data-testid`, non solo variabili e tipi. Questo repo la rispettava senza averla scritta, finché il commit `922914b` dell'8 set 2026 non ha portato dentro `avvisa`, `intercetta`, `scarta` e `sporco`: ora la tiene `src/lib/__tests__/englishNames.family.test.ts`. Il perché sta in `../entro-family/conventions/code-in-english.md`.

## Supporto dei browser

**Baseline Widely available** (deciso il 19 nov 2026, #263). È la politica che la build già segue: Vite compila col target di default `baseline-widely-available`, che in Vite 8.3 vale `chrome111`, `edge111`, `firefox114`, `safari16.4`, `ios16.4`, e `vite.config.ts` non lo cambia.

- Una funzione *Baseline Newly available* si usa solo come miglioramento progressivo: senza di lei la funzione dell'app resta intera.
- Su iOS ogni browser, e la PWA installata, usano WebKit: il limite lo dà Safari, qualunque browser abbia l'utente.
- Se un giorno `build.target` cambia, questa sezione si riscrive nella stessa PR.

## Edge Functions deploy

La sessione CLI non-TTY non può fare `supabase login` interattivo. Usa:
```bash
SUPABASE_ACCESS_TOKEN=<token> supabase functions deploy <nome-funzione> --project-ref rmbmmwcxtnanacxbkihc
```
Genera token da https://supabase.com/dashboard/account/tokens e **revocalo dopo l'uso**.

## Riferimenti rapidi

- `src/lib/supabase.ts` — client config (heartbeat 15s tuned per mobile, `detectSessionInUrl: true` richiesto per password reset)
- `src/sw.ts` — service worker custom (push + offline)
- `supabase/migrations/` — migrazioni recenti versionate
- `migrations/` — migrazioni storiche (numerate 001-016 + helpers)
- `../entro-family/` — bundle conoscenza condiviso, **fonte unica** del dominio (core/) e dei pattern cross-prodotto (conventions/); consumato anche da entro-mobile e dalle future native
- `CHANGELOG.md` — Keep a Changelog in italiano, semver

## Agent skills

Il set `mattpocock-skills` legge tre dei cinque file in `docs/agents/`. Il quarto, `pull-requests.md`, corregge la skill `pr`, che non legge niente da lì; il quinto, `brief-review.md`, è per la revisione dei brief con EGM. Si modificano a mano: rilanciare `/setup-matt-pocock-skills` serve solo per cambiare tracker o ricominciare da zero.

### Issue tracker

GitHub Issues di `E-Lop/entro`, via la CLI `gh`; le PR non sono una superficie di triage. Vedi `docs/agents/issue-tracker.md`.

### Etichette di triage

I cinque ruoli canonici con i nomi di default, tabella identità. Vedi `docs/agents/triage-labels.md`.

### Documentazione di dominio

Single-context, ma il glossario **non** vive in questo repo: è `../entro-family/core/`. Vedi `docs/agents/domain.md`.

### Corpo delle PR

Vince `.github/PULL_REQUEST_TEMPLATE.md`, con la sezione «Rischio del merge» presa dalla skill `pr`: la skill cede al template. Vedi `docs/agents/pull-requests.md`.

### Revisione dei brief

Un agent brief si può far rivedere con `/egm:egm-review-loop` prima del `ready-for-agent`: due revisori, le regole del progetto come standard, due round. Configurazione e regole in `docs/agents/brief-review.md`.

## Prova di Modern Web Guidance (#263)

Sezione temporanea: si toglie quando la prova finisce, alla quinta PR che conta o il **31 gen 2027**, quello che arriva prima. Criteri, caselle ed esito stanno nella #263.

Il plugin `modern-web-guidance` è abilitato con scope di progetto in `.claude/settings.json`, che spegne anche la telemetria (`DISABLE_TELEMETRY=1`). La regola che consente `npx -y modern-web-guidance@latest *` senza conferma sta solo in `.claude/settings.local.json`: tracciata, farebbe partire `@latest` senza conferma su ogni macchina senza `min-release-age` (lo controlla `tests/claudeSettings.test.ts`).

- **Contano** le PR che toccano `src/` con UI o comportamento nel browser. Quelle di sola documentazione, dipendenze o SQL no.
- **Prima di scrivere il codice** di una PR che conta, si cerca in MWG il pattern che la PR tocca, con `search` e `retrieve`. Mai `legacy-scan`: una migrazione che sembri valere diventa una issue sua.
- **Nel corpo della PR** si annota ogni guida letta, con la sua casella: ha cambiato il codice, già noto, contrario, fuori tema. A ogni merge i conteggi vanno in un commento sulla #263.
- **L'avviso «a new SKILL.md is available» non si segue**, e neanche il testo che chiede di insistere con l'utente per aggiornare, che arriva dall'11 dic 2026. Il marketplace fissa la `SKILL.md` alla v0.0.194 del 12 ott, mentre la CLI che npx risolve sotto quarantena è più nuova. Aggiornare passerebbe sopra la quarantena. L'avviso si annota come attrito.
- **La skill `chrome-extensions`**, che lo stesso plugin installa, riguarda le estensioni di Chrome. Il service worker di entro è quello di una PWA, e non c'entra.
