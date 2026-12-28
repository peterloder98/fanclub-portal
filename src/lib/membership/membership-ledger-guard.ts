import type { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { allocatePaymentsAcrossYears } from "@/lib/club/membership-contribution";
import { resolveAnnualFeeCents } from "@/lib/payments/membership-fee-coverage";

type AdminClient = ReturnType<typeof createSupabaseAdminClient>;

/**
 * Grund, warum keine manuelle Beitragsbuchung angelegt werden darf.
 * - open_payment: offene Zahlung in der App (wird über Admin → Zahlungen gebucht)
 * - year_covered: Zieljahr ist durch bezahlte Zahlungen (z. B. Vorauszahlung) schon gedeckt
 */
export type MembershipBookingBlockReason = "open_payment" | "year_covered";

type FeePayment = { amount_cents: number; entry_date: string };

/**
 * Reine Logik: Deckt die Summe der bezahlten Beitragszahlungen das Zieljahr ab?
 * FIFO wie in der Beitragsberechnung — Überzahlung aus einem Jahr deckt das nächste.
 */
export function isContributionYearCoveredByPayments(input: {
  startDate: string | null;
  feeCents: number | null;
  payments: FeePayment[];
  targetYear: number;
}): boolean {
  const startYear = Number(String(input.startDate ?? "").slice(0, 4));
  const firstYear =
    Number.isFinite(startYear) && startYear > 0 ? startYear : input.targetYear;
  if (input.targetYear < firstYear) return false;

  const years: number[] = [];
  for (let y = firstYear; y <= input.targetYear; y++) years.push(y);

  const totalPaid = input.payments.reduce((sum, p) => sum + (p.amount_cents ?? 0), 0);
  const feeCents = resolveAnnualFeeCents(input.feeCents, totalPaid);
  if (feeCents <= 0) return false;

  const paidByYear = allocatePaymentsAcrossYears(
    input.payments.map((p) => ({
      member_id: "",
      amount_cents: p.amount_cents,
      entry_date: p.entry_date,
    })),
    years,
    feeCents,
  );
  return (paidByYear.get(input.targetYear) ?? 0) >= feeCents;
}

/**
 * Ermittelt das Beitragsjahr für die Duplikat-Prüfung einer Mitgliedsbeitrags-Buchung.
 * Vorrang hat eine Jahreszahl in der Beschreibung (z. B. „Beitrag 2027“) — so lässt sich
 * im Dezember das Folgejahr buchen, obwohl das Buchungsdatum noch im alten Jahr liegt.
 * Ohne Jahresangabe gilt das Jahr des Buchungsdatums.
 */
export function resolveContributionTargetYear(input: {
  description?: string | null;
  entryDate?: string | null;
}): number | null {
  const desc = input.description ?? "";
  const match = /(?:^|\D)((?:19|20)\d{2})(?!\d)/.exec(desc);
  if (match) return Number(match[1]);
  const year = Number(String(input.entryDate ?? "").slice(0, 4));
  return Number.isFinite(year) && year > 0 ? year : null;
}

/**
 * Prüft vor einer manuellen Mitgliedsbeitrags-Buchung, ob das gewünschte Jahr
 * bereits automatisch über das Zahlungssystem abgedeckt ist.
 * Nur dann blockieren — eine neue manuelle Buchung für ein offenes Jahr ist erlaubt.
 */
export async function membershipBookingBlockReason(
  admin: AdminClient,
  memberId: string,
  targetYear: number,
): Promise<MembershipBookingBlockReason | null> {
  const { data: open, error: openErr } = await admin
    .from("payments")
    .select("id")
    .eq("user_id", memberId)
    .eq("payment_type", "membership_fee")
    .in("payment_status", ["open", "pending"])
    .limit(1)
    .maybeSingle();
  if (openErr) {
    if (/payments|does not exist/i.test(openErr.message)) return null;
    throw new Error(openErr.message);
  }
  if (open?.id) return "open_payment";

  const { data: paid, error: paidErr } = await admin
    .from("payments")
    .select("amount_cents,paid_at,created_at")
    .eq("user_id", memberId)
    .eq("payment_type", "membership_fee")
    .in("payment_status", ["paid", "simulated"]);
  if (paidErr) {
    if (/payments|does not exist/i.test(paidErr.message)) return null;
    throw new Error(paidErr.message);
  }
  if (!paid?.length) return null;

  const { data: membership } = await admin
    .from("memberships")
    .select("start_date,fee_cents")
    .eq("user_id", memberId)
    .in("status", ["active", "applied", "suspended"])
    .order("end_date", { ascending: false })
    .limit(1)
    .maybeSingle();

  const payments: FeePayment[] = paid.map((p) => ({
    amount_cents: p.amount_cents ?? 0,
    entry_date: String(p.paid_at ?? p.created_at ?? "").slice(0, 10),
  }));

  const covered = isContributionYearCoveredByPayments({
    startDate: membership?.start_date ?? null,
    feeCents: membership?.fee_cents ?? null,
    payments,
    targetYear,
  });
  return covered ? "year_covered" : null;
}

/** Klartext-Hinweis, der als Aktions-Ergebnis beim Admin ankommt. */
export function membershipLedgerDuplicateHint(
  reason: MembershipBookingBlockReason,
  targetYear: number,
): string {
  if (reason === "open_payment") {
    return "Für dieses Mitglied gibt es eine offene Beitrags-Zahlung in der App. Bitte den Eingang unter Admin → Zahlungen bestätigen — dort wird die Buchung automatisch erstellt. Nicht zusätzlich in der Historie oder Buchhaltung buchen.";
  }
  return `Der Beitrag für ${targetYear} ist bei diesem Mitglied bereits über eine Zahlung in der App abgedeckt (z. B. Vorauszahlung). Bitte unter Admin → Zahlungen prüfen — nicht zusätzlich buchen.`;
}

/** @deprecated Nutze membershipBookingBlockReason — behält das alte, jahresunabhängige Verhalten. */
export async function memberHasAutomaticMembershipPaymentBooking(
  admin: AdminClient,
  memberId: string,
): Promise<boolean> {
  const { data: payment } = await admin
    .from("payments")
    .select("id")
    .eq("user_id", memberId)
    .eq("payment_type", "membership_fee")
    .in("payment_status", ["open", "paid", "pending", "simulated"])
    .limit(1)
    .maybeSingle();
  return Boolean(payment?.id);
}

export const MEMBERSHIP_LEDGER_DUPLICATE_HINT =
  "Für diese Person gibt es schon eine Beitrags-Zahlung in der App. Bitte den Eingang unter Admin → Zahlungen bestätigen — dort wird die Buchung automatisch erstellt. Nicht zusätzlich in der Historie oder Buchhaltung buchen.";