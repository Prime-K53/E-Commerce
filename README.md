This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:5282](http://localhost:5282) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Prime Printing operations

- **Run:** `npm run dev` (http://localhost:5282) or `npm run build && npm start` (port 5282).
- **Environment:** copy `.env.example` to `.env`. Set `ADMIN_PASSWORD`, `SESSION_SECRET`, `APP_URL`, and optional `SMTP_*` values. The app fails closed if admin secrets are missing.
- **Database:** SQLite via Prisma. Apply migrations with `npm run db:migrate` (production) or `npm run db:push` (local schema sync). Seed/reseed with `node prisma/seed.mjs` — this resets catalog, orders and settings. Back up with `npm run db:backup`.
- **Tests/types:** `npm test`, `npm run typecheck`. CI runs both plus the production build.
- **Email:** configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS` and `MAIL_FROM` to send new-order and status emails. Leave `SMTP_HOST` empty to disable.
- **Production:** serve over HTTPS, set `APP_URL`, rotate `ADMIN_PASSWORD`, and schedule `db:backup`. The app uses SQLite on a single disk; plan backups and a restore test before relying on it.
