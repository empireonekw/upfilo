import "server-only";
import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { getMigrations } from "better-auth/db/migration";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { checkPassword, checkProfile, isEmail, MIN_PASSWORD, TERMS_VERSION } from "@/lib/account";
import { site } from "@/lib/site";
import { getDb } from "./db";
import { canSendEmail, sendEmail } from "./email";
import { adoptOrders } from "./records";

const str = (v: unknown) => (typeof v === "string" ? v : "");
const refuse = (message: string) => new APIError("BAD_REQUEST", { message, code: "INVALID_DETAILS" });

function create() {
  return betterAuth({
    appName: site.name,
    baseURL: site.url,
    database: getDb(),
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: true,
      minPasswordLength: MIN_PASSWORD,
      maxPasswordLength: 128,
      resetPasswordTokenExpiresIn: 60 * 60,
      revokeSessionsOnPasswordReset: true,
      sendResetPassword: async ({ user, url }) =>
        sendEmail({
          to: user.email,
          subject: "Reset your password",
          text: `Use this link to choose a new password. It works once and expires in one hour.\n\nIf you didn't ask for this, you can ignore this email.`,
          link: url,
        }),
      // The sign-up page gives the same answer either way. Only the owner of the address learns more.
      onExistingUserSignUp: async ({ user }) =>
        sendEmail({
          to: user.email,
          subject: "You already have an account",
          text: `Someone tried to create an account with this email address, but you already have one. If it was you, log in or reset your password. If not, you can ignore this email.`,
          link: `${site.url}/login`,
        }),
    },
    emailVerification: {
      sendOnSignUp: true,
      sendOnSignIn: true,
      autoSignInAfterVerification: true,
      expiresIn: 60 * 60 * 24,
      sendVerificationEmail: async ({ user, url }) =>
        sendEmail({
          to: user.email,
          subject: "Confirm your email address",
          text: `Confirm your email address to finish creating your account. The link expires in 24 hours.`,
          link: url,
        }),
    },
    user: {
      additionalFields: {
        firstName: { type: "string", required: true },
        lastName: { type: "string", required: true },
        country: { type: "string", required: true },
        phone: { type: "string", required: false },
        termsVersion: { type: "string", required: true },
      },
    },
    session: { expiresIn: 60 * 60 * 24 * 7, updateAge: 60 * 60 * 24 },
    rateLimit: {
      enabled: true,
      storage: "database",
      window: 60,
      max: 100,
      customRules: {
        "/sign-in/email": { window: 60, max: 6 },
        "/sign-up/email": { window: 60, max: 5 },
        "/change-password": { window: 60, max: 5 },
      },
    },
    hooks: {
      // The form checks these too, but only the server can be trusted to.
      before: createAuthMiddleware(async (ctx) => {
        const body = (ctx.body ?? {}) as Record<string, unknown>;
        if (["/sign-up/email", "/request-password-reset", "/send-verification-email"].includes(ctx.path) && !canSendEmail())
          throw new APIError("SERVICE_UNAVAILABLE", { message: "Accounts aren't open yet. Please try again later.", code: "NOT_OPEN" });

        const profile = { firstName: str(body.firstName), lastName: str(body.lastName), phone: str(body.phone), country: str(body.country) };
        if (ctx.path === "/sign-up/email") {
          const problem = Object.values(checkProfile(profile))[0] ?? checkPassword(str(body.password)) ?? (isEmail(str(body.email)) ? undefined : "Enter a valid email address.");
          if (problem) throw refuse(problem);
          if (body.termsVersion !== TERMS_VERSION) throw refuse("Agree to the terms to create an account.");
        }
        if (ctx.path === "/update-user") {
          if ("termsVersion" in body || "image" in body) throw refuse("That detail can't be changed here.");
          const problem = Object.values(checkProfile(profile))[0];
          if (problem) throw refuse(problem);
        }
        if (ctx.path === "/change-password" || ctx.path === "/reset-password") {
          const problem = checkPassword(str(body.newPassword));
          if (problem) throw refuse(problem);
        }
      }),
    },
    telemetry: { enabled: false },
  });
}

type Auth = ReturnType<typeof create>;
const holder = globalThis as unknown as { upfiloAuth?: Promise<Auth> };

async function open() {
  const auth = create();
  // Creates missing tables and columns. It never removes any.
  const { runMigrations } = await getMigrations(auth.options);
  await runMigrations();
  return auth;
}

/** Opened on first use, so building the site never touches the database. */
export function getAuth(): Promise<Auth> {
  holder.upfiloAuth ??= open().catch((error) => {
    holder.upfiloAuth = undefined;
    throw error;
  });
  return holder.upfiloAuth;
}

export async function getSession() {
  const requestHeaders = await headers();
  return (await getAuth()).api.getSession({ headers: requestHeaders });
}

/** For account pages. Sends visitors to log in and brings them back afterwards. */
export async function requireUser(next = "/account") {
  const session = await getSession();
  if (!session) redirect(`/login?next=${encodeURIComponent(next)}`);
  adoptOrders(session.user.id, session.user.email);
  return session.user;
}

/** Staff are the confirmed accounts listed in ADMIN_EMAILS. */
export function isStaff(user: { email: string; emailVerified: boolean } | null | undefined) {
  const list = (process.env.ADMIN_EMAILS ?? "").toLowerCase().split(",").map((e) => e.trim()).filter(Boolean);
  return Boolean(user?.emailVerified && list.includes(user.email.toLowerCase()));
}
export async function requireStaff() {
  const session = await getSession();
  if (!isStaff(session?.user)) notFound();
  return session!.user;
}
