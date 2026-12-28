import { describe, expect, it } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { deletePaymentsForIds } from "./delete-application";
import { deleteMemberCompletely } from "./delete-member";

type Row = Record<string, unknown>;
type FakeTables = Record<string, Row[]>;

function makeFakeAdmin(initial: FakeTables) {
  const db: FakeTables = {};
  for (const [table, rows] of Object.entries(initial)) {
    db[table] = rows.map((row) => ({ ...row }));
  }
  const deletedUsers: string[] = [];

  function from(table: string) {
    if (!db[table]) db[table] = [];
    let op: "select" | "delete" | "update" = "select";
    let payload: Row = {};
    let single = false;
    const filters: Array<(row: Row) => boolean> = [];

    const execute = () => {
      const rows = db[table] ?? [];
      const matched = rows.filter((row) => filters.every((f) => f(row)));
      if (op === "delete") {
        const deletedIds = new Set(matched.map((r) => r.id));
        db[table] = rows.filter((row) => !matched.includes(row));
        // FK-Nachbildung: Profil gelöscht → Buchungen verlieren member_id
        if (table === "profiles") {
          for (const entry of db.club_ledger_entries ?? []) {
            if (deletedIds.has(entry.member_id)) entry.member_id = null;
          }
        }
        return { data: matched, error: null };
      }
      if (op === "update") {
        for (const row of matched) Object.assign(row, payload);
        return { data: matched, error: null };
      }
      return { data: single ? (matched[0] ?? null) : matched, error: null };
    };

    const builder = {
      select: () => builder,
      delete: () => {
        op = "delete";
        return builder;
      },
      update: (next: Row) => {
        op = "update";
        payload = next;
        return builder;
      },
      eq: (col: string, value: unknown) => {
        filters.push((row) => row[col] === value);
        return builder;
      },
      in: (col: string, values: unknown[]) => {
        filters.push((row) => values.includes(row[col]));
        return builder;
      },
      maybeSingle: () => {
        single = true;
        return builder;
      },
      order: () => builder,
      limit: () => builder,
      then: (
        onFulfilled: (value: { data: unknown; error: null }) => unknown,
        onRejected?: (reason: unknown) => unknown,
      ) => Promise.resolve(execute()).then(onFulfilled, onRejected),
    };
    return builder;
  }

  const admin = {
    from,
    auth: {
      admin: {
        deleteUser: async (id: string) => {
          deletedUsers.push(id);
          return { error: null };
        },
      },
    },
  };

  return { admin: admin as unknown as SupabaseClient, db, deletedUsers };
}

describe("deletePaymentsForIds", () => {
  it("behält gebuchte Buchungseinträge und löst nur die Zahlungs-Verknüpfung", async () => {
    const { admin, db } = makeFakeAdmin({
      payments: [{ id: "pay-1", user_id: "u-1", payment_status: "paid" }],
      payment_audit_log: [{ id: "aud-1", payment_id: "pay-1" }],
      club_ledger_entries: [
        {
          id: "led-1",
          member_id: "u-1",
          payment_id: "pay-1",
          bookkeeping_status: "paid",
          entry_type: "income",
          amount_cents: 1500,
          description: "Mitgliedsbeitrag · Anna Test · MITGLIED-2026-0001",
        },
      ],
    });

    await deletePaymentsForIds(admin, ["pay-1"]);

    expect(db.payments).toEqual([]);
    expect(db.payment_audit_log).toEqual([]);
    expect(db.club_ledger_entries).toHaveLength(1);
    expect(db.club_ledger_entries[0]).toMatchObject({
      id: "led-1",
      payment_id: null,
      amount_cents: 1500,
      bookkeeping_status: "paid",
    });
  });

  it("entfernt alte offene Vor-Buchungen unbezahlter Zahlungen", async () => {
    const { admin, db } = makeFakeAdmin({
      payments: [{ id: "pay-2", user_id: "u-2", payment_status: "open" }],
      payment_audit_log: [],
      club_ledger_entries: [
        { id: "led-2", payment_id: "pay-2", bookkeeping_status: "open" },
      ],
    });

    await deletePaymentsForIds(admin, ["pay-2"]);

    expect(db.payments).toEqual([]);
    expect(db.club_ledger_entries).toEqual([]);
  });
});

describe("deleteMemberCompletely", () => {
  it("löscht das Mitglied, Buchungen bleiben mit Namen erhalten", async () => {
    const { admin, db, deletedUsers } = makeFakeAdmin({
      profiles: [
        {
          id: "u-3",
          role: "member",
          first_name: "Max",
          last_name: "Muster",
          membership_number: "42",
        },
      ],
      memberships: [{ id: "m-1", user_id: "u-3", status: "inactive" }],
      payments: [{ id: "pay-3", user_id: "u-3", payment_status: "paid" }],
      payment_audit_log: [],
      membership_applications: [],
      merchandise_orders: [],
      member_activity_log: [],
      club_ledger_entries: [
        {
          id: "led-3",
          member_id: "u-3",
          payment_id: "pay-3",
          bookkeeping_status: "paid",
          entry_type: "income",
          amount_cents: 1500,
          description: "Beitrag 2026",
        },
        {
          id: "led-4",
          member_id: "u-3",
          payment_id: null,
          bookkeeping_status: "paid",
          entry_type: "income",
          amount_cents: 1500,
          description: "Mitgliedsbeitrag · Max Muster · MITGLIED-2026-0002",
        },
      ],
    });

    const result = await deleteMemberCompletely(admin, "u-3");

    expect(result.name).toBe("Max Muster");
    expect(db.profiles).toEqual([]);
    expect(db.memberships).toEqual([]);
    expect(db.payments).toEqual([]);
    expect(deletedUsers).toEqual(["u-3"]);
    expect(db.club_ledger_entries).toHaveLength(2);
    expect(db.club_ledger_entries[0]).toMatchObject({
      id: "led-3",
      member_id: null,
      payment_id: null,
      amount_cents: 1500,
      description: "Beitrag 2026 · Max Muster",
    });
    expect(db.club_ledger_entries[1]).toMatchObject({
      id: "led-4",
      member_id: null,
      description: "Mitgliedsbeitrag · Max Muster · MITGLIED-2026-0002",
    });
  });

  it("verwirft wartende Warteschlangen-Mails an das gelöschte Mitglied", async () => {
    const { admin, db } = makeFakeAdmin({
      profiles: [
        {
          id: "u-5",
          role: "member",
          first_name: "Lena",
          last_name: "Test",
          membership_number: "44",
          email: "Lena@Test.de",
        },
      ],
      memberships: [],
      payments: [],
      payment_audit_log: [],
      membership_applications: [],
      merchandise_orders: [],
      member_activity_log: [],
      club_ledger_entries: [],
      email_outbound_queue: [
        { id: "q-1", to_address: "lena@test.de", status: "pending" },
        { id: "q-2", to_address: "andere@test.de", status: "pending" },
        { id: "q-3", to_address: "lena@test.de", status: "sent" },
      ],
    });

    await deleteMemberCompletely(admin, "u-5");

    expect(db.email_outbound_queue.find((r) => r.id === "q-1")?.status).toBe("cancelled");
    expect(db.email_outbound_queue.find((r) => r.id === "q-2")?.status).toBe("pending");
    expect(db.email_outbound_queue.find((r) => r.id === "q-3")?.status).toBe("sent");
  });

  it("bricht bei Shop-Bestellungen ab, ohne vorher Zahlungen zu löschen", async () => {
    const { admin, db, deletedUsers } = makeFakeAdmin({
      profiles: [
        {
          id: "u-4",
          role: "member",
          first_name: "Eva",
          last_name: "Test",
          membership_number: "43",
        },
      ],
      memberships: [{ id: "m-2", user_id: "u-4", status: "inactive" }],
      payments: [{ id: "pay-4", user_id: "u-4", payment_status: "paid" }],
      payment_audit_log: [],
      membership_applications: [],
      merchandise_orders: [{ id: "order-1", user_id: "u-4" }],
      member_activity_log: [],
      club_ledger_entries: [
        {
          id: "led-5",
          member_id: "u-4",
          payment_id: "pay-4",
          bookkeeping_status: "paid",
          description: "Beitrag 2026 · Eva Test",
        },
      ],
    });

    await expect(deleteMemberCompletely(admin, "u-4")).rejects.toThrow(/Shop-Bestellungen/);

    expect(db.profiles).toHaveLength(1);
    expect(db.payments).toHaveLength(1);
    expect(db.club_ledger_entries).toHaveLength(1);
    expect(db.club_ledger_entries[0].payment_id).toBe("pay-4");
    expect(deletedUsers).toEqual([]);
  });
});
