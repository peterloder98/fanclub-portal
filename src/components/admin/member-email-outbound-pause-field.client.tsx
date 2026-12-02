"use client";

import { useState } from "react";

export function MemberEmailOutboundPauseField({ paused }: { paused: boolean }) {
  const [checked, setChecked] = useState(paused);

  return (
    <label className="flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 md:col-span-2">
      <input type="hidden" name="email_outbound_paused" value={checked ? "on" : ""} />
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => setChecked(e.target.checked)}
        className="mt-1 h-4 w-4"
      />
      <span>
        <span className="block text-sm font-medium text-slate-800">E-Mail-Versand pausieren</span>
        <span className="mt-0.5 block text-xs text-slate-600">
          Automatische Club-Mails (Rundmail, Erinnerungen, Beiträge, Live, Gewinnspiele u. Ä.) gehen nicht
          mehr an dieses Mitglied. Passwort vergessen und App-Einrichtung bleiben möglich — Adresse vorher
          prüfen oder nach dem Fix wieder einschalten.
        </span>
      </span>
    </label>
  );
}