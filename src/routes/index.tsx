import {
  Component,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ContactForm } from "@/components/ContactForm";
import type { Hud } from "@/components/model/Drawing";
import { objects, stops, type StopId } from "@/projects/drawing";
import headshot from "@/assets/images/adam-pouliot-headshot-small.jpg";
import katoShowcase from "@/assets/images/kato-showcase-interview.jpeg";
import shellTalk from "@/assets/images/startup-shell-talk.jpeg";
import blazeblockWindow from "@/assets/images/blazeblock-prototype-window.jpg";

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

const MENU: Record<StopId, string> = {
  top: "Adam Pouliot",
  kato: "Kato",
  "startup-shell": "Startup Shell",
  rockets: "Rockets",
  blazeblock: "BlazeBlock",
  airbrake: "Airbrake",
  contact: "Contact",
};

const link =
  "underline decoration-foreground/30 underline-offset-4 transition-colors hover:decoration-foreground";

function Out({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className={link}>
      {children}
    </a>
  );
}

/** Opens a project's 3D walkthrough. */
function Walk({ slug, children }: { slug: string; children: ReactNode }) {
  return slug === "l2-rocket" ? (
    <Link to="/rocket" className={link}>
      {children}
    </Link>
  ) : (
    <Link to="/projects/$slug" params={{ slug }} className={link}>
      {children}
    </Link>
  );
}

const Title = ({ children }: { children: ReactNode }) => (
  <h2 className="font-display text-4xl tracking-[-0.02em] sm:text-5xl">{children}</h2>
);
const Text = ({ children }: { children: ReactNode }) => (
  <p className="mt-4 text-base leading-relaxed text-foreground/85 sm:text-[17px]">{children}</p>
);
const Links = ({ children }: { children: ReactNode }) => (
  <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm">{children}</div>
);
const Photo = ({ src, alt, position }: { src: string; alt: string; position?: string }) => (
  <img
    src={src}
    alt={alt}
    loading="lazy"
    style={{ objectPosition: position }}
    className="mt-6 hidden aspect-[3/2] w-60 rounded-sm object-cover lg:block"
  />
);

const TEXT: Record<StopId, ReactNode> = {
  top: (
    <>
      <h1 className="font-display text-5xl tracking-[-0.03em] sm:text-7xl">Adam Pouliot</h1>
      <p className="mt-5 font-display text-xl leading-snug sm:text-2xl">
        I&apos;m co-founder and CEO of Kato, which helps Maryland students find apartments. I also
        build rockets.
      </p>
      <p className="mt-5 text-sm text-muted-foreground">
        It&apos;s all in this drawing, to scale. Scroll to zoom in.
      </p>
    </>
  ),
  kato: (
    <>
      <Title>Kato</Title>
      <Text>
        Finding an apartment in College Park was miserable, so I interviewed students in dining
        halls, built a first version, and kept rebuilding it. Nearly 15,000 people have used it with
        no paid marketing, and several property managers now pay for it.
      </Text>
      <Text>The green buildings are the ones on Kato.</Text>
      <Links>
        <Out href="https://katohousing.org">katohousing.org</Out>
        <Walk slug="college-park">Explore the map</Walk>
        <Out href="https://today.umd.edu/finding-an-off-campus-apartment-can-be-stressful-a-student-created-platform-aims-to-change-that">
          Maryland Today
        </Out>
        <Out href="https://youtu.be/8rZsTD7p6P0?si=MZjiwlSzEfN6Ljhe&t=854">TV interview</Out>
      </Links>
      <Photo src={katoShowcase} alt="Adam being filmed at the Kato booth" position="50% 25%" />
    </>
  ),
  "startup-shell": (
    <>
      <Title>Startup Shell</Title>
      <Text>
        UMD&apos;s student-run startup incubator works out of the green end of this building.
        I&apos;m Director of Partnerships, so I look after the alumni, donors and sponsors behind
        it.
      </Text>
      <Links>
        <Out href="https://startupshell.org">startupshell.org</Out>
        <Walk slug="idea-factory">Walk around the building</Walk>
        <Out href="https://youtu.be/YDeUeej19Xc?si=RgFYVf_oh4aBbjVN">Fundraising video</Out>
      </Links>
      <Photo src={shellTalk} alt="A full room at a talk hosted by Startup Shell" />
    </>
  ),
  rockets: (
    <>
      <Title>Rockets</Title>
      <Text>
        The green one fell 2,000 feet on its first certification flight. I rebuilt it and flew it
        again a month later. Now I run the certification program for the Terrapin Rocket Team.
      </Text>
      <Links>
        <Walk slug="l1-rocket">The crash and the rebuild</Walk>
        <Out href="https://www.youtube.com/watch?v=N5hfFdTtJA4">Flight video</Out>
      </Links>
      <Photo
        src="/projects/l1-rocket/aftermath.jpg"
        alt="The broken rocket laid out in pieces on a table after the crash"
      />
    </>
  ),
  blazeblock: (
    <>
      <Title>BlazeBlock</Title>
      <Text>
        A fire detector that looks for the flame instead of waiting for smoke. In side-by-side tests
        it was 83% faster on average. I built it in high school and filed a patent.
      </Text>
      <Text>The little turbofan beside it took one Friday night and an old RC car motor.</Text>
      <Links>
        <Walk slug="blazeblock-v2">Take it apart</Walk>
        <Out href="https://www.youtube.com/watch?v=TjzG0CATU7E">Demo video</Out>
      </Links>
      <Photo
        src={blazeblockWindow}
        alt="The BlazeBlock prototype on a windowsill with its green light on"
        position="50% 70%"
      />
    </>
  ),
  airbrake: (
    <>
      <Title>Airbrake</Title>
      <Text>
        This is inside one of those rockets. Three flaps swing out mid-flight to slow it down, so it
        coasts to the target height instead of past it. I designed it on the train to New York.
      </Text>
      <Links>
        <Walk slug="abs">Take it apart</Walk>
        <Walk slug="tarc-2023">See the whole rocket</Walk>
      </Links>
      <Photo
        src="/projects/abs/designing-on-the-train.jpg"
        alt="The airbrake's gears in CAD on a laptop on a train"
      />
    </>
  ),
  contact: (
    <>
      <div className="flex items-center gap-5">
        <img
          src={headshot}
          alt="Adam Pouliot"
          className="h-20 w-20 rounded-sm object-cover object-top"
        />
        <Title>Say hello</Title>
      </div>
      <Text>
        I&apos;m a senior at Maryland studying quantitative economics. I started out in mechanical
        engineering, and went all in on Kato in summer 2026.
      </Text>
      <div className="mt-6">
        <ContactForm />
      </div>
      <Links>
        <Out href="https://linkedin.com/in/-adam-pouliot/">LinkedIn</Out>
        <Out href="https://github.com/adampouliot">GitHub</Out>
        <Out href="https://www.instagram.com/adam_pouliot/">Instagram</Out>
        <Out href="https://x.com/adam_pouliot_">Twitter</Out>
      </Links>
    </>
  ),
};

/** Without WebGL the page is still all there, only without its drawing. */
class DrawingBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function Index() {
  const navigate = useNavigate();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const hud = useRef<Hud>({
    sections: [],
    texts: [],
    links: [],
    labels: {},
    bar: null,
    barText: null,
  });

  const open = useCallback(
    (slug: string) =>
      slug === "l2-rocket"
        ? navigate({ to: "/rocket" })
        : navigate({ to: "/projects/$slug", params: { slug } }),
    [navigate],
  );

  return (
    <div className="bg-background text-foreground antialiased">
      <header className="pointer-events-none fixed inset-x-0 top-0 z-30">
        <nav
          aria-label="Places in the drawing"
          className="mx-auto flex max-w-7xl justify-between px-6 py-5 text-sm sm:px-10"
        >
          {stops.map((s, i) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              ref={(el) => {
                hud.current.links[i] = el;
              }}
              className={`pointer-events-auto text-muted-foreground transition-colors hover:text-foreground aria-[current]:text-foreground ${
                i === 0 ? "mr-auto" : "ml-6"
              } ${i > 0 && i < stops.length - 1 ? "hidden md:block" : ""}`}
            >
              {MENU[s.id]}
            </a>
          ))}
        </nav>
      </header>

      <main className="relative">
        <div className="sticky top-0 h-[100dvh] overflow-hidden">
          {mounted && (
            <DrawingBoundary>
              <Suspense fallback={null}>
                <div className="drawing-fade absolute inset-0">
                  <Drawing hud={hud} onOpen={open} />
                </div>
              </Suspense>
              {objects.map(
                (o) =>
                  o.label && (
                    <Link
                      key={o.slug}
                      {...(o.slug === "l2-rocket"
                        ? { to: "/rocket" as const }
                        : { to: "/projects/$slug" as const, params: { slug: o.slug } })}
                      ref={(el: HTMLAnchorElement | null) => {
                        hud.current.labels[o.slug] = el;
                      }}
                      className={`invisible absolute left-0 top-0 whitespace-nowrap bg-background/80 px-1.5 py-0.5 text-xs sm:text-sm ${link}`}
                    >
                      {o.label.text}
                    </Link>
                  ),
              )}
              <div
                aria-hidden
                className="pointer-events-none absolute right-6 top-14 flex flex-col items-end gap-1 text-xs text-muted-foreground sm:right-10 lg:bottom-8 lg:top-auto"
              >
                <span
                  ref={(el) => {
                    hud.current.barText = el;
                  }}
                />
                <span
                  ref={(el) => {
                    hud.current.bar = el;
                  }}
                  className="h-1.5 border-x border-b border-muted-foreground"
                />
              </div>
            </DrawingBoundary>
          )}
        </div>

        <div className="pointer-events-none relative z-10 -mt-[100dvh]">
          {stops.map((s, i) => {
            const last = i === stops.length - 1;
            return (
              <section
                key={s.id}
                id={s.id}
                ref={(el) => {
                  hud.current.sections[i] = el;
                }}
                className={last ? "min-h-[100dvh]" : "h-[150dvh]"}
              >
                <div
                  className={`mx-auto flex max-w-7xl items-end lg:items-center ${
                    last ? "min-h-[100dvh] pt-[45dvh] lg:pt-24" : "sticky top-0 h-[100dvh]"
                  }`}
                >
                  <div
                    ref={(el) => {
                      hud.current.texts[i] = el;
                    }}
                    className="pointer-events-auto w-full bg-linear-to-b from-transparent to-background to-[4rem] px-6 pb-8 pt-16 sm:px-10 lg:w-[30rem] lg:bg-none lg:py-10"
                  >
                    {TEXT[s.id]}
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      </main>
    </div>
  );
}
