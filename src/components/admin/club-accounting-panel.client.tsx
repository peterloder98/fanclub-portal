"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Pencil, Trash2 } from "lucide-react";
import { AdminIconButton } from "@/components/admin/admin-icon-button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  addClubLedgerEntry,
  deleteClubLedgerEntry,
  updateClubLedgerEntry,
} from "@/app/(app)/admin/members/detail-actions";
import { cn } from "@/lib/cn";
import {
  filterLedgerByPeriod,
  formatEur,
  ledgerYearOptions,
  formatLedgerEntryNumber,
  LEDGER_CATEGORY_LABELS,
  sumLedgerRows,
  type ClubLedgerRow,
  type LedgerCategory,
  type LedgerPeriodMode,
} from "@/lib/club/ledger";
import type { MemberContributionInfo } from "@/lib/club/membership-contribution";
import type { OpenMeetingCharge } from "@/lib/club/meeting-charges";
import { ContributionStatusBadge } from "@/components/admin/contribution-status-badge";
import { ReceiptLink } from "@/components/admin/receipt-link";
import {
  DocumentUploadField,
  uploadClubDocument,
} from "@/components/ui/document-upload-field";
import { decimalInputProps, sanitizeDecimalInput } from "@/lib/input/decimal-input";
import { formatBerlinDate } from "@/lib/datetime/berlin";
import { EmptyState } from "@/components/ui/empty-state";
import { exportClubLedgerCsvAction } from "@/app/(app)/admin/members/detail-actions";
import { summarizeLedgerByMonth } from "@/lib/club/ledger-export";
import {
  computeAccountingBalance,
  filterAccountingBalanceRows,
  filterAccountingRows,
  type AccountingSettings,
} from "@/lib/club/accounting-settings";
import { saveAccountingSetupAction } from "@/app/(app)/admin/accounting/actions";

const MONTHS = [
  "Januar",
  "Februar",
  "März",
  "April",
  "Mai",
  "Juni",
  "Juli",
  "August",
  "September",
  "Oktober",
  "November",
  "Dezember",
];

type LedgerSortKey =
  | "entry_number"
  | "entry_date"
  | "entry_type"
  | "amount_cents"
  | "category"
  | "description";

function formatDE(date: string | null) {
  if (!date) return "—";
  const [y, m, d] = date.split("-");
  return `${d}.${m}.${y}`;
}

function compareStr(a: string, b: string) {
  return a.localeCompare(b, "de", { numeric: true, sensitivity: "base" });
}

function SortBtn({
  label,
  active,
  dir,
  onClick,
}: {
  label: string;
  active: boolean;
  dir: "asc" | "desc";
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1 font-semibold text-slate-700 hover:text-fc-navy",
        active && "text-fc-blue",
      )}
    >
      {label}
      {active ? <span className="text-[10px]">{dir === "asc" ? "▲" : "▼"}</span> : null}
    </button>
  );
}

export function ClubAccountingPanel({
  entries,
  openContributions,
  openMeetingCharges = [],
  ledgerAvailable,
  accountingSettings,
}: {
  entries: ClubLedgerRow[];
  openContributions: MemberContributionInfo[];
  openMeetingCharges?: OpenMeetingCharge[];
  ledgerAvailable: boolean;
  accountingSettings: AccountingSettings;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [periodMode, setPeriodMode] = useState<LedgerPeriodMode>("year");
  const now = new Date();
  const [filterYear, setFilterYear] = useState(now.getFullYear());
  const [filterMonth, setFilterMonth] = useState(now.getMonth() + 1);
  const [ledgerType, setLedgerType] = useState<"income" | "expense">("income");
  const [ledgerAmount, setLedgerAmount] = useState("");
  const [ledgerDesc, setLedgerDesc] = useState("");
  const [ledgerCategory, setLedgerCategory] = useState<LedgerCategory>("general");
  const [ledgerDate, setLedgerDate] = useState(now.toISOString().slice(0, 10));
  const [receiptPath, setReceiptPath] = useState<string | null>(null);
  const [sort, setSort] = useState<{ key: LedgerSortKey; dir: "asc" | "desc" }>({
    key: "entry_date",
    dir: "desc",
  });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editType, setEditType] = useState<"income" | "expense">("income");
  const [editAmount, setEditAmount] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editCategory, setEditCategory] = useState<LedgerCategory>("general");
  const [editDate, setEditDate] = useState("");
  const [setupStartDate, setSetupStartDate] = useState(
    accountingSettings.startDate ?? new Date().toISOString().slice(0, 10),
  );
  const [setupBalance, setSetupBalance] = useState(
    accountingSettings.openingBalanceCents
      ? (accountingSettings.openingBalanceCents / 100).toFixed(2).replace(".", ",")
      : "",
  );
  const [setupOpen, setSetupOpen] = useState(!accountingSettings.startDate);

  const accountingEntries = useMemo(
    () => filterAccountingRows(entries, accountingSettings),
    [entries, accountingSettings],
  );

  const yearOptions = useMemo(() => ledgerYearOptions(accountingEntries), [accountingEntries]);

  const filteredEntries = useMemo(
    () => filterLedgerByPeriod(accountingEntries, periodMode, filterYear, filterMonth),
    [accountingEntries, periodMode, filterYear, filterMonth],
  );

  const sortedEntries = useMemo(() => {
    const rows = [...filteredEntries];
    const dirMul = sort.dir === "asc" ? 1 : -1;
    rows.sort((a, b) => {
      const pick = (r: ClubLedgerRow) => {
        switch (sort.key) {
          case "entry_number":
            return r.entry_number ?? "";
          case "entry_date":
            return r.entry_date;
          case "entry_type":
            return r.entry_type;
          case "amount_cents":
            return String(r.amount_cents);
          case "category":
            return r.category;
          case "description":
            return r.description;
        }
      };
      return compareStr(pick(a), pick(b)) * dirMul;
    });
    return rows;
  }, [filteredEntries, sort]);

  function toggleSort(key: LedgerSortKey) {
    setSort((prev) =>
      prev.key === key ? { key, dir: prev.dir === "asc" ? "desc" : "asc" } : { key, dir: "asc" },
    );
  }

  function startEdit(row: ClubLedgerRow) {
    setEditingId(row.id);
    setEditType(row.entry_type);
    setEditAmount((row.amount_cents / 100).toFixed(2));
    setEditDesc(row.description);
    setEditCategory(row.category);
    setEditDate(row.entry_date);
    setError(null);
  }

  function cancelEdit() {
    setEditingId(null);
  }

  function handleUpdate(original: ClubLedgerRow) {
    const amount = Number(editAmount.replace(",", "."));
    if (!editDesc.trim() || !amount || amount <= 0) return;
    const amountChanged = Math.round(amount * 100) !== original.amount_cents;
    const dateChanged = editDate !== original.entry_date;
    if (amountChanged || dateChanged) {
      const parts: string[] = [];
      if (amountChanged) {
        parts.push(
          `Betrag von ${formatEur(original.amount_cents)} auf ${formatEur(Math.round(amount * 100))}`,
        );
      }
      if (dateChanged) {
        parts.push(`Datum von ${formatDE(original.entry_date)} auf ${formatDE(editDate)}`);
      }
      if (!window.confirm(`${parts.join(" und ")} ändern — wirklich speichern?`)) return;
    }
    setError(null);
    startTransition(async () => {
      try {
        await updateClubLedgerEntry({
          entryId: original.id,
          entryType: editType,
          amountEur: amount,
          description: editDesc.trim(),
          category: editCategory,
          entryDate: editDate,
          memberId: original.member_id,
          receiptStoragePath: original.receipt_storage_path,
        });
        setEditingId(null);
        router.refresh();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Speichern fehlgeschlagen");
      }
    });
  }

  const { incomeCents, expenseCents } = useMemo(
    () => sumLedgerRows(filteredEntries),
    [filteredEntries],
  );
  const balance = incomeCents - expenseCents;

  const currentYear = now.getFullYear();
  const accountingTotals = useMemo(
    () => computeAccountingBalance(accountingEntries, accountingSettings),
    [accountingEntries, accountingSettings],
  );
  const currentYearSummary = useMemo(() => {
    const yearEntries = filterLedgerByPeriod(
      filterAccountingBalanceRows(entries, accountingSettings),
      "year",
      currentYear,
      filterMonth,
    );
    return sumLedgerRows(yearEntries);
  }, [entries, accountingSettings, currentYear, filterMonth]);
  const currentYearBalance =
    currentYearSummary.incomeCents - currentYearSummary.expenseCents;

  const monthlySummary = useMemo(
    () => summarizeLedgerByMonth(accountingEntries, filterYear),
    [accountingEntries, filterYear],
  );

  function handleExportCsv(mode: "paid" | "open" | "all" = "paid") {
    startTransition(async () => {
      try {
        const { csv, filename } = await exportClubLedgerCsvAction({ mode });
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Export fehlgeschlagen");
      }
    });
  }

  const periodLabel =
    periodMode === "all"
      ? "Gesamt"
      : periodMode === "year"
        ? `Jahr ${filterYear}`
        : `${MONTHS[filterMonth - 1]} ${filterYear}`;

  function handleAdd() {
    const amount = Number(ledgerAmount.replace(",", "."));
    if (!ledgerDesc.trim() || !amount || amount <= 0) return;
    setError(null);
    startTransition(async () => {
      try {
        const result = await addClubLedgerEntry({
          entryType: ledgerType,
          amountEur: amount,
          description: ledgerDesc.trim(),
          category: ledgerCategory,
          memberId: null,
          entryDate: ledgerDate,
          receiptStoragePath: receiptPath,
        });
        if (!result.ok) {
          setError(result.error);
          return;
        }
        setLedgerAmount("");
        setLedgerDesc("");
        setReceiptPath(null);
        setShowAddForm(false);
        router.refresh();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Eintrag fehlgeschlagen");
      }
    });
  }

  function handleDelete(entry: ClubLedgerRow) {
    const amount =
      (entry.entry_type === "income" ? "+" : "−") + formatEur(entry.amount_cents);
    if (
      !window.confirm(
        `Diesen Buchungseintrag wirklich löschen?\n\n${formatLedgerEntryNumber(entry.entry_number)} · ${entry.description} · ${amount}`,
      )
    ) {
      return;
    }
    startTransition(async () => {
      try {
        await deleteClubLedgerEntry(entry.id);
        router.refresh();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Löschen fehlgeschlagen");
      }
    });
  }

  if (!ledgerAvailable) {
    return (
      <Card>
        <CardContent className="py-8 text-sm text-amber-800">
          Buchhaltung noch nicht eingerichtet. Bitte{" "}
          <code className="rounded bg-amber-100 px-1">supabase/049_club_ledger.sql</code> im SQL
          Editor ausführen.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-4">
      {error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">
          {error}
        </div>
      ) : null}

      <Card className="border-amber-200/80 bg-amber-50/40">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Buchhaltungs-Start</CardTitle>
          <p className="text-sm text-slate-600">
            Ab dem Startdatum führt ihr die Kasse in der App. Der Kontostand an diesem Tag ersetzt
            alle Buchungen davor. Ab dann zählen bestätigte Einnahmen und Ausgaben mit — auch
            Mitgliedsbeiträge, sobald ihr den Zahlungseingang bestätigt.
          </p>
        </CardHeader>
        <CardContent className="grid gap-3">
          {accountingSettings.startDate ? (
            <p className="text-sm text-slate-700">
              Aktiv seit <strong>{formatDE(accountingSettings.startDate)}</strong> · Anfangsbestand{" "}
              <strong>{formatEur(accountingSettings.openingBalanceCents)}</strong>
              <button
                type="button"
                onClick={() => setSetupOpen((v) => !v)}
                className="ml-2 text-sm font-medium text-fc-blue hover:underline"
              >
                {setupOpen ? "Schließen" : "Bearbeiten"}
              </button>
            </p>
          ) : null}
          {setupOpen ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="grid gap-1 text-sm">
                <span className="font-medium text-slate-700">Startdatum (App-Nutzung Buchhaltung)</span>
                <input
                  type="date"
                  value={setupStartDate}
                  onChange={(e) => setSetupStartDate(e.target.value)}
                  className="h-11 rounded-xl border bg-white px-3"
                />
              </label>
              <label className="grid gap-1 text-sm">
                <span className="font-medium text-slate-700">Kontostand an diesem Tag (€)</span>
                <input
                  {...decimalInputProps()}
                  value={setupBalance}
                  onChange={(e) => setSetupBalance(sanitizeDecimalInput(e.target.value))}
                  placeholder="z. B. 1.234,56"
                  className="h-11 rounded-xl border bg-white px-3"
                />
              </label>
              <div className="sm:col-span-2">
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => {
                    const amount = Number(setupBalance.replace(",", "."));
                    if (!setupStartDate || Number.isNaN(amount)) {
                      setError("Bitte Startdatum und Kontostand eintragen.");
                      return;
                    }
                    startTransition(async () => {
                      try {
                        await saveAccountingSetupAction({
                          startDate: setupStartDate,
                          openingBalanceEur: amount,
                        });
                        setSetupOpen(false);
                        router.refresh();
                      } catch (e) {
                        setError(e instanceof Error ? e.message : "Speichern fehlgeschlagen");
                      }
                    });
                  }}
                  className="h-11 rounded-xl bg-fc-navy px-4 text-sm font-semibold text-white hover:bg-fc-blue disabled:opacity-60"
                >
                  Einstellungen speichern
                </button>
              </div>
            </div>
          ) : null}
        </CardContent>
      </Card>

      <Card className="border-fc-navy/15 bg-gradient-to-br from-white to-fc-ice/40">
        <CardHeader className="pb-2">
          <CardTitle>Kontostand (Buchhaltung)</CardTitle>
          <p className="text-sm text-slate-500">
            Anfangsbestand
            {accountingSettings.startDate
              ? ` per ${formatDE(accountingSettings.startDate)}`
              : " (noch nicht gesetzt)"}{" "}
            plus bestätigte Buchungen ab Start (inkl. Mitgliedsbeiträge)
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-4">
            <div className="rounded-xl border bg-white px-4 py-3">
              <p className="text-xs font-semibold uppercase text-slate-500">Anfangsbestand</p>
              <p className="mt-1 text-2xl font-bold text-fc-navy">
                {formatEur(accountingSettings.openingBalanceCents)}
              </p>
            </div>
            <div className="rounded-xl border bg-white px-4 py-3">
              <p className="text-xs font-semibold uppercase text-slate-500">Einnahmen</p>
              <p className="mt-1 text-2xl font-bold text-emerald-700">
                {formatEur(accountingTotals.incomeCents)}
              </p>
            </div>
            <div className="rounded-xl border bg-white px-4 py-3">
              <p className="text-xs font-semibold uppercase text-slate-500">Ausgaben</p>
              <p className="mt-1 text-2xl font-bold text-rose-700">
                {formatEur(accountingTotals.expenseCents)}
              </p>
            </div>
            <div className="rounded-xl border bg-white px-4 py-3">
              <p className="text-xs font-semibold uppercase text-slate-500">Saldo</p>
              <p
                className={`mt-1 text-2xl font-bold ${accountingTotals.balanceCents >= 0 ? "text-fc-navy" : "text-rose-700"}`}
              >
                {formatEur(accountingTotals.balanceCents)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-slate-200">
        <CardHeader className="pb-2">
          <CardTitle>Saldo {currentYear}</CardTitle>
          <p className="text-sm text-slate-500">
            Einnahmen und Ausgaben im laufenden Kalenderjahr (inkl. bestätigter Beiträge)
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border bg-white px-4 py-3">
              <p className="text-xs font-semibold uppercase text-slate-500">Einnahmen</p>
              <p className="mt-1 text-2xl font-bold text-emerald-700">
                {formatEur(currentYearSummary.incomeCents)}
              </p>
            </div>
            <div className="rounded-xl border bg-white px-4 py-3">
              <p className="text-xs font-semibold uppercase text-slate-500">Ausgaben</p>
              <p className="mt-1 text-2xl font-bold text-rose-700">
                {formatEur(currentYearSummary.expenseCents)}
              </p>
            </div>
            <div className="rounded-xl border bg-white px-4 py-3">
              <p className="text-xs font-semibold uppercase text-slate-500">Saldo</p>
              <p
                className={`mt-1 text-2xl font-bold ${currentYearBalance >= 0 ? "text-fc-navy" : "text-rose-700"}`}
              >
                {formatEur(currentYearBalance)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {openMeetingCharges.length > 0 ? (
        <Card className="border-fc-sky/25">
          <CardHeader>
            <CardTitle>Offene Fanclub-Treffen Kosten ({openMeetingCharges.length})</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2 text-sm">
            {openMeetingCharges.map((c) => (
              <div
                key={`${c.meetingId}-${c.userId}`}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-fc-ice bg-fc-ice/30 px-3 py-2"
              >
                <div>
                  <Link
                    href={`/admin/members/${c.userId}`}
                    className="font-medium text-fc-blue hover:underline"
                  >
                    {c.lastName}, {c.firstName}
                  </Link>
                  <p className="text-xs text-[color:var(--muted)]">
                    {c.meetingTitle}
                    {c.isOverdue ? (
                      <span className="ml-1 font-semibold text-rose-700">· überfällig</span>
                    ) : c.paymentDueAt ? (
                      <span className="ml-1">
                        · bis {formatBerlinDate(c.paymentDueAt)}
                      </span>
                    ) : null}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-amber-800">{formatEur(c.chargeCents)}</span>
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => {
                      startTransition(async () => {
                        setError(null);
                        try {
                          const result = await addClubLedgerEntry({
                            entryType: "income",
                            amountEur: c.chargeCents / 100,
                            description: `Fanclub-Treffen: ${c.meetingTitle}`,
                            category: "event",
                            memberId: c.userId,
                            entryDate: new Date().toISOString().slice(0, 10),
                            meetingId: c.meetingId,
                          });
                          if (!result.ok) {
                            setError(result.error);
                            return;
                          }
                          router.refresh();
                        } catch (e) {
                          setError(e instanceof Error ? e.message : "Fehler");
                        }
                      });
                    }}
                    className="rounded-lg bg-fc-navy px-2.5 py-1 text-xs font-semibold text-white hover:bg-fc-blue disabled:opacity-60"
                  >
                    Als bezahlt buchen
                  </button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      ) : null}

      {openContributions.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Offene Beiträge ({openContributions.length})</CardTitle>
            <p className="mt-1 text-xs text-slate-500">
              Noch nicht bestätigt — zählen nicht zum Kontostand. Erinnerung direkt aus der
              Liste senden; Zahlungseingang unter Zahlungen bestätigen.
            </p>
          </CardHeader>
          <CardContent>
            <div className="grid gap-2 lg:hidden">
              {openContributions.map((c) => (
                <div
                  key={c.userId}
                  className="rounded-xl border bg-white p-3"
                >
                  <Link
                    href={`/admin/members/${c.userId}`}
                    className="block font-semibold text-fc-navy hover:underline"
                  >
                    {c.lastName}, {c.firstName}
                    {c.membershipNumber ? (
                      <span className="ml-1 text-xs font-normal text-slate-500">
                        Nr. {c.membershipNumber}
                      </span>
                    ) : null}
                  </Link>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                    <ContributionStatusBadge status={c.status} />
                    <span className="font-semibold text-amber-800">{formatEur(c.openCents)} offen</span>
                    <span className="text-slate-500">{c.periodLabel}</span>
                  </div>
                  <Link
                    href={`/admin/members/${c.userId}?remind=1`}
                    className="mt-3 inline-flex h-9 items-center justify-center rounded-lg bg-amber-600 px-3 text-xs font-semibold text-white hover:bg-amber-700"
                  >
                    Erinnerung senden
                  </Link>
                </div>
              ))}
            </div>
            <div className="hidden overflow-x-auto rounded-xl border lg:block">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="border-b bg-slate-50 text-xs uppercase text-slate-600">
                  <tr>
                    <th className="px-3 py-2">Mitglied</th>
                    <th className="px-3 py-2">Periode</th>
                    <th className="px-3 py-2">Offen</th>
                    <th className="px-3 py-2">Status</th>
                    <th className="px-3 py-2">Aktion</th>
                  </tr>
                </thead>
                <tbody>
                  {openContributions.map((c) => (
                    <tr key={c.userId} className="border-b">
                      <td className="px-3 py-2">
                        <Link
                          href={`/admin/members/${c.userId}`}
                          className="font-medium text-fc-blue hover:underline"
                        >
                          {c.lastName}, {c.firstName}
                          {c.membershipNumber ? ` (Nr. ${c.membershipNumber})` : ""}
                        </Link>
                      </td>
                      <td className="px-3 py-2 text-slate-600">{c.periodLabel}</td>
                      <td className="px-3 py-2 font-semibold tabular-nums text-amber-800">
                        {formatEur(c.openCents)}
                      </td>
                      <td className="px-3 py-2">
                        <ContributionStatusBadge status={c.status} />
                      </td>
                      <td className="px-3 py-2">
                        <Link
                          href={`/admin/members/${c.userId}?remind=1`}
                          className="inline-flex h-8 items-center rounded-lg bg-amber-600 px-2.5 text-xs font-semibold text-white hover:bg-amber-700"
                        >
                          Erinnerung
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader className="flex min-h-[3.5rem] flex-row items-center justify-between gap-3 py-4">
          <CardTitle className="leading-tight">Neue Buchung</CardTitle>
          {!showAddForm ? (
            <button
              type="button"
              onClick={() => setShowAddForm(true)}
              className="shrink-0 rounded-lg border bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Neuen Eintrag anlegen
            </button>
          ) : null}
        </CardHeader>
        {showAddForm ? (
          <CardContent>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              <select
                value={ledgerType}
                onChange={(e) => setLedgerType(e.target.value as "income" | "expense")}
                className="h-10 rounded-xl border px-3 text-sm"
              >
                <option value="income">Einnahme</option>
                <option value="expense">Ausgabe</option>
              </select>
              <select
                value={ledgerCategory}
                onChange={(e) => setLedgerCategory(e.target.value as LedgerCategory)}
                className="h-10 rounded-xl border px-3 text-sm"
              >
                {Object.entries(LEDGER_CATEGORY_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
              <input
                value={ledgerAmount}
                onChange={(e) => setLedgerAmount(sanitizeDecimalInput(e.target.value))}
                placeholder="Betrag (€)"
                className="h-10 rounded-xl border px-3 text-sm tabular-nums"
                {...decimalInputProps()}
              />
              <input
                type="date"
                value={ledgerDate}
                onChange={(e) => setLedgerDate(e.target.value)}
                className="h-10 rounded-xl border px-3 text-sm"
              />
              <input
                value={ledgerDesc}
                onChange={(e) => setLedgerDesc(e.target.value)}
                placeholder="Beschreibung"
                className="h-10 rounded-xl border px-3 text-sm sm:col-span-2"
              />
              <div className="sm:col-span-2 lg:col-span-3">
                <DocumentUploadField
                  label="Beleg (optional)"
                  allowPdf
                  disabled={pending}
                  onFileSelected={async (file) => {
                    const path = await uploadClubDocument(file, "receipt");
                    setReceiptPath(path);
                  }}
                  onClear={() => setReceiptPath(null)}
                />
              </div>
              <div className="flex gap-2 sm:col-span-2 lg:col-span-3">
                <button
                  type="button"
                  disabled={pending || !ledgerDesc.trim() || !ledgerAmount}
                  onClick={handleAdd}
                  className="h-10 rounded-xl bg-fc-navy px-4 text-sm font-semibold text-white disabled:opacity-50"
                >
                  Speichern
                </button>
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => setShowAddForm(false)}
                  className="h-10 rounded-xl border px-4 text-sm font-semibold text-slate-600"
                >
                  Abbrechen
                </button>
              </div>
            </div>
          </CardContent>
        ) : null}
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Zahlungsliste ({sortedEntries.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {entries.length === 0 ? (
            <EmptyState />
          ) : sortedEntries.length === 0 ? (
            <p className="text-sm text-slate-500">Keine Einträge in diesem Zeitraum.</p>
          ) : (
            <>
            <div className="grid gap-2 lg:hidden">
              {sortedEntries.map((e) =>
                editingId === e.id ? (
                  <div key={e.id} className="rounded-xl border bg-slate-50 p-3 text-sm">
                    <div className="grid gap-2">
                      <select
                        value={editType}
                        onChange={(ev) => setEditType(ev.target.value as "income" | "expense")}
                        className="h-10 rounded-xl border px-3 text-sm"
                      >
                        <option value="income">Einnahme</option>
                        <option value="expense">Ausgabe</option>
                      </select>
                      <input
                        type="date"
                        value={editDate}
                        onChange={(ev) => setEditDate(ev.target.value)}
                        className="h-10 rounded-xl border px-3 text-sm"
                      />
                      <input
                        value={editAmount}
                        onChange={(ev) => setEditAmount(sanitizeDecimalInput(ev.target.value))}
                        placeholder="Betrag (€)"
                        className="h-10 rounded-xl border px-3 text-sm tabular-nums"
                        {...decimalInputProps()}
                      />
                      <select
                        value={editCategory}
                        onChange={(ev) => setEditCategory(ev.target.value as LedgerCategory)}
                        className="h-10 rounded-xl border px-3 text-sm"
                      >
                        {Object.entries(LEDGER_CATEGORY_LABELS).map(([k, v]) => (
                          <option key={k} value={k}>
                            {v}
                          </option>
                        ))}
                      </select>
                      <input
                        value={editDesc}
                        onChange={(ev) => setEditDesc(ev.target.value)}
                        placeholder="Beschreibung"
                        className="h-10 rounded-xl border px-3 text-sm"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={pending || !editDesc.trim() || !editAmount}
                          onClick={() => handleUpdate(e)}
                          className="text-sm font-semibold text-emerald-700 disabled:opacity-50"
                        >
                          Speichern
                        </button>
                        <button
                          type="button"
                          disabled={pending}
                          onClick={cancelEdit}
                          className="text-sm font-semibold text-slate-600 disabled:opacity-50"
                        >
                          Abbrechen
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div key={e.id} className="rounded-xl border bg-white p-3 text-sm">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-semibold text-fc-navy">{e.description}</p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          <span className="font-mono font-semibold text-fc-navy">
                            {formatLedgerEntryNumber(e.entry_number)}
                          </span>
                          {" · "}
                          {formatDE(e.entry_date)} · {LEDGER_CATEGORY_LABELS[e.category]}
                        </p>
                      </div>
                      <p
                        className={`shrink-0 font-bold tabular-nums ${e.entry_type === "income" ? "text-emerald-700" : "text-rose-700"}`}
                      >
                        {e.entry_type === "income" ? "+" : "−"}
                        {formatEur(e.amount_cents)}
                      </p>
                    </div>
                    {e.member_id ? (
                      <Link
                        href={`/admin/members/${e.member_id}`}
                        className="mt-2 inline-block text-xs font-medium text-fc-blue hover:underline"
                      >
                        {e.member_name ?? "Mitglied"}
                      </Link>
                    ) : null}
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                      {e.receipt_storage_path ? (
                        <ReceiptLink path={e.receipt_storage_path} />
                      ) : null}
                      <AdminIconButton
                        label="Bearbeiten"
                        icon={Pencil}
                        variant="edit"
                        disabled={pending}
                        onClick={() => startEdit(e)}
                      />
                      <AdminIconButton
                        label="Löschen"
                        icon={Trash2}
                        variant="delete"
                        disabled={pending}
                        onClick={() => handleDelete(e)}
                      />
                    </div>
                  </div>
                ),
              )}
            </div>
            <div className="hidden overflow-x-auto rounded-xl border lg:block">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="border-b bg-slate-50 text-xs uppercase text-slate-600">
                  <tr>
                    <th className="px-3 py-2">
                      <SortBtn
                        label="Vorgang"
                        active={sort.key === "entry_number"}
                        dir={sort.dir}
                        onClick={() => toggleSort("entry_number")}
                      />
                    </th>
                    <th className="px-3 py-2">
                      <SortBtn
                        label="Datum"
                        active={sort.key === "entry_date"}
                        dir={sort.dir}
                        onClick={() => toggleSort("entry_date")}
                      />
                    </th>
                    <th className="px-3 py-2">
                      <SortBtn
                        label="Art"
                        active={sort.key === "entry_type"}
                        dir={sort.dir}
                        onClick={() => toggleSort("entry_type")}
                      />
                    </th>
                    <th className="px-3 py-2">
                      <SortBtn
                        label="Betrag"
                        active={sort.key === "amount_cents"}
                        dir={sort.dir}
                        onClick={() => toggleSort("amount_cents")}
                      />
                    </th>
                    <th className="px-3 py-2">
                      <SortBtn
                        label="Kategorie"
                        active={sort.key === "category"}
                        dir={sort.dir}
                        onClick={() => toggleSort("category")}
                      />
                    </th>
                    <th className="px-3 py-2">
                      <SortBtn
                        label="Beschreibung"
                        active={sort.key === "description"}
                        dir={sort.dir}
                        onClick={() => toggleSort("description")}
                      />
                    </th>
                    <th className="px-3 py-2">Mitglied</th>
                    <th className="px-3 py-2">Beleg</th>
                    <th className="px-3 py-2">Angelegt von</th>
                    <th className="px-3 py-2" />
                  </tr>
                </thead>
                <tbody>
                  {sortedEntries.map((e) =>
                    editingId === e.id ? (
                      <tr key={e.id} id={`ledger-${e.id}`} className="border-b bg-slate-50/80">
                        <td className="px-3 py-2 font-mono text-xs font-semibold text-fc-navy">
                          {formatLedgerEntryNumber(e.entry_number)}
                        </td>
                        <td className="px-3 py-2">
                          <input
                            type="date"
                            value={editDate}
                            onChange={(ev) => setEditDate(ev.target.value)}
                            className="h-9 w-full min-w-[8.5rem] rounded-lg border px-2 text-xs"
                          />
                        </td>
                        <td className="px-3 py-2">
                          <select
                            value={editType}
                            onChange={(ev) => setEditType(ev.target.value as "income" | "expense")}
                            className="h-9 w-full rounded-lg border px-2 text-xs"
                          >
                            <option value="income">Einnahme</option>
                            <option value="expense">Ausgabe</option>
                          </select>
                        </td>
                        <td className="min-w-[5.5rem] whitespace-nowrap px-3 py-2">
                          <input
                            value={editAmount}
                            onChange={(ev) => setEditAmount(sanitizeDecimalInput(ev.target.value))}
                            className="h-9 w-full min-w-[5rem] rounded-lg border px-2 text-xs tabular-nums"
                            {...decimalInputProps()}
                          />
                        </td>
                        <td className="px-3 py-2">
                          <select
                            value={editCategory}
                            onChange={(ev) => setEditCategory(ev.target.value as LedgerCategory)}
                            className="h-9 w-full rounded-lg border px-2 text-xs"
                          >
                            {Object.entries(LEDGER_CATEGORY_LABELS).map(([k, v]) => (
                              <option key={k} value={k}>
                                {v}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-3 py-2">
                          <input
                            value={editDesc}
                            onChange={(ev) => setEditDesc(ev.target.value)}
                            className="h-9 w-full min-w-[8rem] rounded-lg border px-2 text-xs"
                          />
                        </td>
                        <td className="px-3 py-2 text-slate-600">
                          {e.member_name ?? "—"}
                        </td>
                        <td className="px-3 py-2">
                          {e.receipt_storage_path ? (
                            <ReceiptLink path={e.receipt_storage_path} />
                          ) : (
                            "—"
                          )}
                        </td>
                        <td className="px-3 py-2 text-xs text-slate-500">
                          {e.created_by_name ?? "—"}
                        </td>
                        <td className="px-3 py-2">
                          <div className="flex flex-col gap-1">
                            <button
                              type="button"
                              disabled={pending || !editDesc.trim() || !editAmount}
                              onClick={() => handleUpdate(e)}
                              className="text-xs font-medium text-emerald-700 hover:underline disabled:opacity-50"
                            >
                              Speichern
                            </button>
                            <button
                              type="button"
                              disabled={pending}
                              onClick={cancelEdit}
                              className="text-xs font-medium text-slate-600 hover:underline disabled:opacity-50"
                            >
                              Abbrechen
                            </button>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      <tr key={e.id} id={`ledger-${e.id}`} className="border-b">
                        <td className="px-3 py-2 font-mono text-xs font-semibold text-fc-navy">
                          {formatLedgerEntryNumber(e.entry_number)}
                        </td>
                        <td className="px-3 py-2">{formatDE(e.entry_date)}</td>
                        <td className="px-3 py-2">
                          {e.entry_type === "income" ? "Einnahme" : "Ausgabe"}
                        </td>
                        <td
                          className={`min-w-[6.5rem] whitespace-nowrap px-3 py-2 font-semibold tabular-nums ${e.entry_type === "income" ? "text-emerald-700" : "text-rose-700"}`}
                        >
                          {e.entry_type === "income" ? "+" : "−"}
                          {formatEur(e.amount_cents)}
                        </td>
                        <td className="px-3 py-2">{LEDGER_CATEGORY_LABELS[e.category]}</td>
                        <td className="px-3 py-2">{e.description}</td>
                        <td className="px-3 py-2">
                          {e.member_id ? (
                            <Link
                              href={`/admin/members/${e.member_id}`}
                              className="font-medium text-fc-blue hover:underline"
                            >
                              {e.member_name ?? "Mitglied"}
                            </Link>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td className="px-3 py-2">
                          {e.receipt_storage_path ? (
                            <ReceiptLink path={e.receipt_storage_path} />
                          ) : (
                            "—"
                          )}
                        </td>
                        <td className="px-3 py-2 text-xs text-slate-600">
                          {e.created_by_name ?? "—"}
                        </td>
                        <td className="px-3 py-2">
                          <div className="flex items-center gap-1">
                            <AdminIconButton
                              label="Bearbeiten"
                              icon={Pencil}
                              variant="edit"
                              disabled={pending}
                              onClick={() => startEdit(e)}
                            />
                            <AdminIconButton
                              label="Löschen"
                              icon={Trash2}
                              variant="delete"
                              disabled={pending}
                              onClick={() => handleDelete(e)}
                            />
                          </div>
                        </td>
                      </tr>
                    ),
                  )}
                </tbody>
              </table>
            </div>
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Statistische Auswertungen</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="flex flex-wrap items-end gap-3">
            <label className="grid gap-1">
              <span className="text-xs font-semibold text-slate-600">Zeitraum</span>
              <select
                value={periodMode}
                onChange={(e) => setPeriodMode(e.target.value as LedgerPeriodMode)}
                className="h-10 rounded-xl border px-3 text-sm"
              >
                <option value="all">Gesamt</option>
                <option value="year">Pro Jahr</option>
                <option value="month">Pro Monat</option>
              </select>
            </label>
            {periodMode !== "all" ? (
              <label className="grid gap-1">
                <span className="text-xs font-semibold text-slate-600">Jahr</span>
                <select
                  value={filterYear}
                  onChange={(e) => setFilterYear(Number(e.target.value))}
                  className="h-10 rounded-xl border px-3 text-sm"
                >
                  {yearOptions.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}
            {periodMode === "month" ? (
              <label className="grid gap-1">
                <span className="text-xs font-semibold text-slate-600">Monat</span>
                <select
                  value={filterMonth}
                  onChange={(e) => setFilterMonth(Number(e.target.value))}
                  className="h-10 rounded-xl border px-3 text-sm"
                >
                  {MONTHS.map((name, i) => (
                    <option key={name} value={i + 1}>
                      {name}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}
            <p className="text-sm text-slate-500">{periodLabel}</p>
            <button
              type="button"
              disabled={pending || entries.length === 0}
              onClick={() => handleExportCsv("paid")}
              className="ml-auto h-10 rounded-xl border bg-white px-4 text-sm font-semibold text-slate-700 disabled:opacity-50"
            >
              CSV bestätigt (Steuerberater)
            </button>
            <button
              type="button"
              disabled={pending || entries.length === 0}
              onClick={() => handleExportCsv("open")}
              className="h-10 rounded-xl border bg-white px-4 text-sm font-semibold text-slate-700 disabled:opacity-50"
            >
              CSV offene Posten
            </button>
          </div>

          {monthlySummary.length > 0 ? (
            <div className="overflow-x-auto rounded-xl border">
              <table className="w-full min-w-[28rem] text-left text-sm">
                <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-3 py-2">Monat</th>
                    <th className="px-3 py-2">Einnahmen</th>
                    <th className="px-3 py-2">Ausgaben</th>
                    <th className="px-3 py-2">Saldo</th>
                    <th className="px-3 py-2">Buchungen</th>
                  </tr>
                </thead>
                <tbody>
                  {monthlySummary.map((m) => (
                    <tr key={m.label} className="border-b">
                      <td className="px-3 py-2 font-medium">{m.label}</td>
                      <td className="px-3 py-2 text-emerald-700">{formatEur(m.incomeCents)}</td>
                      <td className="px-3 py-2 text-rose-700">{formatEur(m.expenseCents)}</td>
                      <td className="px-3 py-2 font-semibold">{formatEur(m.balanceCents)}</td>
                      <td className="px-3 py-2 tabular-nums text-slate-600">{m.entryCount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border bg-white px-4 py-3">
              <p className="text-xs font-semibold uppercase text-slate-500">Einnahmen ({periodLabel})</p>
              <p className="mt-1 text-2xl font-bold text-emerald-700">{formatEur(incomeCents)}</p>
            </div>
            <div className="rounded-xl border bg-white px-4 py-3">
              <p className="text-xs font-semibold uppercase text-slate-500">Ausgaben ({periodLabel})</p>
              <p className="mt-1 text-2xl font-bold text-rose-700">{formatEur(expenseCents)}</p>
            </div>
            <div className="rounded-xl border bg-white px-4 py-3">
              <p className="text-xs font-semibold uppercase text-slate-500">Saldo ({periodLabel})</p>
              <p
                className={`mt-1 text-2xl font-bold ${balance >= 0 ? "text-fc-navy" : "text-rose-700"}`}
              >
                {formatEur(balance)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
