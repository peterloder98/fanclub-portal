import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { EMAIL_TEMPLATE_KEYS } from "@/lib/email/template-keys";

/** Konto-Zugang — auch bei pausiertem Postfach weiter senden. */
const AUTH_OR_ACCOUNT_ACCESS_TEMPLATES = new Set<string>([
  EMAIL_TEMPLATE_KEYS.passwordReset,
  EMAIL_TEMPLATE_KEYS.appAccessSetup,
]);

const pauseCache = new Map<string, { at: number; paused: boolean }>();
const CACHE_MS = 60_000;

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export function isAuthOrAccountAccessTemplate(templateKey?: string | null): boolean {
  if (!templateKey) return false;
  return AUTH_OR_ACCOUNT_ACCESS_TEMPLATES.has(templateKey);
}

export function memberProfileEmailOutboundPaused(profile: {
  email_outbound_paused?: boolean | null;
}): boolean {
  return Boolean(profile.email_outbound_paused);
}

async function loadPauseFlagForUser(userId: string): Promise<boolean> {
  const cached = pauseCache.get(`uid:${userId}`);
  if (cached && Date.now() - cached.at < CACHE_MS) return cached.paused;

  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("profiles")
    .select("email_outbound_paused")
    .eq("id", userId)
    .maybeSingle();

  if (error) {
    if (/email_outbound_paused|does not exist/i.test(error.message)) {
      pauseCache.set(`uid:${userId}`, { at: Date.now(), paused: false });
      return false;
    }
    console.error("[email-pause] Profil:", error.message);
    return false;
  }
  const paused = Boolean((data as { email_outbound_paused?: boolean } | null)?.email_outbound_paused);
  pauseCache.set(`uid:${userId}`, { at: Date.now(), paused });
  return paused;
}

async function loadPauseFlagForLoginEmail(email: string): Promise<boolean> {
  const norm = normalizeEmail(email);
  const cacheKey = `email:${norm}`;
  const cached = pauseCache.get(cacheKey);
  if (cached && Date.now() - cached.at < CACHE_MS) return cached.paused;

  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("profiles")
    .select("email_outbound_paused")
    .ilike("email", norm)
    .limit(8);

  if (error) {
    if (/email_outbound_paused|does not exist/i.test(error.message)) {
      pauseCache.set(cacheKey, { at: Date.now(), paused: false });
      return false;
    }
    return false;
  }
  const paused = (data ?? []).some((row) =>
    Boolean((row as { email_outbound_paused?: boolean }).email_outbound_paused),
  );
  pauseCache.set(cacheKey, { at: Date.now(), paused });
  return paused;
}

export async function evaluateMemberEmailOutboundPause(input: {
  to: string | string[];
  recipientUserId?: string | null;
  templateKey?: string | null;
  bypassMemberEmailPause?: boolean;
}): Promise<{ paused: false } | { paused: true; reason: string }> {
  if (input.bypassMemberEmailPause) return { paused: false };
  if (isAuthOrAccountAccessTemplate(input.templateKey)) return { paused: false };

  if (input.recipientUserId) {
    if (await loadPauseFlagForUser(input.recipientUserId)) {
      return { paused: true, reason: "member_email_outbound_paused" };
    }
    return { paused: false };
  }

  const recipients = (Array.isArray(input.to) ? input.to : [input.to])
    .flatMap((entry) => entry.split(/[,;]/))
    .map(normalizeEmail)
    .filter(Boolean);

  for (const email of recipients) {
    if (await loadPauseFlagForLoginEmail(email)) {
      return { paused: true, reason: "member_email_outbound_paused" };
    }
  }
  return { paused: false };
}

export function clearMemberEmailOutboundPauseCache() {
  pauseCache.clear();
}