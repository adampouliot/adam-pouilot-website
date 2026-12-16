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

## 3D rocket

`/rocket` is a walkthrough of the L2 rocket built from its Fusion 360 CAD. To
update the model, export the assembly from Fusion as a STEP file and run:

```bash
bun scripts/step-to-glb.ts "path/to/Rocket.step" public/models/l2-rocket.glb
```

Each body keeps its Fusion name. Which parts each chapter pulls apart, and the
text beside them, live in `src/components/rocket/rocket-data.ts`.

## Deploying

Pushes to `main` deploy to production on Vercel; other branches get preview deployments.
