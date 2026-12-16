import type { Project, Vec3 } from "@/components/model/types";

/*
 * The E.A. Fernandez IDEA Factory, where the Startup Shell is. Built by
 * scripts/models/idea-factory.ts from photos, OpenStreetMap footprints and
 * the county's LiDAR heights. Metres; x east along Stadium Drive, y north, z up.
 */

const ABOVE = [
  "First floor",
  "Second floor",
  "Precast box",
  "Dichroic window",
  "Window frame",
  "Brick pier",
  "North wing",
  "Penthouse",
  "Fan well",
  "Startup Shell",
  "Roof terrace",
  "Grand stair",
  "Innovation Bridge",
];
const BOX = ["Precast box", "Dichroic window", "Window frame", "Brick pier"];
const up = (names: string[], h: number) => Object.fromEntries(names.map((n) => [n, [0, h, 0] as Vec3]));

export const ideaFactory: Project = {
  slug: "idea-factory",
  name: "IDEA Factory",
  title: "IDEA Factory 3D — Adam Pouliot",
  kicker: "Startup Shell · E.A. Fernandez IDEA Factory · UMD",
  description:
    "A line-drawn 3D model of the E.A. Fernandez IDEA Factory at the University of Maryland, home of the Startup Shell, built from photos.",
  modelUrl: "/models/idea-factory.glb",
  // Seen from Stadium Drive: east to the right, up is up.
  axes: [
    [1, 0, 0],
    [0, 0, 1],
    [0, -1, 0],
  ],
  base: [0.38, -0.75, 0],
  idle: "turn",
  chapters: [
    {
      id: "building",
      nav: "Building",
      title: "IDEA Factory",
      body: "The E.A. Fernandez IDEA Factory is the University of Maryland's engineering innovation building, and the Startup Shell's home. It's the only building at UMD paid for entirely by private donors. I modelled it from photos, with its footprint from OpenStreetMap and its heights from the county's LiDAR.",
      specs: [
        ["Opened", "2022"],
        ["Size", "60,000 sq ft"],
        ["Stories", "5 + basement"],
        ["Labs", "20+"],
        ["Cost", "$67M"],
        ["Architect", "EYP"],
        ["Builder", "Clark Construction"],
      ],
      items: [],
      focus: ABOVE,
      offsets: {},
    },
    {
      id: "startup-shell",
      nav: "Startup Shell",
      title: "Startup Shell",
      body: "Startup Shell is UMD's student-run incubator. It started in a storage closet in 2012, and when the IDEA Factory opened it moved into the glass pavilion at the building's east end, on the first floor: co-working space, a pitch stage and conference rooms, open to members around the clock. I'm the Shell's Director of Partnerships.",
      items: [
        { label: "Startup Shell", spec: "First floor, east end", parts: ["Startup Shell"] },
        { label: "Scholl Center", spec: "Prototyping lab, garage", parts: ["First floor"] },
        { label: "Grand stair", spec: "Up to the café", parts: ["Grand stair"] },
      ],
      focus: ["Startup Shell", "First floor", "Grand stair"],
      frame: ["Startup Shell", "Grand stair", "Brick pier", "Dichroic window", "Window frame", "Fan well"],
      offsets: {},
    },
    {
      id: "box",
      nav: "The box",
      title: "Floating box",
      body: "The architects flipped the usual building upside down: a solid white box of research space floats over two floors of glass. Its 104 precast panels look one of a kind, but were cast in only a few forms with different reveal patterns. The narrow slot windows between them light up at night.",
      items: [
        { label: "Precast box", spec: "Floors 3–5", parts: ["Precast box"] },
        { label: "Second floor", spec: "Glass, set back", parts: ["Second floor"] },
        { label: "First floor", spec: "Glass on Stadium Dr", parts: ["First floor"] },
      ],
      focus: ["Precast box", "Second floor", "First floor"],
      offsets: {},
    },
    {
      id: "window",
      nav: "Window",
      title: "Dichroic window",
      body: "The east end opens into a huge window set back in a flared frame. Its glass is laminated with a film that shifts color depending on where you stand and how the light hits it, from pink to violet to green. The third floor's collaboration corner sits in its glow.",
      items: [
        { label: "Dichroic window", spec: "Color-shifting film", parts: ["Dichroic window"] },
        { label: "Window frame", spec: "Flared, 2.6 m deep", parts: ["Window frame"] },
        { label: "Brick pier", spec: "Ironspot brick", parts: ["Brick pier"] },
      ],
      focus: ["Dichroic window", "Window frame", "Brick pier"],
      frame: ["Startup Shell", "Grand stair", "Brick pier", "Dichroic window", "Window frame", "Fan well"],
      offsets: {},
    },
    {
      id: "terrace",
      nav: "Terrace",
      title: "Terrace",
      body: "The pavilion's roof is the Ortanez Family Terrace: a lawn, a round planter and a curved bench behind a glass rail, right off the second-floor café. A grand stair climbs to it from the plaza between dark ironspot brick walls.",
      items: [
        { label: "Roof terrace", spec: "Second floor", parts: ["Roof terrace"] },
        { label: "Grand stair", spec: "From the plaza", parts: ["Grand stair"] },
        { label: "Café", spec: "Second floor, glass", parts: ["Second floor"] },
      ],
      focus: ["Roof terrace", "Grand stair", "Second floor"],
      frame: ["Startup Shell", "Grand stair", "Brick pier", "Dichroic window", "Window frame", "Fan well"],
      offsets: {},
    },
    {
      id: "bridge",
      nav: "Bridge",
      title: "Innovation Bridge",
      body: "A glass sky-bridge on the second floor joins the IDEA Factory to the Jeong H. Kim Engineering Building next door, and through it to the university's FabLab.",
      items: [{ label: "Innovation Bridge", spec: "To the Kim Building", parts: ["Innovation Bridge"] }],
      focus: ["Innovation Bridge", "Brick pier"],
      frame: ["Innovation Bridge", ...["Startup Shell", "Grand stair", "Brick pier", "Dichroic window", "Window frame", "Fan well"]],
      offsets: {},
    },
    {
      id: "top",
      nav: "Top floors",
      title: "Top floors",
      body: "The rotorcraft center fills the fourth and fifth floors, with a monorail hoist that lifts aircraft and heavy equipment straight up the side of the building. The north wing, in dark ironspot brick, carries a louvered mechanical penthouse, and two big fans sit in a well over the window.",
      items: [
        { label: "North wing", spec: "Ironspot brick", parts: ["North wing"] },
        { label: "Penthouse", spec: "Louvered", parts: ["Penthouse"] },
        { label: "Fan well", spec: "×2 fans", parts: ["Fan well"] },
      ],
      focus: ["North wing", "Penthouse", "Fan well"],
      offsets: {},
    },
    {
      id: "basement",
      nav: "Below grade",
      title: "Below grade",
      body: "Most UMD buildings have no basement because the water table is so high. This one does: the Quantum Technology Center's labs sit below grade on a 3.5-foot-thick concrete mat that keeps vibration out of the experiments, with a drainage system under it to keep the water out.",
      items: [
        { label: "Basement", spec: "Quantum labs", parts: ["Basement"] },
        { label: "Mat slab", spec: "3.5 ft thick", parts: ["Mat slab"] },
      ],
      focus: ["Basement", "Mat slab"],
      offsets: { Basement: [0, -4, 0], "Mat slab": [0, -8, 0] },
    },
    {
      id: "lifted",
      nav: "Lifted",
      title: "Lifted apart",
      body: "The building pulled apart: the basement under the glass base, the box lifted off it, and the mechanical floors on top. Drag to spin it, and click any part to zoom in.",
      specs: [["Parts", "15"]],
      items: [],
      focus: "*",
      offsets: {
        ...up(BOX, 10),
        "Fan well": [0, 18, 0],
        Penthouse: [0, 16, 0],
        Basement: [0, -6, 0],
        "Mat slab": [0, -10, 0],
      },
    },
  ],
  labels: {
    "First floor": "First floor · Scholl Center",
    "Second floor": "Second floor · café",
    "Roof terrace": "Ortanez Family Terrace",
    Basement: "Basement · Quantum Technology Center",
  },
};
