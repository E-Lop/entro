-- Guardiano di entro-family#91: pg_graphql resta spento in ogni ambiente.
--
-- Nessun client usa GraphQL (né la PWA né entro-mobile), e l'estensione
-- aggiungerebbe l'endpoint /graphql/v1 alla superficie della Data API. Un
-- progetto nuovo o un'immagine di Supabase che la riaccende di default fa
-- fallire questo test. Riaccenderla è una decisione del maintainer.
--
-- Gli schemi graphql e graphql_public restano anche senza l'estensione: li
-- crea l'inizializzazione di Supabase, e graphql_public.graphql è il
-- segnaposto che risponde «pg_graphql extension is not enabled.».
begin;
create extension if not exists pgtap with schema extensions;
select plan(1);

select is(
  (select count(*)::int from pg_extension where extname = 'pg_graphql'),
  0,
  'pg_graphql non è installata'
);

select * from finish();
rollback;
