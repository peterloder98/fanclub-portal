/**
 * Repariert den Vorgangsnummern-Zaehler (club_ledger_year_counters), falls er
 * hinter den vorhandenen entry_numbers herhinkt (Desync => Duplicate-Key =>
 * fälschlich "Buchhaltungs-Tabelle fehlt").
 *
 * Erhoeht last_seq pro Jahr NUR nach oben auf den echten Maxstand. Idempotent.
 *
 *   npx --yes tsx --env-file=.env.local scripts/fix-ledger-counter-desync.ts
 */
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceRoleKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
  process.exit(1);
}
const admin = createClient(url, serviceRoleKey);

async function main() {
  const { data: entries, error } = await admin
    .from("club_ledger_entries")
    .select("entry_number")
    .not("entry_number", "is", null)
    .limit(10000);
  if (error) {
    console.error("entries:", error.message);
    process.exit(1);
  }

  const maxByYear = new Map<number, number>();
  for (const e of entries ?? []) {
    const m = /^(\d{4})-(\d{4})$/.exec(String(e.entry_number ?? ""));
    if (!m) continue;
    const y = parseInt(m[1], 10);
    const seq = parseInt(m[2], 10);
    maxByYear.set(y, Math.max(maxByYear.get(y) ?? 0, seq));
  }

  const { data: counters } = await admin.from("club_ledger_year_counters").select("fiscal_year,last_seq");
  const counterByYear = new Map<number, number>(
    (counters ?? []).map((c: { fiscal_year: number; last_seq: number }) => [c.fiscal_year, c.last_seq]),
  );

  for (const [year, maxSeq] of [...maxByYear.entries()].sort((a, b) => a[0] - b[0])) {
    const current = counterByYear.get(year) ?? 0;
    if (current >= maxSeq) {
      console.log(`Jahr ${year}: Zaehler=${current} >= max=${maxSeq} — keine Aenderung.`);
      continue;
    }
    const { error: upErr } = counterByYear.has(year)
      ? await admin
          .from("club_ledger_year_counters")
          .update({ last_seq: maxSeq })
          .eq("fiscal_year", year)
      : await admin
          .from("club_ledger_year_counters")
          .insert({ fiscal_year: year, last_seq: maxSeq });
    if (upErr) console.error(`Jahr ${year}: UPDATE fehlgeschlagen:`, upErr.message);
    else console.log(`Jahr ${year}: Zaehler ${current} -> ${maxSeq} angehoben.`);
  }
  console.log("Fertig. Naechste Buchung erhaelt die erste freie Nummer.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
