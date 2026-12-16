import type { Project } from "@/components/model/types";

/*
 * College Park, after the 3D map on Kato's Explore page. Built by
 * scripts/models/college-park.ts from Kato's own models and OpenStreetMap
 * streets. Metres; x east, y north, z up.
 */

export const APARTMENTS = [
  "The Varsity",
  "University View",
  "Terrapin Row",
  "Union on Knox",
  "The Standard",
  "Aspen Heights",
  "Rambler College Park South",
  "The Hub",
  "Tempo",
  "The Alloy",
  "Parkside",
  "Aster",
  "Domain College Park Apartments",
  "The Nine",
  "Flats at College Park",
  "Monument Village",
  "The Courtyards",
  "South Campus Commons",
  "Discovery House UMD",
  "4201River Atworth",
  "Vie Towers",
  "Rambler College Park North",
  "Terra Student Housing",
];
const CLASSES = ["Brendan Iribe Center", "McKeldin Library"];
/** The middle of the map, campus and the Route 1 strip, where Kato's map opens. */
const CORE = ["Terrapin Row", "University View", "Discovery House UMD", "SECU Stadium"];

export const collegePark: Project = {
  slug: "college-park",
  name: "College Park",
  title: "College Park 3D Map — Adam Pouliot",
  description:
    "A line-drawn 3D map of College Park after the one on Kato Housing's Explore page: every apartment building Kato lists, the UMD campus and its landmarks, on the city's streets.",
  modelUrl: "/models/college-park.glb",
  // North runs into the screen, up is up.
  axes: [
    [1, 0, 0],
    [0, 0, 1],
    [0, -1, 0],
  ],
  base: [0.75, 0, 0],
  idle: "turn",
  scenes: [
    {
      text: "Every building on Kato, modeled from its real footprint, so students can see where a place sits before they tour it.",
      green: APARTMENTS,
      frame: CORE,
    },
    {
      text: "What they really ask is how far it is to class, so Kato works out the walk along real routes.",
      focus: ["Campus Drive", "Route 1", ...CLASSES, ...APARTMENTS],
      green: APARTMENTS,
      frame: [...CLASSES, "Terrapin Row", "University View", "The Varsity"],
      photo: {
        src: "/projects/kato/asking-students.jpg",
        alt: "Adam talking with two students at the Kato table",
        text: "I found that out by asking them.",
        position: "50% 40%",
      },
    },
  ],
  labels: {
    "Route 1": "Baltimore Avenue (US 1)",
    "University Boulevard": "University Boulevard",
    "UMD campus": "UMD campus buildings",
    "Main roads": "Main road",
    Streets: "Street",
    "Metro and rail": "Metro and rail",
  },
};
