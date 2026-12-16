import { lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ContactForm } from "@/components/ContactForm";
import { DrawingBoundary } from "@/components/DrawingBoundary";
import { Scene, useStory, Word, type ScenePhoto } from "@/components/Story";
import type { Labels } from "@/components/model/Drawing";
import { ProjectLink } from "@/components/model/ProjectLink";
import { objects, stops, type StopId } from "@/projects/drawing";
import headshot from "@/assets/images/adam-pouliot-headshot-small.jpg";

const Drawing = lazy(() => import("@/components/model/Drawing"));

const TITLE = "Adam Pouliot";
const DESCRIPTION =
  "Co-founder and CEO of Kato, which helps University of Maryland students find apartments. Also builds rockets.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { name: "theme-color", content: "#0c110f" },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { name: "twitter:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

function Out({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="go">
      {children}
    </a>
  );
}
const Links = ({ children }: { children: ReactNode }) => (
  <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5">{children}</div>
);

type Place = {
  id: Exclude<StopId, "top" | "contact">;
  word: string;
  /** Beside the drawing. */
  text: ReactNode;
  photo: ScenePhoto;
  /** Over the photo. */
  caption: ReactNode;
};

const PLACES: Place[] = [
  {
    id: "kato",
    word: "Kato",
    text: (
      <>
        <p>
          Finding an apartment in College Park was miserable, so I built Kato. The green buildings
          are on it.
        </p>
        <Links>
          <Out href="https://katohousing.org">katohousing.org</Out>
          <ProjectLink slug="college-park" className="go">
            Open the map
          </ProjectLink>
        </Links>
      </>
    ),
    photo: {
      src: "/projects/kato/interview.jpg",
      alt: "Adam being filmed at the Kato table",
      position: "50% 44%",
    },
    caption: (
      <>
        <p>Nearly 15,000 people have used it, with no paid marketing.</p>
        <Links>
          <Out href="https://today.umd.edu/finding-an-off-campus-apartment-can-be-stressful-a-student-created-platform-aims-to-change-that">
            Maryland Today
          </Out>
          <Out href="https://youtu.be/8rZsTD7p6P0?si=MZjiwlSzEfN6Ljhe&t=854">TV interview</Out>
        </Links>
      </>
    ),
  },
  {
    id: "startup-shell",
    word: "Startup Shell",
    text: (
      <>
        <p>Maryland&apos;s student startup incubator has the green end of this building.</p>
        <Links>
          <ProjectLink slug="idea-factory" className="go">
            Walk around it
          </ProjectLink>
        </Links>
      </>
    ),
    photo: {
      src: "/projects/startup-shell/talk.jpg",
      alt: "A full room facing two speakers at Startup Shell",
      position: "50% 60%",
    },
    caption: (
      <>
        <p>I&apos;m Director of Partnerships. I look after the people who fund it.</p>
        <Links>
          <Out href="https://startupshell.org">startupshell.org</Out>
        </Links>
      </>
    ),
  },
  {
    id: "rockets",
    word: "Rockets",
    text: (
      <>
        <p>I design and build these from scratch. The green one fell 2,000 feet.</p>
        <Links>
          <ProjectLink slug="l1-rocket" className="go">
            See what happened
          </ProjectLink>
        </Links>
      </>
    ),
    photo: {
      src: "/projects/l1-rocket/aftermath.jpg",
      alt: "The broken rocket laid out in pieces on a table after the crash",
    },
    caption: <p>I rebuilt it and flew it again a month later.</p>,
  },
  {
    id: "blazeblock",
    word: "BlazeBlock",
    text: (
      <>
        <p>A fire detector that looks for the flame instead of waiting for smoke.</p>
        <Links>
          <ProjectLink slug="blazeblock-v2" className="go">
            Take it apart
          </ProjectLink>
        </Links>
      </>
    ),
    photo: {
      src: "/projects/blazeblock/on-the-windowsill.jpg",
      alt: "The BlazeBlock prototype on a windowsill with its green light on",
      position: "50% 66%",
    },
    caption: <p>83% faster in side-by-side tests. I built it in high school and filed a patent.</p>,
  },
  {
    id: "airbrake",
    word: "Airbrake",
    text: (
      <>
        <p>
          Inside one of those rockets, three flaps swing out mid-flight so it stops at the right
          height.
        </p>
        <Links>
          <ProjectLink slug="abs" className="go">
            Take it apart
          </ProjectLink>
        </Links>
      </>
    ),
    photo: {
      src: "/projects/abs/designing-on-the-train.jpg",
      alt: "The airbrake's gears in CAD on a laptop in a dark train",
    },
    caption: <p>Designed on the train to New York.</p>,
  },
];
const LAST = stops.length - 1;

function Index() {
  const navigate = useNavigate();
  const story = useStory();
  const labels = useRef<Labels>({});
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const open = useCallback(
    (slug: string) =>
      slug === "l2-rocket"
        ? navigate({ to: "/rocket", viewTransition: true })
        : navigate({ to: "/projects/$slug", params: { slug }, viewTransition: true }),
    [navigate],
  );

  const menu = [
    { id: "top", name: "Adam Pouliot" },
    ...PLACES.map((p) => ({ id: p.id, name: p.word })),
    { id: "contact", name: "Contact" },
  ];

  return (
    <div className="bg-background text-foreground antialiased">
      <header className="pointer-events-none fixed inset-x-0 top-0 z-30">
        <nav
          aria-label="Places on this page"
          className="flex justify-between px-5 py-5 text-sm font-medium sm:px-8"
        >
          {menu.map((m, i) => (
            <a
              key={m.id}
              href={`#${m.id}`}
              ref={(el) => {
                story.current.links[i] = el;
              }}
              className={`pointer-events-auto transition-opacity hover:opacity-100 ${
                i === 0
                  ? "mr-auto aria-[current]:opacity-0"
                  : "ml-5 opacity-55 aria-[current]:opacity-100"
              } ${i > 0 && i < LAST ? "hidden md:block" : ""}`}
            >
              {m.name}
            </a>
          ))}
        </nav>
      </header>

      <main className="relative">
        <div className="sticky top-0 h-[100dvh] overflow-hidden">
          {/* the words, behind the drawing */}
          {PLACES.map((p, i) => (
            <div
              key={p.id}
              aria-hidden
              className="absolute inset-x-5 bottom-0 overflow-hidden pb-8 pt-[10vh] sm:inset-x-8"
            >
              <div
                ref={(el) => {
                  story.current.words[i + 1] = el;
                }}
                style={{ transform: "translateY(calc(100% + 4rem))" }}
              >
                <Word>{p.word}</Word>
              </div>
            </div>
          ))}
          {mounted && (
            <DrawingBoundary>
              <div className="drawing-fade absolute inset-0">
                <Suspense fallback={null}>
                  <Drawing story={story} labels={labels} onOpen={open} />
                </Suspense>
              </div>
              {objects.map(
                (o) =>
                  o.label && (
                    <ProjectLink
                      key={o.slug}
                      slug={o.slug}
                      ref={(el) => {
                        labels.current[o.slug] = el;
                      }}
                      className="invisible absolute left-0 top-0 whitespace-nowrap bg-background px-1.5 py-0.5 text-xs font-medium hover:text-primary sm:text-sm"
                    >
                      {o.label.text}
                    </ProjectLink>
                  ),
              )}
            </DrawingBoundary>
          )}
        </div>

        <div className="pointer-events-none relative z-10 -mt-[100dvh]">
          <section
            id="top"
            ref={(el) => {
              story.current.sections[0] = el;
            }}
            className="mb-[70dvh] h-[100dvh]"
          >
            <div
              ref={(el) => {
                story.current.photos[0] = el;
              }}
              className="photo pointer-events-auto relative h-full overflow-hidden [--open:1]"
            >
              <img
                src="/projects/spaceport.jpg"
                alt="The launch field at Spaceport America under a low sun"
                className="h-full w-full object-cover"
              />
              <div className="photo-shade absolute inset-0" />
              <div className="photo-grain absolute inset-0" />
              <p className="say absolute left-5 top-20 sm:left-8 lg:top-[13dvh]">
                I&apos;m co-founder and CEO of Kato, which helps Maryland students find apartments.
                I also build rockets.
              </p>
              <h1 className="absolute inset-x-5 bottom-8 sm:inset-x-8">
                <Word>Adam Pouliot</Word>
              </h1>
            </div>
          </section>

          {PLACES.map((p, i) => (
            <Scene
              key={p.id}
              story={story}
              index={i + 1}
              id={p.id}
              text={p.text}
              photo={p.photo}
              caption={p.caption}
              word={p.word}
            />
          ))}

          <section
            id="contact"
            ref={(el) => {
              story.current.sections[LAST] = el;
            }}
            className="min-h-[100dvh] pt-[45dvh] lg:pt-0"
          >
            <div className="flex min-h-[100dvh] flex-col justify-between gap-16 bg-background px-5 pb-8 pt-8 sm:px-8 lg:bg-transparent lg:pt-[13dvh]">
              <div className="pointer-events-auto w-full max-w-md lg:max-w-sm">
                <div className="flex items-start gap-5">
                  <img
                    src={headshot}
                    alt="Adam Pouliot"
                    className="h-24 w-20 object-cover object-top"
                  />
                  <p className="text-base font-medium leading-snug tracking-[-0.015em]">
                    I&apos;m a senior at Maryland studying quantitative economics. I went all in on
                    Kato in summer 2026.
                  </p>
                </div>
                <div className="mt-8">
                  <ContactForm />
                </div>
                <Links>
                  <Out href="https://linkedin.com/in/-adam-pouliot/">LinkedIn</Out>
                  <Out href="https://github.com/adampouliot">GitHub</Out>
                  <Out href="https://www.instagram.com/adam_pouliot/">Instagram</Out>
                  <Out href="https://x.com/adam_pouliot_">Twitter</Out>
                </Links>
              </div>
              <h2>
                <Word>Say hello</Word>
              </h2>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
