-- Guardiano di entro-family#91: pg_graphql resta spento in ogni ambiente.
--
-- Nessun client usa GraphQL (né la PWA né entro-mobile), e con l'estensione
-- /graphql/v1 risponderebbe alle query sulla Data API. Un progetto nuovo o
-- un'immagine di Supabase che la accende di default non fanno fallire questo
-- test: lo spegnimento lo fa la migrazione 20261210120000_disable_pg_graphql,
-- che gira prima. Il test fallisce se una migrazione successiva la riaccende,
-- o se quella migrazione sparisce dove l'estensione è accesa.
-- Riaccenderla è una decisione del maintainer.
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
