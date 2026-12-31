import { isCountry } from "./countries";

/** Change this when the terms change. Each account stores the version it agreed to. */
export const TERMS_VERSION = "draft-2026-12";
export const MIN_PASSWORD = 10;

export type Profile = { firstName: string; lastName: string; phone: string; country: string };
export type SignUp = Profile & { email: string; password: string; acceptTerms: boolean };
export type FieldErrors<T> = Partial<Record<keyof T, string>>;

export const isEmail = (v: string) => v.length <= 200 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

export function checkPassword(v: string) {
  if (v.length < MIN_PASSWORD) return `Use at least ${MIN_PASSWORD} characters.`;
  if (v.length > 128) return "Use 128 characters or fewer.";
  if (new Set(v).size < 5) return "Use a less repetitive password.";
}

export function checkProfile(p: Profile): FieldErrors<Profile> {
  const e: FieldErrors<Profile> = {};
  for (const [key, msg] of [["firstName", "Enter your first name."], ["lastName", "Enter your last name."]] as const) {
    if (!p[key].trim()) e[key] = msg;
    else if (p[key].length > 80 || /[<>\n\r]|https?:/i.test(p[key])) e[key] = "Enter a name without links or symbols like < and >.";
  }
  if (p.phone.trim() && !/^\+?[\d\s().-]{7,20}$/.test(p.phone.trim())) e.phone = "Enter a phone number with its country code, or leave it empty.";
  if (!isCountry(p.country)) e.country = "Choose the country you live in.";
  return e;
}

export function checkSignUp(s: SignUp): FieldErrors<SignUp> {
  const e: FieldErrors<SignUp> = checkProfile(s);
  if (!isEmail(s.email.trim())) e.email = "Enter an email address like name@example.com.";
  const password = checkPassword(s.password);
  if (password) e.password = password;
  if (!s.acceptTerms) e.acceptTerms = "Agree to the terms to create an account.";
  return e;
}

/** Only allow paths on this site, so a link can't send people elsewhere after login. */
export function safeNext(next: unknown, fallback = "/account") {
  if (typeof next !== "string" || !/^\/(?![/\\])/.test(next)) return fallback;
  try {
    const url = new URL(next, "http://site.invalid");
    return url.origin === "http://site.invalid" ? url.pathname + url.search : fallback;
  } catch {
    return fallback;
  }
}
