import { describe, expect, it } from "vitest";
import { isAuthOrAccountAccessTemplate } from "./member-email-outbound-pause";
import { EMAIL_TEMPLATE_KEYS } from "./template-keys";
import { receivesCommunityEmails } from "@/lib/members/no-app-access";

describe("member email outbound pause", () => {
  it("treats password reset and app setup as auth exceptions", () => {
    expect(isAuthOrAccountAccessTemplate(EMAIL_TEMPLATE_KEYS.passwordReset)).toBe(true);
    expect(isAuthOrAccountAccessTemplate(EMAIL_TEMPLATE_KEYS.appAccessSetup)).toBe(true);
    expect(isAuthOrAccountAccessTemplate(EMAIL_TEMPLATE_KEYS.clubMeetingReminder)).toBe(false);
  });

  it("excludes paused members from community recipient filter", () => {
    expect(
      receivesCommunityEmails({
        email: "fan@example.com",
        email_outbound_paused: true,
      }),
    ).toBe(false);
  });
});