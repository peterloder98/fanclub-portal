import { BERLIN_TZ } from "@/lib/datetime/berlin";
import type { ContributionStatus } from "@/lib/club/membership-contribution";

/** Filtermode in der Mitgliederliste. „Alle“ blendet niemanden aus. */
export type ContributionYearFilterMode = "all" | "covered" | "not_covered";

export type ContributionListStatusText = {
  /** Hauptzeile in der Spalte Beitrag. */
  headline: string;
  /** Zweite Zeile, nur wenn das laufende Jahr noch fehlt und ein früheres Jahr schon bezahlt ist. */
  detail: string | null;
};

function berlinYearMonth(ref: Date): { year: number; month: number } {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: BERLIN_TZ,
    year: "numeric",
    month: "2-digit",
  }).formatToParts(ref);
  const year = Number(parts.find((part) => part.type === "year")?.value);
  const month = Number(parts.find((part) => part.type === "month")?.value);
  if (!Number.isFinite(year) || !Number.isFinite(month)) {
    return { year: ref.getFullYear(), month: ref.getMonth() + 1 };
  }
  return { year, month };
}

/** Laufendes und kommendes Kalenderjahr (Europe/Berlin) für die Jahresauswahl. */
export function contributionListFilterYears(ref = new Date()): number[] {
  const { year } = berlinYearMonth(ref);
  return [year, year + 1];
}

/**
 * Ab November steht die Jahresauswahl auf dem kommenden Jahr, sonst auf dem laufenden.
 * Der Filter selbst bleibt auf „Alle“.
 */
export function defaultContributionFilterYear(ref = new Date()): number {
  const { year, month } = berlinYearMonth(ref);
  return month >= 11 ? year + 1 : year;
}

/** True, wenn die bestätigten Beiträge dieses Kalenderjahr schon vollständig abdecken. */
export function memberCoversContributionYear(
  paidThroughYear: number | null | undefined,
  year: number,
): boolean {
  return typeof paidThroughYear === "number" && paidThroughYear >= year;
}

/**
 * Dieselbe Regel wie die Mitgliederliste.
 * „bezahlt“: das Geld reicht mindestens bis zum gewählten Jahr.
 * „noch nicht“: nur aktive Mitglieder, bei denen das Jahr noch nicht abgedeckt ist.
 */
export function matchesContributionYearFilter(input: {
  mode: ContributionYearFilterMode;
  year: number;
  membershipStatus: string | null;
  paidThroughYear: number | null;
}): boolean {
  if (input.mode === "all") return true;
  const covers = memberCoversContributionYear(input.paidThroughYear, input.year);
  if (input.mode === "covered") return covers;
  return input.membershipStatus === "active" && !covers;
}

/** Text der Spalte Beitrag. Ein noch nicht fälliges Jahr wird nicht als „offen“ beschriftet. */
export function contributionListStatusText(input: {
  status: ContributionStatus;
  paidThroughYear: number | null;
}): ContributionListStatusText {
  const paidThrough =
    input.paidThroughYear != null ? `bezahlt bis ${input.paidThroughYear}` : null;
  if (input.status === "paid") {
    return { headline: paidThrough ?? "Beitrag bezahlt", detail: null };
  }
  const headline = input.status === "overdue" ? "Beitrag überfällig" : "Beitrag offen";
  return { headline, detail: paidThrough };
}

/**
 * Sortierung der Spalte Beitrag: zuerst „bezahlt bis“ (leer ganz vorn bei aufsteigend),
 * bei gleichem Jahr überfällig, dann offen, dann bezahlt.
 */
export function contributionListSortKey(input: {
  status: ContributionStatus | null;
  paidThroughYear: number | null;
}): string {
  const year =
    input.paidThroughYear == null ? "0000" : String(input.paidThroughYear).padStart(4, "0");
  const rank =
    input.status === "overdue" ? "0" : input.status === "open" ? "1" : input.status === "paid" ? "2" : "3";
  return `${year}-${rank}`;
}
