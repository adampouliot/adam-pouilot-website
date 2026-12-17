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

| Variable             | Purpose                                             |
| -------------------- | --------------------------------------------------- |
| `RESEND_API_KEY`     | Resend API key (required)                           |
| `CONTACT_FROM_EMAIL` | From address on a Resend-verified domain (optional) |

## How the pages work

Drawn, then built. Each subject is a sheet of coloured paper with its drawing printed on
it in ink, and then a photo of the real thing printed in its place.

Drawings share the sheet with one very large word. A photo is shown whole, with nothing on
top of it: the word goes and the sentence is set larger beside it. Only the opening photo
fills the screen.

Scrolling clicks from beat to beat like a dial. Past halfway the next beat is simply there:
text at once, picture in about a sixth of a second. Nothing moves up or down with the page,
and nothing is ever printed over something else: the old picture and text go in one frame. Beats are evenly spaced, so where the page is says which one is up, and it can't
stop between two (`src/print/deck.ts`). One push of the wheel or
one swipe is one beat, however hard it was (`src/print/wheel.ts`), and so is an arrow key or
Space. Someone who wheels through it fast is told, once, that the arrow keys are faster.

- **Home** (`src/components/Home.tsx`): the sheets in order, each with one word and a list
  of beats. A beat is a sentence, how the drawing is posed for it and maybe a photo.
- **Walkthroughs** (`src/components/Exhibit.tsx`): one more sheet each, in a pane that
  slides in from the right and leaves a tenth of what it was opened from in view, under a
  screen of dots. They stack (`src/routes/_home.tsx`), and which are open is kept in the
  browser's history (`src/components/panes.ts`), so Close, Esc, Back and a click on a strip
  all go back to the layer beneath, as it was. Pointing at a part, or tapping
  it, names it.
- **Printing** (`src/print/`): `looks.ts` has the papers and inks, `types.ts` describes
  beats and poses, `deck.ts` and `Sheets.tsx` do the scrolling, `Sheet.tsx` is one sheet
  with its type and its moves, and `press.ts` draws the
  models with one WebGL renderer shared by every sheet. It prints only when something has
  changed.

Nothing moves unless the page is being scrolled or a pane opened. Keep it to a sentence or two a beat, the
way you would say it out loud, with links inside the sentence rather than buttons. The spot
colour marks what the sentence is about.

## 3D models

Each hardware project has a walkthrough built from its Fusion 360 CAD: `/rocket` for the L2
rocket and `/projects/<slug>` for the rest (`l1-rocket`, `tarc-2022`, `tarc-2023`,
`turbofan`, `blazeblock`, `blazeblock-site`). The airbrake (`abs`) and BlazeBlock V2 are
taken apart on the home page instead, and a walkthrough only shows what the home page
hasn't. To update a model, export the assembly from Fusion as a STEP file and run:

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

The College Park map on the home page is drawn from the 3D map on Kato's Explore
page. `scripts/models/college-park.ts` reads Kato's own building models and their
positions from a checkout of the
Kato repo (`~/kato`, or set `KATO`), drops the glass, simplifies the rest and
lays it on College Park's streets from OpenStreetMap
(`scripts/models/college-park/osm.json`, the answer to `query.overpassql`):
`bun scripts/models/college-park.ts`.

The IDEA Factory, also on the home page, is
modelled from photos: `scripts/models/idea-factory.ts` draws it on
OpenStreetMap's footprint at the county's LiDAR heights
(`bun scripts/models/idea-factory.ts`).

Each project's beats, part names and camera angle live in `src/projects/`, listed in
`src/projects/index.ts`. A beat can open other projects from its text with `links`, fill
parts with the `spot` colour, keep only some in `focus`, pull them apart with `offsets` or
`explode`, and end on a `photo` (kept in `public/projects/<slug>/`). With `photos`, pointing
at a link in the text brings up its own, and `numbers` sets figures in place of a drawing. A
photo with `dots` is printed in ink like the drawings, for ones that don't look alike. A
project can also set `motion` for a mechanism, which a beat opens with `open`, as the
airbrake does.

## Deploying

Pushes to `main` deploy to production on Vercel; other branches get preview deployments.
