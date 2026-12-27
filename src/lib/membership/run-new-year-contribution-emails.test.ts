import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";

const mocks = vi.hoisted(() => ({
  sendEmailViaAccount: vi.fn(async () => ({ ok: true as const, skipped: false as const })),
  renderEmailFromTemplate: vi.fn(async () => ({
    subject: "Dein Mitgliedsbeitrag 2027 – Anni Perka Fanclub",
    text: "Bitte überweise deinen Beitrag.",
    html: "<p>Bitte überweise deinen Beitrag.</p>",
    signatureAttachment: null,
  })),
}));

vi.mock("@/lib/smtp/send-via-account", () => ({
  sendEmailViaAccount: mocks.sendEmailViaAccount,
}));

vi.mock("@/lib/email/render-template", () => ({
  renderEmailFromTemplate: mocks.renderEmailFromTemplate,
}));

import { runNewYearContributionEmails } from "./run-new-year-contribution-emails";

type Tables = {
  memberships: Record<string, unknown>[];
  profiles: Record<string, unknown>[];
  payments: Record<string, unknown>[];
  club_ledger_entries: Record<string, unknown>[];
};

function makeAdmin(tables: Tables) {
  const inserted: Record<string, unknown>[] = [];
  const admin = {
    from(table: keyof Tables | "membership_contribution_notices") {
      const builder = {
        select: () => builder,
        eq: () => builder,
        in: () => builder,
        insert: (row: Record<string, unknown>) => {
          inserted.push(row);
          return Promise.resolve({ error: null, data: null });
        },
        then: (
          onFulfilled: (value: { data: unknown[]; error: null }) => unknown,
          onRejected?: (reason: unknown) => unknown,
        ) => {
          const data =
            table === "membership_contribution_notices" ? [] : tables[table as keyof Tables] ?? [];
          return Promise.resolve({ data, error: null }).then(onFulfilled, onRejected);
        },
      };
      return builder;
    },
  };
  return { admin: admin as unknown as SupabaseClient, inserted };
}

const REF = new Date("2026-12-27T09:00:00+01:00");

const profil = (id: string, firstName: string, email: string) => ({
  id,
  first_name: firstName,
  last_name: "Test",
  email,
  gender: "w",
  membership_number: "10",
  billing_email: null,
  no_app_access: false,
});

const beitrag = (memberId: string, entryDate: string, amountCents: number) => ({
  member_id: memberId,
  amount_cents: amountCents,
  entry_date: entryDate,
  bookkeeping_status: "paid",
  payment_id: null,
});

describe("runNewYearContributionEmails", () => {
  beforeEach(() => {
    mocks.sendEmailViaAccount.mockClear();
    mocks.renderEmailFromTemplate.mockClear();
  });

  it("erinnert nur Mitglieder, die den Zieljahresbeitrag noch nicht bezahlt haben", async () => {
    const { admin, inserted } = makeAdmin({
      memberships: [
        { user_id: "bezahlt", start_date: "2026-03-08", fee_cents: 1500 },
        { user_id: "offen", start_date: "2026-03-08", fee_cents: 1500 },
      ],
      profiles: [
        profil("bezahlt", "Anna", "anna@example.de"),
        profil("offen", "Bodo", "bodo@example.de"),
      ],
      payments: [],
      club_ledger_entries: [
        beitrag("bezahlt", "2026-03-02", 1500),
        beitrag("bezahlt", "2026-12-20", 1500),
        beitrag("offen", "2026-03-04", 1500),
      ],
    });

    const result = await runNewYearContributionEmails(admin, { ref: REF });

    expect(result.sent).toBe(1);
    expect(result.skippedPaid).toBe(1);
    expect(result.failed).toBe(0);
    expect(mocks.sendEmailViaAccount).toHaveBeenCalledTimes(1);
    expect(mocks.sendEmailViaAccount).toHaveBeenCalledWith(
      expect.objectContaining({ to: "bodo@example.de", recipientUserId: "offen" }),
    );
    expect(inserted).toEqual([{ member_id: "offen", contribution_year: 2027, channel: "email" }]);
  });

  it("verschickt keine Erinnerung, wenn alle Mitglieder bezahlt haben", async () => {
    const { admin, inserted } = makeAdmin({
      memberships: [{ user_id: "bezahlt", start_date: "2026-03-08", fee_cents: 1500 }],
      profiles: [profil("bezahlt", "Anna", "anna@example.de")],
      payments: [],
      club_ledger_entries: [
        beitrag("bezahlt", "2026-03-02", 1500),
        beitrag("bezahlt", "2026-12-20", 1500),
      ],
    });

    const result = await runNewYearContributionEmails(admin, { ref: REF });

    expect(result.sent).toBe(0);
    expect(result.skippedPaid).toBe(1);
    expect(mocks.sendEmailViaAccount).not.toHaveBeenCalled();
    expect(inserted).toEqual([]);
  });
});
