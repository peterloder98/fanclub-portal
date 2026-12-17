-- Härtet die Vorgangsnummern-Generierung (club_ledger_entries.entry_number).
--
-- Hintergrund: Wenn club_ledger_year_counters.last_seq hinter den bereits
-- vorhandenen entry_numbers eines Jahres herliegt (Desync, z. B. nach Import/
-- Backfill), vergibt der Insert-Trigger eine belegte Nummer -> Duplicate-Key
-- auf den Unique-Index -> neue Buchungen schlugen fehl (App meldete fälschlich
-- "Buchhaltungs-Tabelle fehlt").
--
-- Diese Migration:
--   1) setzt die Zähler auf den echten Maxstand zurück (Re-Sync), und
--   2) macht allocate_ledger_entry_number selbstheilend: liegt der Zähler
--      hinter der höchsten vorhandenen Nummer des Jahres, wird er automatisch
--      darüber angehoben. Ein Desync blockiert damit nie wieder Buchungen.
--
-- Im Supabase SQL Editor ausführen (nach 074/075_ledger_entry_number*).

-- 1) Zähler aus vorhandenen Nummern re-syncen (nur nach oben).
insert into public.club_ledger_year_counters (fiscal_year, last_seq)
select
  split_part(entry_number, '-', 1)::int as fiscal_year,
  max(split_part(entry_number, '-', 2)::int) as last_seq
from public.club_ledger_entries
where entry_number is not null
  and entry_number ~ '^\d{4}-\d{4}$'
group by 1
on conflict (fiscal_year) do update
  set last_seq = greatest(public.club_ledger_year_counters.last_seq, excluded.last_seq);

-- 2) Selbstheilende Allokation.
create or replace function public.allocate_ledger_entry_number(p_entry_date date)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_year int;
  v_seq int;
  v_max_in_year int;
begin
  v_year := extract(year from coalesce(p_entry_date, current_date))::int;

  insert into public.club_ledger_year_counters (fiscal_year, last_seq)
  values (v_year, 0)
  on conflict (fiscal_year) do nothing;

  update public.club_ledger_year_counters
  set last_seq = last_seq + 1
  where fiscal_year = v_year
  returning last_seq into v_seq;

  -- Selbstheilend: falls der Zähler hinter vorhandenen Nummern liegt,
  -- über die höchste bestehende Nummer dieses Jahres anheben.
  select coalesce(max(split_part(entry_number, '-', 2)::int), 0)
    into v_max_in_year
  from public.club_ledger_entries
  where entry_number ~ ('^' || v_year::text || '-\d{4}$');

  if v_seq <= v_max_in_year then
    v_seq := v_max_in_year + 1;
    update public.club_ledger_year_counters
    set last_seq = v_seq
    where fiscal_year = v_year;
  end if;

  return v_year::text || '-' || lpad(v_seq::text, 4, '0');
end;
$$;
