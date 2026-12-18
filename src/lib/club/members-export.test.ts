import { describe, expect, it } from "vitest";
import {
  buildMembersCsv,
  membersCsvFilename,
  type MemberExportRow,
} from "@/lib/club/members-export";

function row(overrides: Partial<MemberExportRow> = {}): MemberExportRow {
  return {
    membership_number: "1024",
    first_name: "Janine",
    last_name: "Kieczka",
    birthdate: "1990-05-14",
    joined_at: "2015-03-01",
    email: "janine@example.org",
    membership_status: "active",
    contribution_status: "paid",
    contribution_open_cents: 0,
    contribution_paid_through_year: 2026,
    app_registration_status: "registered",
    warning_count: 0,
    no_app_access: false,
    ...overrides,
  };
}

describe("buildMembersCsv", () => {
  it("starts with BOM and header", () => {
    const csv = buildMembersCsv([]);
    expect(csv.startsWith("\uFEFFMitgliedsnr.;Vorname;Nachname;")).toBe(true);
    expect(csv).toContain("Offen_EUR;Bezahlt_bis;In_App;Verwarnungen");
  });

  it("formats dates, labels and amounts for Excel", () => {
    const csv = buildMembersCsv([row()]);
    const line = csv.split("\n")[1];
    expect(line).toBe(
      "1024;Janine;Kieczka;14.05.1990;janine@example.org;01.03.2015;Aktiv;" +
        "bezahlt bis 2026;0,00;2026;Registriert;0",
    );
  });

  it("escapes separators and quotes", () => {
    const csv = buildMembersCsv([
      row({
        last_name: 'Kieczka; "JJ"',
        contribution_status: "open",
        contribution_open_cents: 1500,
        contribution_paid_through_year: null,
      }),
    ]);
    const line = csv.split("\n")[1];
    expect(line).toContain('"Kieczka; ""JJ"""');
    expect(line).toContain("Beitrag offen;15,00;;");
  });

  it("marks members without app access", () => {
    const csv = buildMembersCsv([
      row({
        membership_status: "suspended",
        app_registration_status: "open",
        no_app_access: true,
        contribution_paid_through_year: null,
      }),
    ]);
    expect(csv.split("\n")[1]).toContain("App gesperrt");
    expect(csv.split("\n")[1]).toContain(";;Keiner;0");
  });
});

describe("membersCsvFilename", () => {
  it("reflects the active contribution filter", () => {
    const date = new Date("2026-12-18T10:00:00Z");
    expect(membersCsvFilename({ filter: "all", year: 2027, date })).toBe(
      "mitgliederliste-2026-12-18.csv",
    );
    expect(membersCsvFilename({ filter: "covered", year: 2027, date })).toBe(
      "mitgliederliste-2027-bezahlt-2026-12-18.csv",
    );
    expect(membersCsvFilename({ filter: "not_covered", year: 2027, date })).toBe(
      "mitgliederliste-2027-offen-2026-12-18.csv",
    );
  });
});