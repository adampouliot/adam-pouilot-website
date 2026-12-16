# Adam Pouliot

Personal website for Adam Pouliot, Co-Founder & CEO of Kato Housing.

Built with React, TanStack Start, Tailwind CSS, and Vite. Hosted on Vercel.

## Development

Requires [Bun](https://bun.sh).

```sh
bun install
cp .env.example .env   # then fill in RESEND_API_KEY
bun run dev
```

## Contact form

The contact form sends email through [Resend](https://resend.com).
Set these environment variables locally in `.env` and in the Vercel project settings:

| Variable | Purpose |
| --- | --- |
| `RESEND_API_KEY` | Resend API key (required) |
| `CONTACT_FROM_EMAIL` | From address on a Resend-verified domain (optional) |

## The home page

The home page is one 3D drawing, to scale. Scrolling zooms from College Park down to
the airbrake inside a rocket, stopping at each thing the page talks about. Green
marks what the text at that stop is about, and labels open the walkthroughs.

`src/projects/drawing.ts` places the objects (real sizes, in metres) and the camera's
stops; `src/components/model/Drawing.tsx` draws them; the text for each stop is in
`src/routes/index.tsx`.

## 3D models

Each hardware project has a walkthrough built from its Fusion 360 CAD:
`/rocket` for the L2 rocket and `/projects/<slug>` for the rest (`l1-rocket`, `tarc-2022`, `tarc-2023`,
`abs`, `turbofan`, `blazeblock`, `blazeblock-v2`, `blazeblock-site`, plus
`college-park` and `idea-factory`). To update
a model, export the assembly from Fusion as a STEP file and run:

```bash
bun scripts/step-to-glb.ts "path/to/Model.step" public/models/<slug>.glb [scripts/models/<slug>.json]
```

Each body keeps its Fusion name. The optional JSON config cleans up exports
full of imported hardware: `groups` merges bodies by name (an Arduino's
hundreds of pins become one part), `absorbBelow` folds tiny bodies into the
part around them, `keep` exempts names from that, `drop` leaves bodies out
and `maxTriangles` simplifies heavy parts. See `scripts/models/` for examples.

The L1 rocket has CAD for only its printed parts, so
`scripts/models/l1-rocket.ts` builds the rest of the airframe from the
OpenRocket design and stitches the two together (`bun scripts/models/l1-rocket.ts`).
The TARC 2023 rocket has no airframe CAD at all: `scripts/models/tarc-2023.ts`
builds it from photos and places the airbrake's real parts (read from
`public/models/abs.glb`) inside, with flap slots cut where the open flaps pass
through the tube (`bun scripts/models/tarc-2023.ts`).

The College Park map (`/projects/college-park`) is a line
drawing of the 3D map on Kato's Explore page. `scripts/models/college-park.ts`
reads Kato's own building models and their positions from a checkout of the
Kato repo (`~/kato`, or set `KATO`), drops the glass, simplifies the rest and
lays it on College Park's streets from OpenStreetMap
(`scripts/models/college-park/osm.json`, the answer to `query.overpassql`):
`bun scripts/models/college-park.ts`.

The IDEA Factory (`/projects/idea-factory`) is
modelled from photos: `scripts/models/idea-factory.ts` draws it on
OpenStreetMap's footprint at the county's LiDAR heights
(`bun scripts/models/idea-factory.ts`).

Each project's chapters, labels and camera angle live in `src/projects/`,
listed in `src/projects/index.ts`. A project can also set `motion` to animate
a mechanism, as the airbrake does with its flaps (its `chapters` limits it to some chapters), and `photos` to show build
photos (kept in `public/projects/<slug>/`) under a chapter's text. A chapter's `frame` lists the parts the camera fits to, when that
shouldn't be every part it highlights (the map's core rather than its outskirts).

## Deploying

Pushes to `main` deploy to production on Vercel; other branches get preview deployments.
