import type { SupabaseClient } from "@supabase/supabase-js";

const BUCKET = "membership-signatures";

function deError(prefix: string, message: string) {
  return new Error(`${prefix}: ${message}`);
}

/**
 * Buchungseinträge in der Buchhaltung sind Fakten und bleiben beim Löschen
 * eines Mitglieds/Profils erhalten. Die DB setzt dabei member_id auf NULL —
 * damit die Buchung weiter zuordenbar bleibt, wird der Mitgliedsname vorher
 * in die Beschreibung übernommen, falls er dort noch nicht steht.
 */
export async function preserveLedgerMemberName(
  admin: SupabaseClient,
  userId: string,
  fullName?: string | null,
) {
  let name = (fullName ?? "").trim();
  if (!name) {
    const { data: profile } = await admin
      .from("profiles")
      .select("first_name,last_name")
      .eq("id", userId)
      .maybeSingle();
    name = `${profile?.first_name ?? ""} ${profile?.last_name ?? ""}`.trim();
  }
  if (!name) return;

  const { data: rows, error } = await admin
    .from("club_ledger_entries")
    .select("id,description")
    .eq("member_id", userId);
  if (error) {
    if (/club_ledger_entries|does not exist/i.test(error.message)) return;
    throw deError("Buchhaltung laden", error.message);
  }

  const needle = name.toLowerCase();
  for (const row of rows ?? []) {
    const desc = String(row.description ?? "").trim();
    if (desc.toLowerCase().includes(needle)) continue;
    const next = desc ? `${desc} · ${name}` : name;
    const { error: upErr } = await admin
      .from("club_ledger_entries")
      .update({ description: next })
      .eq("id", row.id);
    if (upErr && !/does not exist/i.test(upErr.message)) {
      throw deError("Buchhaltung", upErr.message);
    }
  }
}

/**
 * Offene Mails in der Warteschlange (Rundmail, Live-Einladungen) an eine Adresse
 * verwerfen — beim Löschen eines Mitglieds sollen keine wartenden Mails mehr rausgehen.
 */
export async function cancelPendingOutboundEmailsForAddress(
  admin: SupabaseClient,
  email?: string | null,
) {
  const needle = (email ?? "").trim().toLowerCase();
  if (!needle) return;

  const { data, error } = await admin
    .from("email_outbound_queue")
    .select("id,to_address")
    .eq("status", "pending");
  if (error) {
    if (/email_outbound_queue|does not exist/i.test(error.message)) return;
    console.warn("[delete-application] E-Mail-Warteschlange laden:", error.message);
    return;
  }
  const ids = (data ?? [])
    .filter((row) => String(row.to_address ?? "").trim().toLowerCase() === needle)
    .map((row) => String(row.id));
  if (!ids.length) return;

  const { error: upErr } = await admin
    .from("email_outbound_queue")
    .update({ status: "cancelled" })
    .in("id", ids);
  if (upErr && !/does not exist/i.test(upErr.message)) {
    console.warn("[delete-application] E-Mail-Warteschlange aktualisieren:", upErr.message);
  }
}

export async function deletePaymentsForIds(admin: SupabaseClient, paymentIds: string[]) {
  if (!paymentIds.length) return;

  const { data: paymentRows, error: paySelErr } = await admin
    .from("payments")
    .select("id,payment_status")
    .in("id", paymentIds);
  if (paySelErr && !/does not exist/i.test(paySelErr.message)) {
    throw deError("Zahlungen laden", paySelErr.message);
  }
  const paymentStatusById = new Map(
    (paymentRows ?? []).map((p) => [String(p.id), String(p.payment_status ?? "")]),
  );

  for (const paymentId of paymentIds) {
    const { error: auditErr } = await admin
      .from("payment_audit_log")
      .delete()
      .eq("payment_id", paymentId);
    if (auditErr && !/does not exist/i.test(auditErr.message)) {
      throw deError("Zahlungs-Protokoll", auditErr.message);
    }

    // Gebuchte Buchungseinträge sind Fakten und bleiben erhalten — nur die
    // Verknüpfung zur gelöschten Zahlung wird gelöst (FK ON DELETE SET NULL).
    // Alte offene Vor-Buchungen (nur bei unbezahlten Zahlungen) dürfen weg.
    const status = paymentStatusById.get(paymentId);
    if (status && status !== "paid") {
      const { error: openErr } = await admin
        .from("club_ledger_entries")
        .delete()
        .eq("payment_id", paymentId)
        .eq("bookkeeping_status", "open");
      if (openErr && !/does not exist/i.test(openErr.message)) {
        throw deError("Buchhaltung", openErr.message);
      }
    }

    const { error: unlinkErr } = await admin
      .from("club_ledger_entries")
      .update({ payment_id: null })
      .eq("payment_id", paymentId);
    if (unlinkErr && !/does not exist/i.test(unlinkErr.message)) {
      throw deError("Buchhaltung", unlinkErr.message);
    }

    const { error: payErr } = await admin.from("payments").delete().eq("id", paymentId);
    if (payErr) throw deError("Zahlung", payErr.message);
  }
}

export async function collectPaymentIds(
  admin: SupabaseClient,
  opts: { applicationId?: string; userId?: string },
): Promise<string[]> {
  const ids = new Set<string>();

  if (opts.applicationId) {
    const { data, error } = await admin
      .from("payments")
      .select("id")
      .eq("application_id", opts.applicationId);
    if (error) {
      if (!/application_id|does not exist/i.test(error.message)) {
        throw deError("Zahlungen laden", error.message);
      }
    } else {
      for (const row of data ?? []) ids.add(row.id);
    }
  }

  if (opts.userId) {
    const { data, error } = await admin.from("payments").select("id").eq("user_id", opts.userId);
    if (error) {
      if (!/does not exist/i.test(error.message)) {
        throw deError("Zahlungen laden", error.message);
      }
    } else {
      for (const row of data ?? []) ids.add(row.id);
    }
  }

  return Array.from(ids);
}

export async function purgeApplicationStorage(
  admin: SupabaseClient,
  applicationId: string,
  extraPaths: (string | null | undefined)[],
) {
  const paths = new Set<string>();
  for (const p of extraPaths) {
    if (p?.trim()) paths.add(p.trim());
  }

  const { data: listed, error: listErr } = await admin.storage
    .from(BUCKET)
    .list(applicationId, { limit: 200 });
  // Storage-Fehler sollen das DB-Löschen nicht blockieren
  if (listErr) {
    console.warn("[delete-application] storage list:", listErr.message);
  }
  for (const f of listed ?? []) {
    if (f.name) paths.add(`${applicationId}/${f.name}`);
  }

  if (paths.size) {
    const { error } = await admin.storage.from(BUCKET).remove(Array.from(paths));
    if (error) {
      console.warn("[delete-application] storage remove:", error.message);
    }
  }
}

export async function deleteMembershipApplicationCompletely(
  admin: SupabaseClient,
  applicationId: string,
) {
  const { data: app, error: appErr } = await admin
    .from("membership_applications")
    .select(
      "id,user_id,signature_applicant_path,signature_guardian_path,application_pdf_path",
    )
    .eq("id", applicationId)
    .maybeSingle();
  if (appErr) throw deError("Antrag laden", appErr.message);
  if (!app) throw new Error("Antrag nicht gefunden.");

  await purgeApplicationStorage(admin, applicationId, [
    app.signature_applicant_path,
    app.signature_guardian_path,
    app.application_pdf_path,
    `${applicationId}/application.pdf`,
    `${applicationId}/applicant.png`,
  ]);

  const { error: actErr } = await admin
    .from("member_activity_log")
    .delete()
    .eq("application_id", applicationId);
  if (actErr && !/does not exist/i.test(actErr.message)) {
    throw deError("Historie", actErr.message);
  }

  // Zahlungen zuerst (FK payments.user_id → profiles ON DELETE RESTRICT)
  const paymentIds = await collectPaymentIds(admin, {
    applicationId,
    userId: app.user_id ?? undefined,
  });
  await deletePaymentsForIds(admin, paymentIds);

  const userId = app.user_id;
  const { error: delAppErr } = await admin
    .from("membership_applications")
    .delete()
    .eq("id", applicationId);
  if (delAppErr) throw deError("Antrag löschen", delAppErr.message);

  if (userId) {
    const { data: membership } = await admin
      .from("memberships")
      .select("status")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    const { data: profile } = await admin
      .from("profiles")
      .select("role,membership_number,email")
      .eq("id", userId)
      .maybeSingle();

    const onlyApplicant =
      membership?.status === "applied" &&
      profile?.role === "member" &&
      !profile?.membership_number;

    if (onlyApplicant) {
      // Nochmal: Zahlungen ohne application_id / nachträglich entstanden
      const orphanIds = await collectPaymentIds(admin, { userId });
      await deletePaymentsForIds(admin, orphanIds);

      await preserveLedgerMemberName(admin, userId);
      await cancelPendingOutboundEmailsForAddress(admin, profile?.email);

      const { error: memErr } = await admin.from("memberships").delete().eq("user_id", userId);
      if (memErr) throw deError("Mitgliedschaft", memErr.message);

      const { error: logErr } = await admin
        .from("member_activity_log")
        .delete()
        .eq("user_id", userId);
      if (logErr && !/does not exist/i.test(logErr.message)) {
        throw deError("Historie", logErr.message);
      }

      const { error: profErr } = await admin.from("profiles").delete().eq("id", userId);
      if (profErr) throw deError("Profil", profErr.message);

      const { error: authErr } = await admin.auth.admin.deleteUser(userId);
      if (authErr) throw deError("Benutzerkonto", authErr.message);
    }
  }

  return { deletedApplicationId: applicationId, deletedUserId: userId ?? null };
}
