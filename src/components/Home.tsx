import {
  createContext,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useNavigate } from "@tanstack/react-router";
import { ContactForm } from "@/components/ContactForm";
import { DrawingBoundary } from "@/components/DrawingBoundary";
import { Stage, useBeats, useCovered, type Beat } from "@/components/Stage";
import type { Labels } from "@/components/model/Drawing";
import { ProjectLink } from "@/components/model/ProjectLink";
import { objects, stops, type StopId } from "@/projects/drawing";

const Drawing = lazy(() => import("@/components/model/Drawing"));

/** Whether the home page is still there under a walkthrough. */
export const HomeBelow = createContext(false);

function Out({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="go">
      {children}
    </a>
  );
}

/** A beat, and where the drawing is during it (or behind it, if it is a photo). */
type HomeBeat = Beat & { stop: StopId };

const BEATS: HomeBeat[] = [
  {
    id: "top",
    stop: "top",
    word: "Adam Pouliot",
    text: (
      <p>
        I&apos;m co-founder and CEO of Kato, which helps Maryland students find apartments. I also
        build rockets.
      </p>
    ),
    photo: {
      src: "/projects/spaceport.jpg",
      alt: "The launch field at Spaceport America under a low sun",
    },
  },
  {
    id: "kato",
    stop: "kato",
    word: "Kato",
    text: (
      <p>
        Finding an apartment in College Park was miserable, so I built{" "}
        <Out href="https://katohousing.org">Kato</Out>. The green buildings are on it.
      </p>
    ),
  },
  {
    stop: "kato",
    word: "Kato",
    text: (
      <p>
        Nearly 15,000 people have used it, and several property managers pay for it. It&apos;s been
        in{" "}
        <Out href="https://today.umd.edu/finding-an-off-campus-apartment-can-be-stressful-a-student-created-platform-aims-to-change-that">
          Maryland Today
        </Out>{" "}
        and <Out href="https://youtu.be/8rZsTD7p6P0?si=MZjiwlSzEfN6Ljhe&t=854">on TV</Out>.
      </p>
    ),
    photo: {
      src: "/projects/kato/interview.jpg",
      alt: "Adam being filmed at the Kato table",
      position: "50% 42%",
    },
  },
  {
    id: "startup-shell",
    stop: "startup-shell",
    word: "Startup Shell",
    text: (
      <p>
        Maryland&apos;s student startup incubator began in a storage closet. Now it&apos;s the green
        end of this building.
      </p>
    ),
    // Long enough to scroll all the way around the building.
    length: 1.6,
  },
  {
    stop: "startup-shell",
    word: "Startup Shell",
    text: (
      <p>
        I&apos;m Director of Partnerships at <Out href="https://startupshell.org">the Shell</Out>. I
        look after the people who fund it.
      </p>
    ),
    photo: {
      src: "/projects/startup-shell/talk.jpg",
      alt: "A full room facing two speakers at Startup Shell",
      position: "50% 60%",
    },
  },
  {
    id: "rockets",
    stop: "rockets",
    word: "Rockets",
    text: (
      <p>
        I design and build these from scratch. The green one{" "}
        <ProjectLink slug="l1-rocket" className="go">
          fell 2,000 feet
        </ProjectLink>
        .
      </p>
    ),
  },
  {
    stop: "rockets",
    word: "Rockets",
    text: <p>I rebuilt it and flew it again a month later.</p>,
    photo: {
      src: "/projects/l1-rocket/aftermath.jpg",
      alt: "The broken rocket laid out in pieces on a table after the crash",
    },
  },
  {
    id: "blazeblock",
    stop: "blazeblock",
    word: "BlazeBlock",
    text: (
      <p>
        A fire detector that looks for the flame instead of waiting for smoke.{" "}
        <ProjectLink slug="blazeblock-v2" className="go">
          Take it apart
        </ProjectLink>
        .
      </p>
    ),
  },
  {
    stop: "blazeblock",
    word: "BlazeBlock",
    text: <p>83% faster in side-by-side tests. I built it in high school and filed a patent.</p>,
    photo: {
      src: "/projects/blazeblock/on-the-windowsill.jpg",
      alt: "The BlazeBlock prototype on a windowsill with its green light on",
      position: "50% 58%",
    },
  },
  {
    id: "airbrake",
    stop: "airbrake",
    word: "Airbrake",
    text: (
      <p>
        Inside one of those rockets, three flaps swing out mid-flight so it stops at the right
        height.{" "}
        <ProjectLink slug="abs" className="go">
          Take it apart
        </ProjectLink>
        .
      </p>
    ),
  },
  {
    stop: "airbrake",
    word: "Airbrake",
    text: <p>Designed on the train to New York.</p>,
    photo: {
      src: "/projects/abs/designing-on-the-train.jpg",
      alt: "The airbrake's gears in CAD on a laptop in a dark train",
    },
  },
  {
    id: "contact",
    stop: "airbrake",
    word: "Say hello",
    text: (
      <>
        <p>
          I&apos;m a senior at Maryland and all in on Kato. I&apos;m on{" "}
          <Out href="https://linkedin.com/in/-adam-pouliot/">LinkedIn</Out>,{" "}
          <Out href="https://www.instagram.com/adam_pouliot/">Instagram</Out>,{" "}
          <Out href="https://x.com/adam_pouliot_">Twitter</Out> and{" "}
          <Out href="https://github.com/adampouliot">GitHub</Out>.
        </p>
        <div className="pointer-events-auto mt-3">
          <ContactForm />
        </div>
      </>
    ),
    photo: { src: "/projects/adam.jpg", alt: "Adam Pouliot", className: "portrait" },
  },
];

const stopIndex = (id: StopId) => stops.findIndex((s) => s.id === id);

export function Home({ covered }: { covered: boolean }) {
  const navigate = useNavigate();
  const state = useBeats();
  const { beat, progress } = state;
  const labels = useRef<Labels>({});
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
    // Have the walkthrough ready before someone opens one.
    const timer = setTimeout(() => void import("@/components/model/ExhibitScene"), 3000);
    return () => clearTimeout(timer);
  }, []);

  // Behind the first photo the drawing keeps running, so it is warm when that lifts.
  const hidden = useCovered(covered || (beat > 0 && !!BEATS[beat].photo));

  const open = useCallback(
    (slug: string) =>
      slug === "l2-rocket"
        ? navigate({ to: "/rocket", resetScroll: false, viewTransition: true })
        : navigate({
            to: "/projects/$slug",
            params: { slug },
            resetScroll: false,
            viewTransition: true,
          }),
    [navigate],
  );

  const places = BEATS.filter((b) => b.id);
  const here = BEATS[beat].word;

  return (
    <div inert={covered} className="text-foreground antialiased">
      <header className="pointer-events-none fixed inset-x-0 top-0 z-30">
        <nav
          aria-label="Places on this page"
          className="flex justify-between px-5 py-5 text-sm font-medium sm:px-8"
        >
          {places.map((p, i) => (
            <a
              key={p.id}
              href={`#${p.id}`}
              aria-current={p.word === here || undefined}
              className={`pointer-events-auto transition-opacity hover:opacity-100 ${
                i === 0
                  ? "mr-auto aria-[current]:pointer-events-none aria-[current]:opacity-0"
                  : "ml-5 opacity-60 aria-[current]:opacity-100"
              } ${i > 0 && i < places.length - 1 ? "hidden md:block" : ""}`}
            >
              {p.id === "contact" ? "Contact" : p.word}
            </a>
          ))}
        </nav>
      </header>

      <main>
        <Stage
          beats={BEATS}
          state={state}
          drawing={
            mounted && (
              <DrawingBoundary>
                <Suspense fallback={null}>
                  <Drawing
                    goal={stopIndex(BEATS[beat].stop)}
                    progress={progress}
                    asleep={hidden}
                    labels={labels}
                    onOpen={open}
                  />
                </Suspense>
                {objects.map(
                  (o) =>
                    o.label && (
                      <ProjectLink
                        key={o.slug}
                        slug={o.slug}
                        ref={(el) => {
                          labels.current[o.slug] = el;
                        }}
                        className="part-name invisible absolute left-0 top-0"
                      >
                        {o.label.text}
                      </ProjectLink>
                    ),
                )}
              </DrawingBoundary>
            )
          }
        />
      </main>
    </div>
  );
}
