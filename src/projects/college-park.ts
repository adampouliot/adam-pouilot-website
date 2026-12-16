import type { Model } from "@/print/types";

/*
 * College Park, after the 3D map on Kato's Explore page. Built by
 * scripts/models/college-park.ts from Kato's own models and OpenStreetMap
 * streets. Metres; x east, y north, z up.
 */

/** The buildings Kato lists. */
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
