# UpFilo website

Next.js 16, TypeScript and Tailwind CSS 4.

    npm run dev      # http://localhost:3000
    npm run build    # production build
    npm run lint

## Where to change things

| What | File |
|---|---|
| Brand name, phone, address, email, menu | `src/lib/site.ts` |
| Packages, prices, renewals, extras | `src/lib/packages.ts` |
| State fees and state guides | `src/lib/states.ts` |
| Service pages and FAQs | `src/lib/services.ts` |
| Business types (LLC, corporations, nonprofit) | `src/lib/entities.ts` |
| Dashboard services, their prices and questions | `src/lib/catalog.ts` |
| Order statuses and document types | `src/lib/status.ts` |
| Yearly state deadlines | `src/lib/compliance.ts` |
| Colors, type sizes, buttons | `src/app/globals.css` |
| Your photos | `public/photos` (names in its README.txt) |
| Photo descriptions (alt text) | `src/lib/photos.ts` |
| Dropdowns | `src/components/Select.tsx` |
| Homepage cost panel | `src/components/Studio.tsx` |
| Logo and tab icon | `src/components/Logo.tsx`, `src/app/icon.svg` |

## Accounts

Sign-up, login, email confirmation and password reset use Better Auth
(`src/server/auth.ts`). Passwords are stored only as salted hashes.

- On your computer no email is sent. Open `/dev-inbox` to see each message.
- `.env.local` holds the secret that signs sessions. Keep it private.
- Accounts and orders are kept in MongoDB (`src/server/db.ts`). On your computer, `npm run dev` starts one and keeps its data in `.data/mongo`. It downloads MongoDB the first time.
- Field rules are in `src/lib/account.ts`.

## Customer dashboard and staff area

Customers use `/account`. Staff use `/admin`, where you move orders along, set
quotes, fill in company facts, and add documents, mail and templates. Each status
change emails the customer.

To open `/admin`, add your account's email to `.env.local` and restart the site:

    ADMIN_EMAILS=you@example.com

- Uploads are encrypted and kept in `.data/documents`, not in the database. Back them up too.
- Set `DOCUMENTS_KEY` before going live, and store a copy somewhere safe.
- Corporations and nonprofits show "To confirm" for the state fee. `states.ts` only has LLC fees.

## Orders are in test mode

`src/app/api/orders/route.ts` checks each order and works out the total again. In
development it saves the order to the database, linked to the logged-in account.
In production it refuses orders (status 503) until you connect payments.

## Server

upfilo.com runs as PM2 app `upfilo` behind nginx, with its own database on the server's MongoDB.

    git clone https://github.com/empireonekw/upfilo.git /www/wwwroot/upfilo
    bash /www/wwwroot/upfilo/scripts/server/setup.sh     # once, safe to repeat
    bash /www/wwwroot/upfilo/scripts/deploy.sh           # every update

Passwords and secrets are made on the server and kept in `/root/.upfilo-secrets`. Settings are in `.env.local` there.

## Before launch

- [ ] Domain and trademark check for UpFilo
- [ ] Set `NEXT_PUBLIC_SITE_URL` to the real address
- [ ] Partner agreement signed, and package contents and prices confirmed with them
- [ ] Every state fee checked on the state's website, starting with `check: true`
- [ ] Terms, privacy and refund pages replaced by a US business lawyer
- [ ] Fill in the settings listed in `.env.example` on your host
- [ ] Send a real test email. The Resend connection has not been tried with a live key
- [ ] Stripe, order emails and spam protection
- [ ] Partner confirms it can file corporations and nonprofits, and gives prices for every "Quote first" service
- [ ] A lawyer checks how passports and IDs are collected, stored and deleted
- [ ] Virus scanning for uploaded files
- [ ] Real support email: fill in `email` in `src/lib/site.ts`
