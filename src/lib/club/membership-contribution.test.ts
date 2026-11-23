import { describe, expect, it } from "vitest";
import {
  contributionListFilterYears,
  contributionListSortKey,
  contributionListStatusText,
  defaultContributionFilterYear,
  matchesContributionYearFilter,
} from "./contribution-year-filter";
import {
  allocatePaymentsAcrossYears,
  buildOpenContributionsBlock,
  computeMemberContributionYears,
  computeYearContribution,
  contributionYearsForMember,
  deriveContributionStatus,
  dueDateForContributionYear,
  formatMembershipPaymentReference,
  membershipLedgerRowCountsAsPaid,
  resolveMemberPaymentReference,
  paymentBelongsToCalendarYear,
  paymentDeadlineForContributionYear,
  pickPrimaryContribution,
  summarizeContributionYears,
} from "./membership-contribution";

describe("calendar year contributions", () => {
  const profile = {
    id: "u1",
    first_name: "Sabine",
    last_name: "Müller",
    membership_number: "42",
  };

  it("due date is join date in entry year, Jan 1 otherwise", () => {
    expect(dueDateForContributionYear(2026, "2026-11-15")).toBe("2026-11-15");
    expect(dueDateForContributionYear(2027, "2026-11-15")).toBe("2027-01-01");
  });

  it("payment deadline is 14 days after due date", () => {
    expect(paymentDeadlineForContributionYear(2027, "2026-06-01")).toBe("2027-01-15");
    expect(paymentDeadlineForContributionYear(2026, "2026-11-15")).toBe("2026-11-29");
  });

  it("lists years from join year through current year", () => {
    const ref = new Date("2027-03-01T12:00:00");
    expect(contributionYearsForMember("2025-08-10", ref)).toEqual([2025, 2026, 2027]);
  });

  it("lists only the current year when join date is today (applicant / no prior years)", () => {
    const ref = new Date("2026-08-14T12:00:00");
    expect(contributionYearsForMember("2026-08-14", ref)).toEqual([2026]);
  });

  it("assigns payments by calendar year of entry_date", () => {
    expect(paymentBelongsToCalendarYear("2026-05-01", 2026)).toBe(true);
    expect(paymentBelongsToCalendarYear("2026-05-01", 2027)).toBe(false);
  });

  it("marks overdue after 14 days past due", () => {
    const due = "2027-01-01";
    expect(deriveContributionStatus(1500, 0, due, new Date("2027-01-14T12:00:00"))).toBe("open");
    expect(deriveContributionStatus(1500, 0, due, new Date("2027-01-16T12:00:00"))).toBe("overdue");
  });

  it("formats payment reference", () => {
    expect(formatMembershipPaymentReference(2027, "42", "Sabine", "Müller")).toBe(
      "Mitgliedsbeitrag / Sabine Müller",
    );
  });

  it("resolves payment reference from member data when contribution missing", () => {
    expect(
      resolveMemberPaymentReference({
        calendarYear: 2027,
        membershipNumber: "42",
        firstName: "Sabine",
        lastName: "Müller",
      }),
    ).toBe("Mitgliedsbeitrag / Sabine Müller");
    expect(
      resolveMemberPaymentReference({
        calendarYear: 2027,
        membershipNumber: "42",
        firstName: "Sabine",
        lastName: "Müller",
        fromContribution: "Beitrag 2027, Nr. 42, Sabine Müller",
      }),
    ).toBe("Mitgliedsbeitrag / Sabine Müller");
  });

  it("picks oldest overdue year first", () => {
    const y2026 = computeYearContribution(profile, "2026-06-01", 1500, 2026, [], new Date("2027-02-01"));
    const y2027 = computeYearContribution(profile, "2026-06-01", 1500, 2027, [], new Date("2027-02-01"));
    const primary = pickPrimaryContribution([y2027, y2026]);
    expect(primary?.calendarYear).toBe(2026);
    expect(primary?.status).toBe("overdue");
  });

  it("counts open ledger rows when linked payment is paid", () => {
    const paidIds = new Set(["pay-1"]);
    expect(
      membershipLedgerRowCountsAsPaid({ bookkeeping_status: "open", payment_id: "pay-1" }, paidIds),
    ).toBe(true);
    expect(
      membershipLedgerRowCountsAsPaid({ bookkeeping_status: "open", payment_id: "pay-2" }, paidIds),
    ).toBe(false);
    expect(membershipLedgerRowCountsAsPaid({ bookkeeping_status: "paid", payment_id: null }, paidIds)).toBe(
      true,
    );
    expect(
      membershipLedgerRowCountsAsPaid({ bookkeeping_status: "cancelled", payment_id: null }, paidIds),
    ).toBe(false);
  });

  it("allocates a double fee across two calendar years", () => {
    const paid = allocatePaymentsAcrossYears(
      [{ member_id: "u1", amount_cents: 3000, entry_date: "2026-08-18" }],
      [2026, 2027],
      1500,
    );
    expect(paid.get(2026)).toBe(1500);
    expect(paid.get(2027)).toBe(1500);
  });

  it("marks both years paid when 30 € was transferred for a 2026 join", () => {
    const years = computeMemberContributionYears(
      profile,
      "2026-08-16",
      1500,
      [{ member_id: "u1", amount_cents: 3000, entry_date: "2026-08-18" }],
      new Date("2026-08-20T12:00:00"),
    );
    expect(years.map((y) => y.calendarYear)).toEqual([2026, 2027]);
    expect(years.every((y) => y.status === "paid")).toBe(true);
  });

  const refNovember2026 = new Date("2026-11-23T12:00:00+01:00");

  function listSummary(
    start: string,
    feeCents: number,
    payments: { amount_cents: number; entry_date: string }[],
    ref = refNovember2026,
  ) {
    const years = computeMemberContributionYears(
      profile,
      start,
      feeCents,
      payments.map((payment) => ({ member_id: profile.id, ...payment })),
      ref,
    );
    return { years, summary: summarizeContributionYears(years) };
  }

  it("does not invent an open 2027 row for a single annual fee in November 2026", () => {
    const { years, summary } = listSummary("2026-01-15", 1500, [
      { amount_cents: 1500, entry_date: "2026-02-01" },
    ]);
    expect(years.map((year) => year.calendarYear)).toEqual([2026]);
    expect(summary.status).toBe("paid");
    expect(summary.paidThroughYear).toBe(2026);
    expect(contributionListStatusText(summary)).toEqual({
      headline: "bezahlt bis 2026",
      detail: null,
    });
    expect(contributionListStatusText(summary).headline.includes("2027")).toBe(false);
    expect(
      matchesContributionYearFilter({
        mode: "covered",
        year: 2027,
        membershipStatus: "active",
        paidThroughYear: summary.paidThroughYear,
      }),
    ).toBe(false);
    expect(
      matchesContributionYearFilter({
        mode: "not_covered",
        year: 2027,
        membershipStatus: "active",
        paidThroughYear: summary.paidThroughYear,
      }),
    ).toBe(true);
  });

  it("shows bezahlt bis 2027 when a double fee already covers the next year", () => {
    const de = listSummary("2026-01-15", 1500, [{ amount_cents: 3000, entry_date: "2026-02-01" }]);
    expect(de.years.map((year) => year.calendarYear)).toEqual([2026, 2027]);
    expect(de.summary.paidThroughYear).toBe(2027);
    expect(de.summary.status).toBe("paid");
    expect(contributionListStatusText(de.summary).headline).toBe("bezahlt bis 2027");

    const abroad = listSummary("2026-03-01", 2000, [{ amount_cents: 4000, entry_date: "2026-03-04" }]);
    expect(abroad.summary.paidThroughYear).toBe(2027);
    expect(
      matchesContributionYearFilter({
        mode: "covered",
        year: 2027,
        membershipStatus: "active",
        paidThroughYear: abroad.summary.paidThroughYear,
      }),
    ).toBe(true);
  });

  it("keeps an earlier paid-through year when the current year is still overdue", () => {
    const { years, summary } = listSummary("2024-04-01", 1500, [
      { amount_cents: 1500, entry_date: "2024-04-02" },
    ]);
    expect(years.map((year) => year.calendarYear)).toEqual([2024, 2025, 2026]);
    expect(years.find((year) => year.calendarYear === 2027)).toBeUndefined();
    expect(summary.paidThroughYear).toBe(2024);
    expect(summary.status).toBe("overdue");
    expect(contributionListStatusText(summary)).toEqual({
      headline: "Beitrag überfällig",
      detail: "bezahlt bis 2024",
    });
  });

  it("filters 2027 with the same rule as the member list", () => {
    const paid2027 = 2027;
    const paid2026 = 2026;
    expect(
      matchesContributionYearFilter({
        mode: "all",
        year: 2027,
        membershipStatus: "applied",
        paidThroughYear: null,
      }),
    ).toBe(true);
    expect(
      matchesContributionYearFilter({
        mode: "covered",
        year: 2027,
        membershipStatus: "suspended",
        paidThroughYear: paid2027,
      }),
    ).toBe(true);
    expect(
      matchesContributionYearFilter({
        mode: "not_covered",
        year: 2027,
        membershipStatus: "applied",
        paidThroughYear: paid2026,
      }),
    ).toBe(false);
    expect(
      matchesContributionYearFilter({
        mode: "not_covered",
        year: 2027,
        membershipStatus: "suspended",
        paidThroughYear: null,
      }),
    ).toBe(false);
    expect(
      matchesContributionYearFilter({
        mode: "not_covered",
        year: 2027,
        membershipStatus: "active",
        paidThroughYear: paid2027,
      }),
    ).toBe(false);
    expect(
      matchesContributionYearFilter({
        mode: "covered",
        year: 2026,
        membershipStatus: "active",
        paidThroughYear: paid2027,
      }),
    ).toBe(true);
  });

  it("sorts the Beitrag column by paid-through year, then by open state", () => {
    const keys = [
      contributionListSortKey({ status: "paid", paidThroughYear: 2027 }),
      contributionListSortKey({ status: "overdue", paidThroughYear: 2024 }),
      contributionListSortKey({ status: "paid", paidThroughYear: 2026 }),
      contributionListSortKey({ status: "open", paidThroughYear: null }),
    ];
    expect([...keys].sort((a, b) => a.localeCompare(b, "de", { numeric: true }))).toEqual([
      contributionListSortKey({ status: "open", paidThroughYear: null }),
      contributionListSortKey({ status: "overdue", paidThroughYear: 2024 }),
      contributionListSortKey({ status: "paid", paidThroughYear: 2026 }),
      contributionListSortKey({ status: "paid", paidThroughYear: 2027 }),
    ]);
  });

  it("offers the current and next Berlin year, defaulting to next year from November", () => {
    expect(contributionListFilterYears(new Date("2026-11-23T12:00:00+01:00"))).toEqual([2026, 2027]);
    expect(defaultContributionFilterYear(new Date("2026-11-23T12:00:00+01:00"))).toBe(2027);
    expect(defaultContributionFilterYear(new Date("2026-06-01T12:00:00+02:00"))).toBe(2026);
    expect(contributionListFilterYears(new Date("2027-02-01T12:00:00+01:00"))).toEqual([2027, 2028]);
    expect(defaultContributionFilterYear(new Date("2027-02-01T12:00:00+01:00"))).toBe(2027);
  });
});
