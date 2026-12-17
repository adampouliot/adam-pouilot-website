import { useCallback, useEffect, useMemo, useRef, type ReactNode } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ContactForm } from "@/components/ContactForm";
import { addressOf, usePanes } from "@/components/panes";
import { ProjectLink } from "@/components/ProjectLink";
import { airbrake, FLAPS, PARTS as AIRBRAKE_PARTS, SERVO } from "@/projects/abs";
import { blazeblock } from "@/projects/blazeblock";
import { blazeblockSite } from "@/projects/blazeblock-site";
import { blazeblockV2, PARTS as BLAZEBLOCK_PARTS } from "@/projects/blazeblock-v2";
import { APARTMENTS, BLOCKS, CAMPUS, collegePark, ROADS } from "@/projects/college-park";
import { ideaFactory } from "@/projects/idea-factory";
import { l1Rocket, UPPER } from "@/projects/l1-rocket";
import { l2Rocket } from "@/projects/l2-rocket";
import { tarc2022 } from "@/projects/tarc-2022";
import { tarc2023 } from "@/projects/tarc-2023";
import { projects } from "@/projects";
import { looks, sheetOf } from "@/print/looks";
import type { Pick, SheetProps } from "@/print/Sheet";
import { Sheets } from "@/print/Sheets";
import type { Beat, Figure, Pose, Vec3 } from "@/print/types";

/** A link to somewhere else. With a `photo` it brings that one up, and shows when it is `up`. */
function Out({
  href,
  photo,
  up,
  children,
}: {
  href: string;
  photo?: number;
  up?: number;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="go"
      data-photo={photo}
      data-up={(photo !== undefined && photo === up) || undefined}
    >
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
        I co-founded <To id="kato">KATO</To> to help college students find housing. I direct
        partnerships at <To id="startup-shell">Startup Shell</To>. I also build{" "}
        <To id="rockets">rockets</To>. <To id="contact">Say hi</To>!
      </p>
    ),
    photo: {
      src: "/projects/spaceport.jpg",
      size: [1024, 768],
      alt: "The launch field at Spaceport America under a low sun",
      fills: [0.5, 0.6],
      ground: "#4a392b",
    },
  },
];

const TOWN: Figure = [{ model: collegePark }];
/** Turned so that every building Kato lists is in view, and none of them behind the text. */
const FROM_ABOVE = {
  view: [0.8, 1.4, 0],
  tallView: [0.85, 0, 0],
  frame: APARTMENTS,
  grow: BLOCKS,
  growBy: 1.6,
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
        buildings source tenants through us.
      </p>
    ),
    focus: [...APARTMENTS, ...ROADS],
    spot: APARTMENTS,
    grown: true,
  },
  {
    text: <p>Turns out a lot of people needed it.</p>,
    numbers: [
      ["15,000", "people, give or take"],
      ["685+", "apartments listed"],
      ["135+", "sublets up"],
      ["$6,000", "in prizes and grants"],
    ],
  },
  {
    text: (up) => (
      <p>
        Then{" "}
        <Out href="https://youtu.be/8rZsTD7p6P0?si=MZjiwlSzEfN6Ljhe&t=854" photo={0} up={up}>
          CTV News
        </Out>{" "}
        had me on, and{" "}
        <Out
          href="https://today.umd.edu/finding-an-off-campus-apartment-can-be-stressful-a-student-created-platform-aims-to-change-that"
          photo={1}
          up={up}
        >
          Maryland Today
        </Out>{" "}
        wrote about it. We also won $3,000 at{" "}
        <Out
          href="https://www.rhsmith.umd.edu/centers-initiatives/dingman-lamone-center/initiatives-programs/pitch-dingman-competition"
          photo={2}
          up={up}
        >
          Pitch Dingman
        </Out>{" "}
        and $2,000 from{" "}
        <Out href="https://dogood.umd.edu" photo={3} up={up}>
          Do Good
        </Out>
        .
      </p>
    ),
    photos: [
      {
        src: "/projects/kato/ctv-news.jpg",
        size: [1700, 1000],
        dots: true,
        alt: "Adam on CTV News, captioned co-founder of Kato",
      },
      {
        src: "/projects/kato/maryland-today.jpg",
        size: [1700, 1000],
        dots: true,
        alt: "A student walking past the campus gate in College Park",
      },
      {
        src: "/projects/kato/pitch-dingman.jpg",
        size: [1700, 1000],
        dots: true,
        alt: "The Kato team holding a big check for $3,000",
      },
      {
        src: "/projects/kato/do-good.jpg",
        size: [1224, 720],
        dots: true,
        alt: "The red arches outside the Do Good Institute",
      },
    ],
  },
  {
    text: (
      <p>
        Several property managers are paying customers now, and we&apos;ve never paid for an ad.
      </p>
    ),
    photo: {
      src: "/projects/kato/interview.jpg",
      size: [1440, 1920],
      alt: "Adam being filmed at the Kato table",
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
    size: 0.94,
  },
  {
    text: (
      <p>
        I&apos;m <Out href="https://startupshell.org">Shell&apos;s</Out> Director of Partnerships. I
        work with the alumni, donors and sponsors who fund it.
      </p>
    ),
    photo: {
      src: "/projects/startup-shell/talk.jpg",
      size: [1920, 1440],
      alt: "A full room facing two speakers at Startup Shell",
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
const rocket = (slug: string) => <ProjectLink slug={slug}>{OPENS[slug]}</ProjectLink>;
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
        <ProjectLink slug="l1-rocket">fell from 2,000 feet</ProjectLink>.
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
      <>
        <p>This is what was left. A month later I&apos;d rebuilt it and flown it again.</p>
        <p>
          I&apos;m high-power certified now, and I lead that program for the Terrapin Rocket Team.
        </p>
      </>
    ),
    photo: {
      src: "/projects/l1-rocket/aftermath.jpg",
      size: [1024, 768],
      alt: "The broken rocket laid out in pieces on a table after the crash",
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
        There&apos;s not that much to it. A sensor in the lid looks for the ultraviolet and infrared
        light of a flame, and an Arduino sets off the buzzer.
      </p>
    ),
    view: [0.5, 0.6, 0],
    explode: [0.9, 3.4, 0.9],
    spot: ["SOLID", "Lens"],
  },
  {
    text: (
      <p>
        When I tested them side by side it was 83% faster, so I filed a patent. There&apos;s also
        the <ProjectLink slug="blazeblock">first one I made</ProjectLink>, and{" "}
        <ProjectLink slug="blazeblock-site">one for construction sites</ProjectLink>.
      </p>
    ),
    photo: {
      src: "/projects/blazeblock/on-the-windowsill.jpg",
      size: [768, 1024],
      alt: "BlazeBlock on a windowsill with its green light on",
    },
  },
];

const PUCK: Figure = [{ model: airbrake }];
const AIRBRAKE: Beat[] = [
  {
    text: (
      <p>
        One contest wanted <ProjectLink slug="tarc-2023">our rocket</ProjectLink> to stop at exactly
        850 feet. So I gave it brakes.
      </p>
    ),
    view: [0.55, 0.4, 0],
    frame: ["Upper Disk", "Lower Disk"],
    size: 0.86,
  },
  {
    text: (
      <p>
        If it&apos;s going to fly too high, these three flaps swing out into the wind and slow it
        down.
      </p>
    ),
    view: [0.75, 0.9, 0],
    frame: ["Upper Disk", "Lower Disk"],
    size: 0.86,
    spot: FLAPS,
    open: 1,
  },
  {
    text: (
      <p>
        It only needs one servo. That turns the little gear in the middle, and the gear turns all
        three.
      </p>
    ),
    view: [0.6, 0.6, 0],
    spot: ["Body1"],
    offsets: {
      "Upper Disk": [0, 34, 0],
      Body1: [0, 12, 0],
      "Lower Disk": [0, -16, 0],
      ...Object.fromEntries(SERVO.map((name) => [name, [0, 0, 0] satisfies Vec3])),
    },
    explode: [0.9, 0, 0.9],
  },
  {
    text: <p>I drew it on my laptop, on the train from Baltimore to New York.</p>,
    photo: {
      src: "/projects/abs/designing-on-the-train.jpg",
      size: [1024, 768],
      alt: "The airbrake's gears in CAD on a laptop in a dark train",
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
    photo: { src: "/projects/adam.jpg", size: [1145, 1374], alt: "Adam Pouliot" },
  },
];

/** The place someone was at, kept for when they reload or come back. */
const HERE = "here";
const arrive = (step: number, paper: string) => {
  delete document.documentElement.dataset.wait;
  try {
    sessionStorage.setItem(HERE, step ? paper : "");
  } catch {
    // Only means that the top of the page shows for a moment.
  }
};
const PAPERS = {
  kato: looks.kato.paper,
  "startup-shell": looks.shell.paper,
  rockets: looks.rockets.paper,
  blazeblock: looks.blazeblock.paper,
  airbrake: looks.airbrake.paper,
  contact: looks.plain.paper,
};
/** What is under a walkthrough, by the walkthrough's address. */
const UNDER = Object.fromEntries(
  Object.keys(projects).map((slug) => [
    addressOf(slug).to.replace("$slug", slug),
    looks[sheetOf(slug)].paper,
  ]),
);
/** Runs before anything is painted. The page arrives as its top, which is wrong for someone
    on their way to a place further down: they get the paper of that place to begin with.
    And it says how many panes are open, which only the browser knows. */
const WAIT = `try{
  var d=document.documentElement;
  var type=(performance.getEntriesByType("navigation")[0]||{}).type;
  var paper=${JSON.stringify(UNDER)}[location.pathname]||
    ${JSON.stringify(PAPERS)}[location.hash.slice(1)]||
    (type!=="navigate"&&sessionStorage.getItem("${HERE}"));
  if(paper){
    d.dataset.wait="";d.style.background=paper;
    setTimeout(function(){delete d.dataset.wait},8000)
  }
  var panes=(history.state||{}).panes;
  if(panes)d.style.setProperty("--landed",panes.length);
}catch(e){}`;

export function Home({ covered }: { covered: boolean }) {
  const navigate = useNavigate();
  const { opening } = usePanes();
  const latest = useRef(opening);
  useEffect(() => {
    latest.current = opening;
  }, [opening]);
  const open = useCallback(({ slug }: Pick) => void navigate(latest.current(slug)), [navigate]);

  const sheets = useMemo<SheetProps[]>(() => {
    return [
      { id: "top", look: looks.plain, word: "Adam Pouliot", beats: HELLO },
      { id: "kato", look: looks.kato, word: "Kato", beats: KATO, figure: TOWN },
      {
        id: "startup-shell",
        look: looks.shell,
        word: "Startup Shell",
        beats: SHELL,
        mark: {
          src: "/projects/startup-shell/mark.png",
          alt: "Startup Shell",
          href: "https://startupshell.org",
          size: [544, 258],
        },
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
        nameOf: ({ name }) => BLAZEBLOCK_PARTS[name],
        opens: [blazeblock, blazeblockSite],
      },
      {
        id: "airbrake",
        look: looks.airbrake,
        word: "Airbrake",
        beats: AIRBRAKE,
        figure: PUCK,
        nameOf: ({ name }) => AIRBRAKE_PARTS[name],
        opens: [tarc2023],
      },
      { id: "contact", look: looks.plain, word: "Say hello", beats: BYE },
    ];
  }, [open]);

  // A link to a place on the page goes there at once, before anything is drawn.
  useEffect(() => {
    if (window.location.hash)
      document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
  }, []);

  return (
    <main inert={covered} className="home">
      <script dangerouslySetInnerHTML={{ __html: WAIT }} />
      <Sheets sheets={sheets} covered={covered} onArrive={arrive} />
    </main>
  );
}
