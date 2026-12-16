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
const LANDMARKS = [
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
const CAMPUS = ["UMD campus", ...LANDMARKS];
const TRANSIT = ["Metro and rail", "Purple Line"];
/** The middle of the map, campus and the Route 1 strip, where Kato's map opens. */
const CORE = ["Terrapin Row", "The Nine", "Domain College Park Apartments", "Discovery House UMD", "XFINITY Center"];
const ROUTE_1 = ["The Nine", "Tempo", "University View", "The Alloy", "The Varsity", "Parkside", "Rambler College Park North", "Discovery House UMD", "Rambler College Park South"];

export const collegePark: Project = {
  slug: "college-park",
  name: "College Park",
  title: "College Park 3D Map — Adam Pouliot",
  kicker: "Kato Housing · Explore map · College Park, MD",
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
  chapters: [
    {
      id: "map",
      nav: "Map",
      title: "College Park",
      body: "Kato's Explore page puts every apartment we list on a 3D map of College Park, so students can see where a building really sits relative to campus before they ever tour it. This is that map drawn in lines, from the same models: the apartment buildings, the University of Maryland campus and its landmarks, on College Park's streets.",
      specs: [
        ["Apartment models", "23"],
        ["Campus landmarks", "9"],
        ["Area", "≈ 4.1 × 5.2 km"],
        ["Map data", "© OpenStreetMap"],
        ["Heights", "County LiDAR"],
      ],
      items: [],
      focus: "*",
      frame: CORE,
      offsets: {},
    },
    {
      id: "apartments",
      nav: "Apartments",
      title: "Housing",
      body: "Every building Kato lists has its own low-poly model, shaped from its exact OpenStreetMap footprint, courtyards included, and dressed from reference photos, Street View and aerial views: brick or panel walls, the retail base, balconies, what sits on the roof. A building too new for OpenStreetMap is traced from the property's own plans. Here they're lifted off the map.",
      items: [
        { label: "Terrapin Row", spec: "Knox Rd", parts: ["Terrapin Row"] },
        { label: "The Varsity", spec: "Route 1", parts: ["The Varsity"] },
        { label: "University View", spec: "Route 1", parts: ["University View"] },
        { label: "South Campus Commons", spec: "On campus", parts: ["South Campus Commons"] },
        { label: "Every apartment", spec: "×23", parts: APARTMENTS },
      ],
      focus: APARTMENTS,
      frame: CORE,
      offsets: {},
      lift: [0, 60, 0],
    },
    {
      id: "route-1",
      nav: "Route 1",
      title: "Route 1",
      body: "Most of the newer student high-rises line Baltimore Avenue, US Route 1, along the east edge of campus. On Kato's map, the buildings with listings are tinted so they stand out from the rest of the city, and picking one highlights it.",
      items: [
        { label: "Baltimore Avenue", spec: "US 1", parts: ["Route 1"] },
        { label: "Apartments", spec: "×23", parts: APARTMENTS },
      ],
      focus: ["Route 1", ...APARTMENTS],
      frame: ROUTE_1,
      offsets: {},
    },
    {
      id: "campus",
      nav: "Campus",
      title: "Campus",
      body: "The rest of the map is campus. Every University of Maryland building is built in the style it has in real life, mostly red-brick Georgian with slate roofs, with metal panel for the modern ones, at heights from Prince George's County's LiDAR-measured footprints. The landmarks get hand-built models of their own.",
      items: [
        { label: "SECU Stadium", spec: "Landmark", parts: ["SECU Stadium"] },
        { label: "McKeldin Library", spec: "Landmark", parts: ["McKeldin Library"] },
        { label: "Memorial Chapel", spec: "Landmark", parts: ["Memorial Chapel"] },
        { label: "XFINITY Center", spec: "Landmark", parts: ["XFINITY Center"] },
        { label: "Iribe Center", spec: "Landmark", parts: ["Brendan Iribe Center"] },
        { label: "Campus buildings", spec: "Every other one", parts: ["UMD campus"] },
      ],
      focus: CAMPUS,
      frame: LANDMARKS,
      offsets: {},
    },
    {
      id: "walking",
      nav: "Walk to class",
      title: "Walk to class",
      body: "What students really ask is how far a place is from their classes. Kato works out the walking time from each apartment to eight spots on campus, from Iribe and STAMP to the dining halls and the gym, along real walking routes rather than in a straight line.",
      items: [
        { label: "Brendan Iribe Center", spec: "Computer science", parts: ["Brendan Iribe Center"] },
        { label: "Campus Drive", spec: "Across campus", parts: ["Campus Drive"] },
        { label: "Apartments", spec: "×23", parts: APARTMENTS },
      ],
      focus: ["Campus Drive", "Route 1", "Brendan Iribe Center", "McKeldin Library", ...APARTMENTS],
      frame: ["Brendan Iribe Center", "McKeldin Library", "Terrapin Row", "University View", "The Varsity"],
      offsets: {},
    },
    {
      id: "transit",
      nav: "Transit",
      title: "Transit",
      body: "College Park's Metro station and the rail line beside it sit just east of Route 1. The Purple Line, a light rail still being built, will run straight through campus along Campus Drive.",
      items: [
        { label: "Metro and rail", spec: "Green Line, MARC", parts: ["Metro and rail"] },
        { label: "Purple Line", spec: "Being built", parts: ["Purple Line"] },
        { label: "Campus Drive", spec: "Through campus", parts: ["Campus Drive"] },
      ],
      focus: [...TRANSIT, "Campus Drive"],
      frame: CORE,
      offsets: {},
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
