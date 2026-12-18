import {
  contributionListStatusText,
  type ContributionYearFilterMode,
} from "@/lib/club/contribution-year-filter";
import type { ContributionStatus } from "@/lib/club/membership-contribution";
import {
  appRegistrationStatusLabel,
  type AppRegistrationStatus,
} from "@/lib/membership/app-registration";
import { membershipStatusLabel } from "@/lib/membership/provision-applicant";

/** Felder der Mitgliederliste, die in den CSV-Export wandern. */
export type MemberExportRow = {
  membership_number: string | null;
  first_name: string;
  last_name: string;
  birthdate: string | null;
  joined_at: string | null;
  email: string | null;
  membership_status: string | null;
  contribution_status: ContributionStatus | null;
  contribution_open_cents: number | null;
  contribution_paid_through_year: number | null;
  app_registration_status: AppRegistrationStatus;
  warning_count: number;
  no_app_access?: boolean;
};

const MEMBER_CSV_HEADER = [
  "Mitgliedsnr.",
  "Vorname",
  "Nachname",
  "Geburtsdatum",
  "E-Mail",
  "Beitritt",
  "Mitgliedsstatus",
  "Beitrag",
  "Offen_EUR",
  "Bezahlt_bis",
  "In_App",
  "Verwarnungen",
].join(";");

function csvEscape(value: string) {
  if (/[";\n\r]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
  return value;
}

function formatIsoDateDe(date: string | null) {
  if (!date) return "";
  const iso = date.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return date;
  const [y, m, d] = iso.split("-");
  return `${d}.${m}.${y}`;
}

function formatEuroCents(cents: number | null) {
  if (cents == null) return "";
  return (cents / 100).toFixed(2).replace(".", ",");
}

function contributionText(row: MemberExportRow) {
  if (!row.contribution_status) return "";
  const { headline, detail } = contributionListStatusText({
    status: row.contribution_status,
    paidThroughYear: row.contribution_paid_through_year,
  });
  return detail ? `${headline}, ${detail}` : headline;
}

/**
 * CSV der übergebenen (bereits gefilterten und sortierten) Mitgliederliste.
 * Semikolon-getrennt mit BOM, damit Excel die Umlaute korrekt öffnet.
 */
export function buildMembersCsv(rows: MemberExportRow[]): string {
  const lines = rows.map((row) =>
    [
      row.membership_number ?? "",
      row.first_name,
      row.last_name,
      formatIsoDateDe(row.birthdate),
      row.email ?? "",
      formatIsoDateDe(row.joined_at),
      row.membership_status ? membershipStatusLabel(row.membership_status) : "",
      contributionText(row),
      formatEuroCents(row.contribution_open_cents),
      row.contribution_paid_through_year != null
        ? String(row.contribution_paid_through_year)
        : "",
      appRegistrationStatusLabel(row.app_registration_status, {
        noAppAccess: row.no_app_access,
      }),
      String(row.warning_count),
    ]
      .map((cell) => csvEscape(String(cell)))
      .join(";"),
  );

  return `\uFEFF${MEMBER_CSV_HEADER}\n${lines.join("\n")}`;
}

/** Dateiname passend zum aktiven Beitragsfilter, z. B. mitgliederliste-2027-offen-2026-12-18.csv */
export function membersCsvFilename(input: {
  filter: ContributionYearFilterMode;
  year: number;
  date?: Date;
}) {
  const date = (input.date ?? new Date()).toISOString().slice(0, 10);
  const scope =
    input.filter === "covered"
      ? `-${input.year}-bezahlt`
      : input.filter === "not_covered"
        ? `-${input.year}-offen`
        : "";
  return `mitgliederliste${scope}-${date}.csv`;
}