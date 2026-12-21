import { describe, expect, it } from "vitest";
import { isContributionYearCoveredByPayments } from "@/lib/membership/membership-ledger-guard";

const pay2026 = (cents: number) => [{ amount_cents: cents, entry_date: "2026-10-26" }];

describe("isContributionYearCoveredByPayments", () => {
  it("deckt das Zahlungsjahr selbst ab", () => {
    expect(
      isContributionYearCoveredByPayments({
        startDate: "2026-10-24",
        feeCents: 1500,
        payments: pay2026(1500),
        targetYear: 2026,
      }),
    ).toBe(true);
  });

  it("15 € im Beitrittsjahr decken 2027 nicht ab (Freischaltung erlaubt)", () => {
    expect(
      isContributionYearCoveredByPayments({
        startDate: "2026-10-24",
        feeCents: 1500,
        payments: pay2026(1500),
        targetYear: 2027,
      }),
    ).toBe(false);
  });

  it("30 € im Beitrittsjahr decken zwei Jahre ab (Vorauszahlung blockiert 2027)", () => {
    expect(
      isContributionYearCoveredByPayments({
        startDate: "2026-10-13",
        feeCents: 1500,
        payments: pay2026(3000),
        targetYear: 2027,
      }),
    ).toBe(true);
  });

  it("Auslandsbeitrag 20 € deckt 2027 nicht ab", () => {
    expect(
      isContributionYearCoveredByPayments({
        startDate: "2026-10-20",
        feeCents: 2000,
        payments: pay2026(2000),
        targetYear: 2027,
      }),
    ).toBe(false);
  });

  it("ohne Zahlungen ist nichts gedeckt", () => {
    expect(
      isContributionYearCoveredByPayments({
        startDate: "2015-03-01",
        feeCents: 1500,
        payments: [],
        targetYear: 2027,
      }),
    ).toBe(false);
  });

  it("Jahre vor dem Beitritt gelten nicht als gedeckt", () => {
    expect(
      isContributionYearCoveredByPayments({
        startDate: "2026-10-24",
        feeCents: 1500,
        payments: pay2026(1500),
        targetYear: 2025,
      }),
    ).toBe(false);
  });

  it("zählt mehrere Zahlungen chronologisch zusammen", () => {
    expect(
      isContributionYearCoveredByPayments({
        startDate: "2026-03-08",
        feeCents: 1500,
        payments: [
          { amount_cents: 1500, entry_date: "2026-03-10" },
          { amount_cents: 1500, entry_date: "2027-02-01" },
        ],
        targetYear: 2027,
      }),
    ).toBe(true);
  });
});