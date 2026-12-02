import { buildEmailFromPlainText } from "@/lib/email/email-layout";
import { evaluateMemberEmailOutboundPause } from "@/lib/email/member-email-outbound-pause";
import { evaluateOutboundEmail } from "@/lib/email/outbound-policy";
import type { Attachment } from "nodemailer/lib/mailer";
import { getDefaultSmtpAccountWithPassword, getSmtpAccountWithPassword } from "@/lib/smtp/accounts";
import { createTransportFromCredentials, formatFromHeader } from "@/lib/smtp/transport";

export type SendViaAccountInput = {
  to: string | string[];
  subject: string;
  text: string;
  html?: string;
  attachments?: Attachment[];
  accountId?: string;
  replyTo?: string;
  /**
   * Einladungen an Nicht-Mitglieder (Werben / Antragslink): auch im Testmodus erlauben.
   * Massen-Mails an bestehende Mitglieder bleiben geschützt.
   */
  bypassTestAllowlist?: boolean;
  /** Mitgliedsprofil — überschreibt Pause-Prüfung per Login-E-Mail. */
  recipientUserId?: string;
  templateKey?: string;
  bypassMemberEmailPause?: boolean;
};

export async function sendEmailViaAccount(input: SendViaAccountInput) {
  if (!input.bypassTestAllowlist) {
    const policy = await evaluateOutboundEmail(input.to);
    if (!policy.allow) {
      console.warn("[email] Versand blockiert (Testmodus):", policy.reason, input.subject);
      return {
        ok: false as const,
        skipped: true as const,
        reason: policy.reason,
      };
    }
  }

  const pause = await evaluateMemberEmailOutboundPause({
    to: input.to,
    recipientUserId: input.recipientUserId,
    templateKey: input.templateKey,
    bypassMemberEmailPause: input.bypassMemberEmailPause,
  });
  if (pause.paused) {
    console.warn("[email] Versand pausiert (Mitglied):", input.subject);
    return {
      ok: false as const,
      skipped: true as const,
      reason: pause.reason,
    };
  }

  const creds = input.accountId
    ? await getSmtpAccountWithPassword(input.accountId)
    : await getDefaultSmtpAccountWithPassword();

  if (!creds) {
    return { ok: false as const, skipped: true as const, reason: "no_smtp_account" as const };
  }

  const transport = createTransportFromCredentials({
    server: creds.public.server,
    port: creds.public.port,
    encryption: creds.public.encryption,
    email: creds.public.email,
    password: creds.password,
  });

  try {
    await transport.sendMail({
      from: formatFromHeader(creds.public.email, creds.public.display_name),
      replyTo: input.replyTo ?? creds.public.reply_to ?? creds.public.email,
      to: input.to,
      subject: input.subject,
      text: input.text,
      html: input.html ?? buildEmailFromPlainText(input.text),
      attachments: input.attachments,
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "SMTP-Versand fehlgeschlagen";
    return { ok: false as const, skipped: false as const, error: msg };
  }

  return { ok: true as const, skipped: false as const };
}

export async function isSmtpReady() {
  try {
    const creds = await getDefaultSmtpAccountWithPassword();
    return Boolean(creds);
  } catch {
    return false;
  }
}
