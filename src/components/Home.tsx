import { createContext, useEffect, useMemo, type ReactNode } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ContactForm } from "@/components/ContactForm";
import { ProjectLink } from "@/components/ProjectLink";
import { airbrake } from "@/projects/abs";
import { blazeblockV2 } from "@/projects/blazeblock-v2";
import { APARTMENTS, CAMPUS, collegePark, ROADS } from "@/projects/college-park";
import { ideaFactory } from "@/projects/idea-factory";
import { l1Rocket, UPPER } from "@/projects/l1-rocket";
import { l2Rocket } from "@/projects/l2-rocket";
import { tarc2022 } from "@/projects/tarc-2022";
import { tarc2023 } from "@/projects/tarc-2023";
import { looks } from "@/print/looks";
import type { Pick, SheetProps } from "@/print/Sheet";
import { Sheets } from "@/print/Sheets";
import type { Beat, Figure, Pose } from "@/print/types";

/** Whether the home page is still there under a walkthrough. */
export const HomeBelow = createContext(false);

function Out({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="go">
      {children}
    </a>
  );
}
const To = ({ id, children }: { id: string; children: ReactNode }) => (
  <a href={`#${id}`} className="go">
    {children}
  </a>
);

const HELLO: Beat[] = [
  {
    text: (
      <p>
        I&apos;m co-founder and CEO of <To id="kato">Kato</To>, which helps Maryland students find
        apartments. I&apos;m also Director of Partnerships at{" "}
        <To id="startup-shell">Startup Shell</To>, and I build <To id="rockets">rockets</To>.{" "}
        <To id="contact">Say hello</To>.
      </p>
    ),
    photo: {
      src: "/projects/spaceport.jpg",
      alt: "The launch field at Spaceport America under a low sun",
      focal: [0.5, 0.35],
    },
  },
];

const TOWN: Figure = [{ model: collegePark }];
/** Turned so that every building Kato lists is in view, and none of them behind the text. */
const FROM_ABOVE = {
  view: [0.8, 1.4, 0],
  tallView: [0.85, 0, 0],
  frame: APARTMENTS,
  whole: true,
  pen: 0.4,
} satisfies Pose;
const KATO: Beat[] = [
  {
    ...FROM_ABOVE,
    text: <p>Finding an apartment in College Park was miserable.</p>,
    focus: [...CAMPUS, ...APARTMENTS, ...ROADS],
  },
  {
    ...FROM_ABOVE,
    text: (
      <p>
        So I talked to students and built <Out href="https://katohousing.org">Kato</Out>. The yellow
        buildings are all on it.
      </p>
    ),
    focus: [...APARTMENTS, ...ROADS],
    spot: APARTMENTS,
    grow: APARTMENTS,
    growBy: 2.2,
  },
  {
    text: (
      <p>
        Nearly 15,000 people have used it without us paying for a single ad, and several property
        managers are paying customers now. It&apos;s been{" "}
        <Out href="https://youtu.be/8rZsTD7p6P0?si=MZjiwlSzEfN6Ljhe&t=854">on TV</Out> and in{" "}
        <Out href="https://today.umd.edu/finding-an-off-campus-apartment-can-be-stressful-a-student-created-platform-aims-to-change-that">
          Maryland Today
        </Out>
        .
      </p>
    ),
    photo: {
      src: "/projects/kato/interview.jpg",
      alt: "Adam being filmed at the Kato table",
      focal: [0.5, 0.42],
      left: 0.2,
    },
  },
];

const BUILDING: Figure = [{ model: ideaFactory }];
const SHELL: Beat[] = [
  {
    text: (
      <p>
        Startup Shell is Maryland&apos;s student-run startup incubator. Its alumni have built
        companies worth more than $2 billion.
      </p>
    ),
    view: [0.42, -0.6, 0],
  },
  {
    text: (
      <p>It started in a storage closet. Now it has its own end of the IDEA Factory, in red.</p>
    ),
    view: [0.42, -0.8, 0],
    spot: ["Startup Shell"],
    frame: ["Startup Shell", "Precast box"],
    size: 1.1,
  },
  {
    text: (
      <p>
        I&apos;m <Out href="https://startupshell.org">the Shell&apos;s</Out> Director of
        Partnerships. I work with the alumni, donors and sponsors who fund it.
      </p>
    ),
    photo: {
      src: "/projects/startup-shell/talk.jpg",
      alt: "A full room facing two speakers at Startup Shell",
      focal: [0.5, 0.7],
    },
  },
];

/** On their way up, side by side. */
const LINE_UP: Figure = [
  { model: tarc2022, at: [700, 330, 0] },
  { model: l2Rocket, at: [0, 0, 0] },
  { model: l1Rocket, at: [900, -300, 0] },
  { model: tarc2023, at: [500, -560, 0] },
];
const OPENS: Record<string, string> = {
  "l2-rocket": "Onyx II",
  "l1-rocket": "L1",
  "tarc-2022": "TARC 2022",
  "tarc-2023": "TARC 2023",
};
const rocketName = ({ slug }: Pick) => OPENS[slug];
const rocket = (slug: string) => (
  <ProjectLink slug={slug} className="go">
    {OPENS[slug]}
  </ProjectLink>
);
const ROCKETS: Beat[] = [
  {
    text: (
      <p>
        I&apos;ve been building rockets since high school. Go ahead and open one up: there&apos;s{" "}
        {rocket("l2-rocket")}, {rocket("l1-rocket")}, {rocket("tarc-2022")} and{" "}
        {rocket("tarc-2023")}.
      </p>
    ),
    view: [0.35, 0.3, 0.42],
    spot: ["l1-rocket"],
  },
  {
    text: (
      <p>
        This one didn&apos;t go so well. A connection came loose and it{" "}
        <ProjectLink slug="l1-rocket" className="go">
          fell from 2,000 feet
        </ProjectLink>
        .
      </p>
    ),
    view: [0.35, 0.3, 0.3],
    spot: UPPER.map((name) => `l1-rocket/${name}`),
    focus: ["l1-rocket"],
    lift: UPPER.map((name) => `l1-rocket/${name}`),
    liftBy: [150, 90, 0],
    size: 0.9,
  },
  {
    text: (
      <p>That&apos;s the top half, on a table. I rebuilt it and flew it again a month later.</p>
    ),
    photo: {
      src: "/projects/l1-rocket/aftermath.jpg",
      alt: "The broken rocket laid out in pieces on a table after the crash",
      focal: [0.5, 0.3],
    },
  },
];
const DETECTOR: Figure = [{ model: blazeblockV2 }];
const BLAZEBLOCK: Beat[] = [
  {
    text: (
      <p>
        A smoke detector has to wait for the smoke to reach it. I wanted one that just looks for the
        fire, so I built it in high school.
      </p>
    ),
    view: [0.62, 0.5, 0],
  },
  {
    text: (
      <p>
        There&apos;s not that much to it: a flame sensor in the lid, an Arduino and a buzzer.{" "}
        <ProjectLink slug="blazeblock-v2" className="go">
          Have a look inside
        </ProjectLink>
        .
      </p>
    ),
    view: [0.5, 0.6, 0],
    explode: [0.9, 3.4, 0.9],
    spot: ["SOLID", "Lens"],
  },
  {
    text: <p>When I tested them side by side it was 83% faster, so I filed a patent.</p>,
    photo: {
      src: "/projects/blazeblock/on-the-windowsill.jpg",
      alt: "The BlazeBlock prototype on a windowsill with its green light on",
      focal: [0.5, 0.84],
      left: 0.3,
    },
  },
];

const PUCK: Figure = [{ model: airbrake }];
const FLAPS = ["Flap1", "Flap2", "Flap3"];
const AIRBRAKE: Beat[] = [
  {
    text: <p>One contest wanted our rocket to stop at exactly 850 feet. So I gave it brakes.</p>,
    view: [0.55, 0.4, 0],
    frame: ["Upper Disk", "Lower Disk"],
    size: 0.86,
  },
  {
    text: (
      <p>
        Partway up, a servo swings these three flaps out into the wind.{" "}
        <ProjectLink slug="abs" className="go">
          Take it apart
        </ProjectLink>{" "}
        if you want to see how.
      </p>
    ),
    view: [0.75, 0.9, 0],
    frame: ["Upper Disk", "Lower Disk"],
    size: 0.86,
    spot: FLAPS,
    open: 1,
  },
  {
    text: <p>I drew it on my laptop, on the train from Baltimore to New York.</p>,
    photo: {
      src: "/projects/abs/designing-on-the-train.jpg",
      alt: "The airbrake's gears in CAD on a laptop in a dark train",
      focal: [0.5, 0.35],
    },
  },
];

const BYE: Beat[] = [
  {
    text: (
      <>
        <p>
          I&apos;m a senior at Maryland and all in on Kato. Send me a note, it goes straight to my
          inbox. I&apos;m also on <Out href="https://linkedin.com/in/-adam-pouliot/">LinkedIn</Out>,{" "}
          <Out href="https://www.instagram.com/adam_pouliot/">Instagram</Out>,{" "}
          <Out href="https://x.com/adam_pouliot_">Twitter</Out> and{" "}
          <Out href="https://github.com/adampouliot">GitHub</Out>.
        </p>
        <div className="pointer-events-auto mt-2">
          <ContactForm />
        </div>
      </>
    ),
    photo: { src: "/projects/adam.jpg", alt: "Adam Pouliot", focal: [0.5, 0.1], left: 0.42 },
  },
];

export function Home({ covered }: { covered: boolean }) {
  const navigate = useNavigate();
  const sheets = useMemo<SheetProps[]>(() => {
    const open = ({ slug }: Pick) => {
      if (slug === "l2-rocket") navigate({ to: "/rocket", resetScroll: false });
      else navigate({ to: "/projects/$slug", params: { slug }, resetScroll: false });
    };
    return [
      { id: "top", look: looks.plain, word: "Adam Pouliot", beats: HELLO },
      { id: "kato", look: looks.kato, word: "Kato", beats: KATO, figure: TOWN },
      {
        id: "startup-shell",
        look: looks.shell,
        word: "Startup Shell",
        beats: SHELL,
        figure: BUILDING,
      },
      {
        id: "rockets",
        look: looks.rockets,
        word: "Rockets",
        beats: ROCKETS,
        figure: LINE_UP,
        nameOf: rocketName,
        onOpen: open,
      },
      {
        id: "blazeblock",
        look: looks.blazeblock,
        word: "BlazeBlock",
        beats: BLAZEBLOCK,
        figure: DETECTOR,
      },
      { id: "airbrake", look: looks.airbrake, word: "Airbrake", beats: AIRBRAKE, figure: PUCK },
      { id: "contact", look: looks.plain, word: "Say hello", beats: BYE },
    ];
  }, [navigate]);

  // A link to a place on the page goes there at once, before anything is drawn.
  useEffect(() => {
    if (window.location.hash)
      document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
  }, []);

  return (
    <main inert={covered}>
      <Sheets sheets={sheets} covered={covered} />
    </main>
  );
}
