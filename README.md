# Repo-to-README

Repo-to-README is a Next.js 15 App Router product that turns any public GitHub repository into a production-ready README in about one minute.

## What it does

- Paste a GitHub URL in `/tool`
- Server analyzes repository structure and key files
- AI generates a complete README with quickstart, installation, API reference, examples, and badges
- User previews, copies, and downloads markdown

## Monetization flow

- Stripe Payment Link is used directly for checkout (`NEXT_PUBLIC_STRIPE_PAYMENT_LINK`)
- Stripe webhook records paid email addresses
- Paid users unlock access by email
- Access is enforced via signed HttpOnly cookie

## Local setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Then open:

- `http://localhost:3000` for landing page
- `http://localhost:3000/tool` for paywalled tool
- `http://localhost:3000/api/health` for health check

## Required environment variables

```env
NEXT_PUBLIC_STRIPE_PAYMENT_LINK=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
STRIPE_WEBHOOK_SECRET=
```

Optional:

```env
OPENAI_API_KEY=
OPENAI_MODEL=
GITHUB_TOKEN=
STRIPE_SECRET_KEY=
```

## Stripe webhook

Point Stripe webhook endpoint to:

```text
POST /api/webhooks/stripe
```

Listen for:

- `checkout.session.completed`

## Production notes

- Route handlers run in Node.js runtime
- Purchase records are stored in `data/purchases.json`
- If `OPENAI_API_KEY` is missing, generator falls back to deterministic README output
