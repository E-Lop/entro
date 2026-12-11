# Il cancello delle gare: l'ordine delle due sessioni si fissa guardando il
# database, non l'orologio (#301).
#
# Gli script di questa cartella facevano partire la prima chiamata, aspettavano
# 0,2 s e facevano partire la seconda. Su un runner lento l'avvio di psql costa
# più di 0,2 s, la seconda arriva prima al lock della lista e il giro va KO
# senza che la funzione abbia un difetto. Qui l'ordine si controlla:
#
#   1. una terza sessione, il cancello, prende un lock e si ferma;
#   2. la prima sessione fa la sua chiamata e poi si mette in coda al
#      cancello: da quel momento tiene il lock della lista e non committa;
#   3. la seconda parte solo quando la prima risulta in coda al cancello, e
#      il giro prosegue solo quando la seconda risulta bloccata dalla prima.
#      È la prova che le due chiamate si sovrappongono davvero;
#   4. il cancello si apre terminandone la sessione: la prima committa e la
#      seconda trova il lavoro fatto.
#
# Lo stato si legge da pg_stat_activity e pg_blocking_pids() come postgres:
# un superuser vede i wait event delle sessioni di ogni ruolo («Superusers
# ... can see all the information about all sessions», PostgreSQL 17,
# «The Cumulative Statistics System», 27.2.2, letto il 10 dic 2026). Una
# sessione in coda a un advisory lock ha wait_event 'advisory' (tabella 27.11).
# Le sessioni si riconoscono da application_name, che psql prende da
# PGAPPNAME.
#
# Si usa con `source`, dopo aver definito sql() come negli script.

RACE_GATE_KEY=301

# La riga da mettere dopo la chiamata della prima sessione: la tiene ferma, con
# la transazione aperta, finché il cancello non si apre. Shared, così non
# entra in conflitto con niente se non con il cancello, che è esclusivo.
GATE_HOLD="select pg_advisory_xact_lock_shared(${RACE_GATE_KEY}) \\g /dev/null"

# Aspetta che la condizione SQL sia vera, fino a 15 s. Un timeout dice a quale
# passo si è fermato e, con set -e, ferma lo script: i giri restanti non
# partono.
wait_for() {
  local step="$1" condition="$2" deadline=$((SECONDS + 15))
  until [[ "$(sql -c "select ${condition};")" == t ]]; do
    if (( SECONDS >= deadline )); then
      echo "timeout al passo «${step}»: la condizione non si è avverata in 15 s" >&2
      return 1
    fi
    sleep 0.05
  done
}

# Chiude il cancello. Senza argomenti tiene l'advisory lock; con un argomento
# esegue quell'SQL dentro una transazione, per esempio un FOR UPDATE sulle
# righe che le due chiamate devono prendere. In tutti e due i casi resta
# fermo in pg_sleep finché gate_open non termina la sua sessione.
gate_close() {
  local body="${1:-select pg_advisory_lock(${RACE_GATE_KEY}) \\g /dev/null}"
  PGAPPNAME=race-gate sql >/dev/null 2>&1 <<SQL &
begin;
${body}
select pg_sleep(120) \g /dev/null
commit;
SQL
  GATE_PID=$!
  wait_for 'il cancello è chiuso' \
    "exists (select 1 from pg_stat_activity where application_name = 'race-gate' and wait_event = 'PgSleep')"
}

gate_open() {
  sql -c "select pg_terminate_backend(pid) from pg_stat_activity where application_name = 'race-gate';" >/dev/null
  wait "$GATE_PID" 2>/dev/null || true
}

# La prima sessione ha fatto la chiamata ed è in coda al cancello.
FIRST_AT_GATE="exists (select 1 from pg_stat_activity
                        where application_name = 'race-first'
                          and wait_event_type = 'Lock' and wait_event = 'advisory')"

# La seconda sessione aspetta un lock che tiene la prima.
SECOND_BLOCKED_BY_FIRST="exists (select 1 from pg_stat_activity w, pg_stat_activity h
                                  where w.application_name = 'race-second'
                                    and h.application_name = 'race-first'
                                    and h.pid = any (pg_blocking_pids(w.pid)))"

# Tutte e due le sessioni aspettano un lock: per il cancello a righe.
BOTH_WAITING="(select count(*) from pg_stat_activity
               where application_name in ('race-first', 'race-second')
                 and wait_event_type = 'Lock') = 2"

# Per il trap: nessuna sessione delle gare resta aperta, anche su errore.
race_sessions_end() {
  sql -c "select pg_terminate_backend(pid) from pg_stat_activity where application_name like 'race-%';" >/dev/null 2>&1 || true
}
