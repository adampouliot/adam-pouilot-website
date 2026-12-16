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

## How the pages work

The screen always holds the same three things, in the same order: one picture at the
back (a drawing, or a photo covering it), one sentence, and one very large word
(`src/components/Stage.tsx`). Scrolling only picks the beat. When the beat changes,
what was there goes at once and everything new arrives together, so wherever the page
stops, the screen is finished. Two pictures are never on screen at the same time.

- **Home** (`src/components/Home.tsx`): the beats, with their text and photos, are a list
  at the top of the file. Behind them is one 3D drawing, to scale, from College Park down
  to the airbrake inside a rocket. `src/projects/drawing.ts` places the objects (real
  sizes, in metres) and the camera's stops, and `src/components/model/Drawing.tsx` draws
  them and flies straight from stop to stop.
- **Walkthroughs** (`src/components/model/Exhibit.tsx` and `ExhibitScene.tsx`): scrolling
  takes the model apart, dragging turns it, and pointing at a part (or tapping it) names
  it. They open over the home page, which stays as it was underneath
  (`src/routes/_home.tsx`), so closing one changes nothing about where you were.

Keep it to a sentence or two a beat, with links inside the sentence rather than buttons.
Green marks what the sentence is about.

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

The College Park map on the home page is a line
drawing of the 3D map on Kato's Explore page. `scripts/models/college-park.ts`
reads Kato's own building models and their positions from a checkout of the
Kato repo (`~/kato`, or set `KATO`), drops the glass, simplifies the rest and
lays it on College Park's streets from OpenStreetMap
(`scripts/models/college-park/osm.json`, the answer to `query.overpassql`):
`bun scripts/models/college-park.ts`.

The IDEA Factory, also on the home page, is
modelled from photos: `scripts/models/idea-factory.ts` draws it on
OpenStreetMap's footprint at the county's LiDAR heights
(`bun scripts/models/idea-factory.ts`).

Each project's scenes, part names and camera angle live in `src/projects/`, listed in
`src/projects/index.ts` in the order "Next" goes through them. A scene can fill parts
`green`, keep only some in `focus`, pull them apart with `offsets` or `explode`, and end
on a `photo` (kept in `public/projects/<slug>/`). A project can also set `motion` to
animate a mechanism, as the airbrake does with its flaps.

## Deploying

Pushes to `main` deploy to production on Vercel; other branches get preview deployments.
