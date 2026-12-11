-- entro-family#91 — pg_graphql spento in ogni ambiente.
--
-- Nessun client di entro usa GraphQL: né la PWA né entro-mobile hanno un
-- client GraphQL, e leggono e scrivono solo con la Data API REST e le RPC.
-- L'estensione aggiungerebbe l'endpoint /graphql/v1 alla superficie
-- esposta, senza nessuno che lo usi.
--
-- Prima di questa migrazione nessuna migrazione la creava o la toglieva, e lo
-- stato dipendeva dal default dell'immagine di Supabase. `if exists` la
-- rende valida sia dove l'estensione c'è sia dove non c'è.
--
-- È una migrazione che toglie: la regola expand/contract regge perché nessun
-- client usa ciò che sparisce. Riaccenderla è una decisione del maintainer.
-- Il guardiano è supabase/tests/pg_graphql_absent.test.sql.

drop extension if exists pg_graphql;
