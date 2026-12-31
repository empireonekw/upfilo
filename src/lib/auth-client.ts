"use client";

import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  // Forms choose where to go next. Otherwise every login lands on the "email confirmed" page.
  disableDefaultFetchPlugins: true,
  plugins: [
    inferAdditionalFields({
      user: {
        firstName: { type: "string", required: true },
        lastName: { type: "string", required: true },
        country: { type: "string", required: true },
        phone: { type: "string", required: false },
        termsVersion: { type: "string", required: true },
      },
    }),
  ],
});

type Failure = { code?: string; status?: number; message?: string } | null | undefined;

export function explain(error: Failure) {
  if (error?.status === 429) return "Too many attempts. Wait a minute, then try again.";
  switch (error?.code) {
    case "INVALID_EMAIL_OR_PASSWORD": return "That email and password don't match. Check both and try again.";
    case "EMAIL_NOT_VERIFIED": return "Confirm your email first. We've just sent you a new link.";
    case "INVALID_TOKEN": case "TOKEN_EXPIRED": return "This link has expired or was already used. Ask for a new one.";
    case "INVALID_PASSWORD": return "Your current password isn't right.";
    case "INVALID_DETAILS": case "NOT_OPEN": return error.message ?? "Check your details and try again.";
    default: return "Something went wrong on our side. Please try again.";
  }
}
