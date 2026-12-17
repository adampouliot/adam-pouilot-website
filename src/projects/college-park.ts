import type { Model } from "@/print/types";

/*
 * College Park, after the 3D map on Kato's Explore page. Built by
 * scripts/models/college-park.ts from Kato's own models and OpenStreetMap
 * streets. Metres; x east, y north, z up.
 */

/** The buildings Kato lists, with the ones that stand close to each other together. */
export const BLOCKS = [
  ["The Varsity", "University View", "Rambler College Park North", "The Alloy", "Parkside"],
  [
    "Terrapin Row",
    "The Standard",
    "Aspen Heights",
    "The Hub",
    "Aster",
    "South Campus Commons",
    "Union on Knox",
    "Rambler College Park South",
  ],
  ["Flats at College Park", "Monument Village"],
  ["Tempo", "The Nine"],
  ["Domain College Park Apartments"],
  ["The Courtyards"],
  ["Discovery House UMD"],
  ["4201River Atworth"],
  ["Vie Towers"],
  ["Terra Student Housing"],
];
export const APARTMENTS = BLOCKS.flat();

/** The roads people find their way by. */
export const ROADS = ["Main roads", "University Boulevard", "Campus Drive", "Route 1"];

/** What everyone knows on campus. */
export const CAMPUS = [
  "UMD campus",
  "SECU Stadium",
  "McKeldin Library",
  "Memorial Chapel",
  "XFINITY Center",
  "Jones-Hill House",
  "E.A. Fernandez IDEA Factory",
  "Brendan Iribe Center",
  "Stanley R. Zupnik Hall",
  "The Hotel at the University of Maryland",
];

export const collegePark: Model = {
  slug: "college-park",
  modelUrl: "/models/college-park.glb",
  // North runs into the screen, up is up.
  axes: [
    [1, 0, 0],
    [0, 0, 1],
    [0, -1, 0],
  ],
};
