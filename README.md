# Adam Pouliot

Personal website for Adam Pouliot, Founder & CEO of Kato Housing.

Built with React, TanStack Start, Tailwind CSS, and Vite. Hosted on Vercel.

## Development

Requires [Bun](https://bun.sh).

```sh
bun install
cp .env.example .env   # then fill in RESEND_API_KEY
bun run dev
```

## Contact form

The "Start a conversation" form sends email through [Resend](https://resend.com).
Set these environment variables locally in `.env` and in the Vercel project settings:

| Variable | Purpose |
| --- | --- |
| `RESEND_API_KEY` | Resend API key (required) |
| `CONTACT_FROM_EMAIL` | From address on a Resend-verified domain (optional) |

## Deploying

Pushes to `main` deploy to production on Vercel; other branches get preview deployments.
