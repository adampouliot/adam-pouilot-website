import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { sendContactMessage } from "@/lib/contact.functions";
import headshot from "@/assets/adam-pouliot-headshot.png.asset.json";
import headshotFramed from "@/assets/adam-pouliot-headshot-framed.png";
import katoDoGood from "@/assets/kato-do-good-accelerator.png.asset.json";
import spaceportCup from "@/assets/spaceport-america-cup.jpg.asset.json";
import l1Rocket from "@/assets/l1-certification-rocket.jpg.asset.json";
import g10FinLayup from "@/assets/g10-fin-layup.jpg.asset.json";
import katoPitchDingman from "@/assets/kato-pitch-dingman.jpg.asset.json";
import collegeParkUmd from "@/assets/college-park-umd.webp.asset.json";
import katoCtvNews from "@/assets/kato-ctv-news.png.asset.json";
import collegeParkCityHall from "@/assets/college-park-city-hall.jpeg.asset.json";
import umdGrant from "@/assets/umd-grant.jpeg.asset.json";
import katoIdeaFactory from "@/assets/kato-idea-factory.jpeg.asset.json";
import katoBoothDisplay from "@/assets/kato-booth-display.jpeg.asset.json";
import katoShowcaseConversation from "@/assets/kato-showcase-conversation.jpeg.asset.json";
import katoShowcaseTeam from "@/assets/kato-showcase-team.jpeg.asset.json";
import katoShowcaseInterview from "@/assets/kato-showcase-interview.jpeg.asset.json";
import katoLogo from "@/assets/kato-logo-white.png.asset.json";
import startupShellLogo from "@/assets/startup-shell-logo-white.png.asset.json";
import startupShellTalk from "@/assets/startup-shell-talk.jpeg.asset.json";
import startupShellSponsors from "@/assets/startup-shell-sponsors.jpeg.asset.json";
import featuredLogo from "@/assets/featured-logo.svg.asset.json";
import marylandTodayLogo from "@/assets/maryland-today-featured.png.asset.json";
import pitchDingmanLogo from "@/assets/pitch-dingman-logo.png.asset.json";
import umdLogo from "@/assets/umd-logo.png.asset.json";
import ctvNewsLogo from "@/assets/ctv-news.png.asset.json";
import startupShellWhite from "@/assets/startup-shell-white.png.asset.json";
import cityOfCollegeParkLogo from "@/assets/city-of-college-park.png.asset.json";
import doGoodLogo from "@/assets/DoGoodWhite.png.asset.json";
import blazeblockWindow from "@/assets/blazeblock-prototype-window.jpg.asset.json";
import blazeblockDesk from "@/assets/blazeblock-prototype-desk.jpg.asset.json";
import blazeblockWorkbench from "@/assets/blazeblock-workbench.jpeg.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Adam Pouliot – Co-Founder & CEO of Kato Housing. Senior at the University of Maryland studying Quantitative Economics. GTM, B2B sales, and full-stack." },
      { name: "description", content: "Adam Pouliot – Co-Founder & CEO of Kato Housing. Senior at the University of Maryland studying Quantitative Economics. GTM, B2B sales, and full-stack." },
      { property: "og:title", content: "Adam Pouliot" },
      { property: "og:description", content: "Adam Pouliot – Co-Founder & CEO of Kato Housing. Senior at the University of Maryland studying Quantitative Economics. GTM, B2B sales, and full-stack." },
      { name: "twitter:description", content: "Adam Pouliot – Co-Founder & CEO of Kato Housing. Senior at the University of Maryland studying Quantitative Economics. GTM, B2B sales, and full-stack." },
       { property: "og:type", content: "website" },
       { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

function Index() {
  const [contactOpen, setContactOpen] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState(false);


  const pressLogos: { src: string; alt: string; href?: string; big?: boolean; tall?: boolean }[] = [
    { src: featuredLogo.url, alt: "Robert H. Smith School of Business" },
    { src: marylandTodayLogo.url, alt: "Maryland Today" },
    { src: ctvNewsLogo.url, alt: "CTV News" },
    { src: pitchDingmanLogo.url, alt: "Pitch Dingman Competition", tall: true },
    { src: umdLogo.url, alt: "University of Maryland" },
    { src: doGoodLogo.url, alt: "Do Good", big: true },
    { src: cityOfCollegeParkLogo.url, alt: "City of College Park" },
    { src: startupShellWhite.url, alt: "Startup Shell" },
  ];

  const milestones = [
    { label: "Press", title: "Featured on Maryland Today", href: "https://today.umd.edu/finding-an-off-campus-apartment-can-be-stressful-a-student-created-platform-aims-to-change-that", image: collegeParkUmd.url, imageAlt: "University of Maryland campus gate in College Park", imageLabel: "College Park, MD" },
    { label: "Press", title: "Featured on Prince George's Community Television", href: "https://youtu.be/8rZsTD7p6P0?si=MZjiwlSzEfN6Ljhe&t=854", image: katoCtvNews.url, imageAlt: "Adam Pouliot being interviewed on CTV News about Kato", imageLabel: "CTV News — PGCTV" },
    { label: "Award", title: "Won Best in Customer Discovery — Pitch Dingman ($3K)", image: katoPitchDingman.url, imageAlt: "Kato team accepting Best in Customer Discovery at Pitch Dingman", imageLabel: "Best in Customer Discovery — Pitch Dingman, Nov 2025" },
    { label: "Grant", title: "UMD Entrepreneurship Fund Grant ($1K)", image: umdGrant.url, imageAlt: "Kato team accepting UMD Entrepreneurship Fund Grant", imageLabel: "UMD Entrepreneurship Fund Grant" },
    { label: "Community", title: "City of College Park recognition", image: collegeParkCityHall.url, imageAlt: "City of College Park city hall building", imageLabel: "City of College Park" },
    { label: "Accelerator", title: "UMD Do Good Accelerator ($2K)", image: katoDoGood.url, imageAlt: "The red Do Good arches outside the Thurgood Marshall School of Public Policy building", imageLabel: "UMD Do Good Institute, School of Public Policy" },
    { label: "Milestone", title: "Nearly 15,000 students explored Kato" },
  ];

  const rocketPhotos = [
    { src: "https://img.youtube.com/vi/N5hfFdTtJA4/hqdefault.jpg", href: "https://www.youtube.com/watch?v=N5hfFdTtJA4", alt: "Rocketry video 1" },
    { src: "https://img.youtube.com/vi/l4UvRMBBmLQ/hqdefault.jpg", href: "https://www.youtube.com/watch?v=l4UvRMBBmLQ", alt: "Rocketry video 2" },
    { src: spaceportCup.url, alt: "The launch field at Spaceport America Cup with a red rocket on the ground", caption: "Spaceport America Cup, 2024" },
    { src: l1Rocket.url, alt: "Adam Pouliot standing beside his Level 1 certification rocket on the launch pad", caption: "Level-1 Certification Rocket" },
    { src: g10FinLayup.url, alt: "A rocket airframe with tip-to-tip fiberglass layup and custom surface mounted G10 fiberglass fins on a workbench", caption: "Tip-to-Tip Fiberglass Layup, custom surface mounted G10 Fiberglass Fins" },
  ];

  const katoPhotos = [
    { src: katoIdeaFactory.url, alt: "Adam Pouliot outside the University of Maryland IDEA Factory" },
    { src: katoShowcaseConversation.url, alt: "Adam Pouliot speaking with students at the Kato showcase" },
    { src: katoShowcaseTeam.url, alt: "The Kato team beside their showcase display" },
    { src: katoShowcaseInterview.url, alt: "Adam Pouliot being interviewed at the Kato showcase" },
    { src: katoBoothDisplay.url, alt: "Adam Pouliot and a teammate at the Kato Student Housing booth" },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-primary-foreground/15 bg-header text-primary-foreground backdrop-blur">
        <nav className="mx-auto flex max-w-4xl items-center justify-between px-6 py-5">
          <a href="#top" className="text-sm font-medium tracking-tight">
            Adam Pouliot
          </a>
          <div className="flex items-center gap-6 text-sm text-primary-foreground/70">
            <a href="#work" className="hover:text-primary-foreground">Work</a>
            <a href="#about" className="hover:text-primary-foreground">About</a>
            <button
              type="button"
              onClick={() => setContactOpen(true)}
              className="rounded-full border-2 border-primary-foreground bg-primary-foreground/10 px-6 py-2.5 text-sm font-bold uppercase tracking-wide text-primary-foreground transition-none hover:bg-primary-foreground/20"
            >
              Start a conversation&nbsp;&nbsp;↗
            </button>
          </div>
        </nav>
      </header>

      <main id="top" className="mx-auto max-w-4xl px-6">
        <section className="py-24 sm:py-32">
          <div className="mb-10 flex flex-col items-start gap-8 sm:flex-row sm:items-end">
            <div className="relative shrink-0 -rotate-2">
              <div className="rounded-2xl border-2 border-primary-foreground/80 bg-header p-2.5 shadow-[0_10px_30px_rgba(0,0,0,0.25)]">
                <img
                  src={headshot.url}
                  alt="Adam Pouliot"
                  className="h-56 w-auto rounded-xl sm:h-72"
                />
              </div>
              <div className="absolute -bottom-4 left-1/2 flex -translate-x-1/2 gap-1.5 whitespace-nowrap">
                {["GTM", "B2B SALES", "FULL-STACK"].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-primary-foreground/60 bg-white px-3 py-1 text-[10px] font-semibold tracking-wide text-primary-foreground shadow-sm"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
            <h1 className="w-full text-left font-display text-7xl font-semibold italic leading-none tracking-tight text-foreground sm:flex-1 sm:text-9xl">
              Adam
              <br />
              Pouliot
            </h1>
          </div>
          <p className="mt-4 text-base text-muted-foreground sm:text-lg">
            Co-Founder &amp; CEO, Kato Housing · Economics B.S., University of Maryland &apos;27
          </p>
          <p className="mt-8 max-w-2xl text-base leading-relaxed text-foreground sm:text-lg">
            Finding off-campus housing at UMD was a nightmare, so I built Kato. It&apos;s now helped nearly 15,000 students find apartments, sublets, and roommates, and it&apos;s the platform property managers pay to reach them.
            <br /><br />
            I take early-stage products to market: customer discovery, B2B sales, and growth, with the full-stack and data skills to build what I&apos;m selling. Also Director of Partnerships at Startup Shell, UMD&apos;s student-run incubator.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <a
              href="https://katohousing.org"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center rounded-sm bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              View Kato →
            </a>
            <button
              type="button"
              onClick={() => setContactOpen(true)}
              className="inline-flex items-center rounded-sm border border-border px-5 py-2.5 text-sm font-medium text-foreground hover:bg-secondary"
            >
              Start a conversation
            </button>
          </div>

          <section className="relative left-1/2 mt-16 w-screen -translate-x-1/2 bg-primary-foreground px-6 py-10 text-foreground">
            <p className="text-center font-display text-sm uppercase tracking-widest text-foreground/70">
              Featured by and recognized by
            </p>
            <div className="mx-auto mt-6 grid w-full max-w-4xl grid-cols-2 items-center justify-items-center gap-x-6 gap-y-8 sm:grid-cols-4">
              {pressLogos.map((logo) => {
                const img = (
                  <img
                    src={logo.src}
                    alt={logo.alt}
                    className={
                      logo.big
                        ? "h-12 w-auto max-w-[180px] object-contain sm:h-14 sm:max-w-[220px]"
                        : logo.tall
                          ? "h-10 w-auto max-w-[160px] object-contain sm:h-12 sm:max-w-[190px]"
                          : "h-7 w-auto max-w-[140px] object-contain sm:h-8 sm:max-w-[160px]"
                    }
                  />
                );
                return (
                  <span
                    key={logo.alt}
                    className="flex items-center rounded-sm px-2 py-2"
                  >
                    {logo.href ? (
                      <a href={logo.href} target="_blank" rel="noreferrer">
                        {img}
                      </a>
                    ) : (
                      img
                    )}
                  </span>
                );
              })}
            </div>
          </section>
        </section>

        <section id="work" className="pb-24 pt-14">
          <h2 className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Work
          </h2>
          <div className="mt-8 space-y-6">
            <article className="rounded-sm border-2 border-foreground/80 p-8">
              <div>
                <h3 className="text-xl font-semibold tracking-tight">Kato Housing</h3>
                <div className="mt-3 flex justify-center">
                  <img
                    src={katoLogo.url}
                    alt="Kato Housing logo"
                    className="h-14 w-auto sm:h-20"
                  />
                </div>
                <span className="mt-3 block text-sm text-muted-foreground">Co-Founder & CEO</span>
              </div>
              <p className="mt-4 text-base leading-relaxed text-foreground">
                Student-focused apartment search and subletting marketplace for UMD and College Park. I designed and built the product, ran customer discovery, and closed our first paying property-manager client on a per-lead pricing model. Bootstrapped to nearly 15,000 users with $0 in paid marketing through content and campus outreach. 685+ units and 135+ active sublets live on the platform. Recognized by the City of College Park, and backed by $6K in non-dilutive funding.
              </p>
              <div className="relative mt-6">
                <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
                  {katoPhotos.map((photo) => (
                    <div
                      key={photo.src}
                      className="h-48 w-36 shrink-0 overflow-hidden rounded-sm border border-border sm:w-40"
                    >
                      <img
                        src={photo.src}
                        alt={photo.alt}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    </div>
                  ))}
                </div>
                <div className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-background to-transparent" />
              </div>
              <div className="relative mt-6">
                <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
                  {milestones.map((m) =>
                    m.href ? (
                      <a
                        key={m.title}
                        href={m.href}
                        target="_blank"
                        rel="noreferrer"
                        className="min-w-[200px] shrink-0 rounded-sm border border-border bg-background p-4"
                      >
                        <span className="text-xs text-muted-foreground">{m.label}</span>
                        <p className="mt-1 text-sm font-normal leading-snug text-foreground">
                          {m.title}
                          <span className="ml-1 inline-block text-muted-foreground">↗</span>
                        </p>
                        {m.image && (
                          <>
                            <div className="mt-3 h-32 rounded-sm border border-border overflow-hidden">
                              <img
                                src={m.image}
                                alt={m.imageAlt}
                                className="h-full w-full object-cover"
                                loading="lazy"
                              />
                            </div>
                            <span className="mt-1 block text-xs text-muted-foreground">{m.imageLabel}</span>
                          </>
                        )}
                      </a>
                    ) : (
                      <div
                        key={m.title}
                        className="min-w-[200px] shrink-0 rounded-sm border border-border bg-background p-4"
                      >
                        <span className="text-xs text-muted-foreground">{m.label}</span>
                        <p className="mt-1 text-sm font-normal leading-snug text-foreground">
                          {m.title}
                        </p>
                        {m.image && (
                          <a
                            href={m.image}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-3 block"
                          >
                            <div className="h-32 rounded-sm border border-border overflow-hidden">
                              <img
                                src={m.image}
                                alt={m.imageAlt}
                                className="h-full w-full object-cover"
                                loading="lazy"
                              />
                            </div>
                            <span className="mt-1 block text-xs text-muted-foreground">{m.imageLabel}</span>
                          </a>
                        )}
                      </div>
                    )
                  )}
                </div>
                <div className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-background to-transparent" />
              </div>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap gap-2">
                  {["PropTech", "Marketplace", "College Park MD"].map((t) => (
                    <span
                      key={t}
                      className="rounded-sm border border-border px-2.5 py-1 text-xs text-muted-foreground"
                    >
                      {t}
                    </span>
                  ))}
                </div>
                <a
                  href="https://katohousing.org"
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm font-medium underline-offset-4 hover:underline"
                >
                  katohousing.org →
                </a>
              </div>
            </article>

            <article className="rounded-sm border border-border p-8">
              <div>
                <h3 className="text-xl font-semibold tracking-tight">Startup Shell</h3>
                <div className="mt-3 flex justify-center">
                  <img
                    src={startupShellLogo.url}
                    alt="Startup Shell logo"
                    className="h-14 w-auto sm:h-20"
                  />
                </div>
                <span className="mt-3 block text-sm text-muted-foreground">
                  Director of Partnerships
                </span>
              </div>
              <p className="mt-4 text-base leading-relaxed text-foreground">
                UMD&apos;s student-run startup incubator, with $2B+ in collective portfolio value across its alumni companies. I manage alumni, donor, and corporate sponsor relationships: building the sponsor pipeline, re-engaging lapsed donors, and producing fundraising materials including the Spring 2026 fundraising video.
              </p>
              <div className="relative mt-6">
                <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
                  <a
                    href="https://youtu.be/YDeUeej19Xc?si=RgFYVf_oh4aBbjVN"
                    target="_blank"
                    rel="noreferrer"
                    className="shrink-0 flex flex-col gap-1"
                  >
                    <div className="rounded-sm border border-border overflow-hidden">
                      <img
                        src="https://img.youtube.com/vi/YDeUeej19Xc/hqdefault.jpg"
                        alt="Startup Shell Spring 2026 Fundraising Promo Video"
                        className="h-[160px] w-auto block"
                        loading="lazy"
                      />
                    </div>
                    <span className="text-xs text-muted-foreground">Spring 2026 Fundraising Promo Video</span>
                  </a>
                  <div className="shrink-0 flex flex-col gap-1">
                    <div className="rounded-sm border border-border overflow-hidden">
                      <img
                        src={startupShellTalk.url}
                        alt="Adam Pouliot speaking at a talk hosted by Startup Shell and Z-Fellows"
                        className="h-[160px] w-auto block"
                        loading="lazy"
                      />
                    </div>
                    <span className="text-xs text-muted-foreground">Talk hosted by Shell & Z-Fellows</span>
                  </div>
                  <div className="shrink-0 flex flex-col gap-1">
                    <div className="rounded-sm border border-border overflow-hidden">
                      <img
                        src={startupShellSponsors.url}
                        alt="Startup Shell's sponsor display wall"
                        className="h-[160px] w-auto block"
                        loading="lazy"
                      />
                    </div>
                    <span className="text-xs text-muted-foreground">Startup Shell's Sponsor Display, May 2026</span>
                  </div>
                </div>
                <div className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-background to-transparent" />
              </div>
              <div className="mt-6 flex justify-end">
                <a
                  href="https://startupshell.org"
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm font-medium underline-offset-4 hover:underline"
                >
                  startupshell.org →
                </a>
              </div>
            </article>
          </div>
        </section>

        <section id="projects" className="border-t border-border py-24">
          <h2 className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Projects
          </h2>
          <div className="mt-8 space-y-6">
            <article className="rounded-sm border border-border p-8">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-xl font-semibold tracking-tight">High-powered rocketry</h3>
                <span className="text-sm text-muted-foreground">Personal project · Terrapin Rocket Team · Summer 2023 – Present</span>
              </div>
              <p className="mt-4 text-base leading-relaxed text-foreground">
                Led my high school&apos;s competition rocketry club and built a custom active airbrake system that deployed mid-flight to hit a target altitude. In college I designed and flew my own rockets from scratch, earning Level 1 and Level 2 high-powered rocketry certifications. One crashed from 2,000 feet; I rebuilt it and flew it again a month later. I now run the high-powered certification program for the Terrapin Rocket Team at UMD, guiding members through their own L1 and L2 flights.
              </p>
              <div className="relative mt-6">
                <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
                  {rocketPhotos.map((photo) => (
                    <div key={photo.src} className="shrink-0 flex flex-col gap-1">
                      <a
                        href={photo.href}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-sm border border-border overflow-hidden"
                      >
                        <img
                          src={photo.src}
                          alt={photo.alt}
                          className="h-[160px] w-auto block"
                          loading="lazy"
                        />
                      </a>
                      {photo.caption && (
                        <span className="max-w-[220px] text-xs leading-snug text-muted-foreground">{photo.caption}</span>
                      )}
                    </div>
                  ))}
                </div>
                <div className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-background to-transparent" />
              </div>
              <div className="mt-6 flex flex-wrap gap-2">
                {["Hardware", "Aerospace", "High school → college", "Leadership"].map((t) => (
                  <span
                    key={t}
                    className="rounded-sm border border-border px-2.5 py-1 text-xs text-muted-foreground"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </article>

            <article className="rounded-sm border border-border p-8">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-xl font-semibold tracking-tight">BlazeBlock</h3>
                <span className="text-sm text-muted-foreground">Personal project · Spring 2023 – Summer 2025</span>
              </div>
              <p className="mt-4 text-base leading-relaxed text-foreground">
                A UV/IR flame detection device that alerts homeowners within seconds of ignition instead of the minutes a standard smoke detector takes. In side-by-side tests it detected fires 83% faster on average. I built the working prototype in high school, placed third at the Howard County Engineering Expo, received feedback from my local fire department, and filed a patent.
              </p>
              <div className="relative mt-6">
                <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
                  <a
                    href="https://www.youtube.com/watch?v=TjzG0CATU7E"
                    target="_blank"
                    rel="noreferrer"
                    className="shrink-0 flex flex-col gap-1"
                  >
                    <div className="rounded-sm border border-border overflow-hidden">
                      <img
                        src="https://img.youtube.com/vi/TjzG0CATU7E/hqdefault.jpg"
                        alt="BlazeBlock demo video"
                        className="h-[160px] w-auto block"
                        loading="lazy"
                      />
                    </div>
                    <span className="text-xs text-muted-foreground">Demo video</span>
                  </a>
                  <div className="shrink-0 flex flex-col gap-1">
                    <div className="rounded-sm border border-border overflow-hidden">
                      <img
                        src={blazeblockWindow.url}
                        alt="BlazeBlock prototype on a windowsill with its green indicator light on"
                        className="h-[160px] w-auto block"
                        loading="lazy"
                      />
                    </div>
                    <span className="text-xs text-muted-foreground">Prototype, UV/IR sensors</span>
                  </div>
                  <div className="shrink-0 flex flex-col gap-1">
                    <div className="rounded-sm border border-border overflow-hidden">
                      <img
                        src={blazeblockDesk.url}
                        alt="BlazeBlock device enclosure sitting on a desk"
                        className="h-[160px] w-auto block"
                        loading="lazy"
                      />
                    </div>
                    <span className="text-xs text-muted-foreground">Device enclosure</span>
                  </div>
                  <div className="shrink-0 flex flex-col gap-1">
                    <div className="rounded-sm border border-border overflow-hidden">
                      <img
                        src={blazeblockWorkbench.url}
                        alt="Workbench with soldering iron, multimeter, monitors and a breadboard used to build the BlazeBlock prototype"
                        className="h-[160px] w-auto block"
                        loading="lazy"
                      />
                    </div>
                    <span className="max-w-[220px] text-xs leading-snug text-muted-foreground">My desk at the time</span>
                  </div>
                </div>
                <div className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-background to-transparent" />
              </div>
              <div className="mt-6 flex flex-wrap gap-2">
                {["Hardware", "Fire safety"].map((t) => (
                  <span
                    key={t}
                    className="rounded-sm border border-border px-2.5 py-1 text-xs text-muted-foreground"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </article>
          </div>
        </section>

        <section id="about" className="border-t border-border py-24">
          <h2 className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
            About
          </h2>
          <div className="mt-8 max-w-2xl space-y-5 text-base leading-relaxed text-foreground sm:text-lg">
            <p>I&apos;m a senior at the University of Maryland studying Quantitative Economics and Business, and the founder and CEO of Kato Housing.</p>
            <p>I didn&apos;t start in business. I began in Mechanical Engineering at UMBC, building rockets and a fire-detection device, and transferred to UMD in 2024 because I kept caring more about whether someone would actually use the thing than about the thing itself. Most of what I know technically, full-stack development, data pipelines, hardware, I taught myself along the way.</p>
            <p>Kato started the way most of my projects do: something was broken for me personally. Finding an apartment in College Park was miserable, so I interviewed students in dining halls and on the quad, built a first version, and kept rebuilding it. It took seven months to find the real business model. In summer 2026 I chose not to continue my internship and went all in on Kato. Since then we&apos;ve closed our first paying property-manager clients, been recognized by the City of College Park for our work on student housing, and are bringing on a marketing and engineering team.</p>
            <p>Alongside Kato, I&apos;m Director of Partnerships at Startup Shell, UMD&apos;s student-run incubator, where I manage sponsor and donor relationships, and I run the high-powered rocketry certification program for the Terrapin Rocket Team.</p>
            <p>I graduate in May 2027 and plan to be in San Francisco after that. I&apos;m drawn to early-stage problems where I can talk to the customer, build the product, and sell it myself.</p>
          </div>
        </section>
      </main>

      <footer id="contact" className="border-t border-border">
        <div className="mx-auto max-w-4xl px-6 py-10">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
            <button
              type="button"
              onClick={() => setContactOpen(true)}
              className="text-foreground underline-offset-4 hover:underline"
            >
              Start a conversation
            </button>
            <a
              href="https://linkedin.com/in/-adam-pouliot/"
              target="_blank"
              rel="noreferrer"
              className="text-foreground underline-offset-4 hover:underline"
            >
              LinkedIn
            </a>
            <a
              href="https://github.com/adampouliot"
              target="_blank"
              rel="noreferrer"
              className="text-foreground underline-offset-4 hover:underline"
            >
              GitHub
            </a>
            <a
              href="https://www.instagram.com/adam_pouliot/"
              target="_blank"
              rel="noreferrer"
              className="text-foreground underline-offset-4 hover:underline"
            >
              Instagram
            </a>
            <a
              href="https://x.com/adam_pouliot_"
              target="_blank"
              rel="noreferrer"
              className="text-foreground underline-offset-4 hover:underline"
            >
              Twitter
            </a>
            <a
              href="https://katohousing.org"
              target="_blank"
              rel="noreferrer"
              className="text-foreground underline-offset-4 hover:underline"
            >
              katohousing.org
            </a>
            <a
              href="https://startupshell.org"
              target="_blank"
              rel="noreferrer"
              className="text-foreground underline-offset-4 hover:underline"
            >
              startupshell.org
            </a>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            © {new Date().getFullYear()} Adam Pouliot
          </p>
        </div>
      </footer>

      {contactOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
          onClick={() => setContactOpen(false)}
        >
          <div
            className="relative w-full max-w-2xl rounded-sm bg-header p-6 text-primary-foreground shadow-[0_20px_60px_rgba(0,0,0,0.35)] sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setContactOpen(false)}
              aria-label="Close"
              className="absolute right-4 top-4 text-primary-foreground/60 hover:text-primary-foreground"
            >
              ✕
            </button>
            <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
              <div className="hidden shrink-0 -rotate-2 rounded-sm bg-background p-2 pb-3 shadow-[0_6px_20px_rgba(0,0,0,0.2)] sm:block">
                <img
                  src={headshotFramed}
                  alt="Adam Pouliot"
                  className="h-40 w-auto rounded-[2px]"
                />
                <p className="pt-2 text-center font-display text-sm italic text-foreground">
                  Adam Pouliot
                </p>
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="font-display text-2xl font-semibold italic">
                  Start a conversation
                </h2>
                <p className="mt-1 text-sm text-primary-foreground/70">
                  Send me a note — it lands straight in my inbox.
                </p>
                {sent ? (
                  <p className="mt-6 rounded-sm border border-primary-foreground/20 px-4 py-3 text-sm">
                    Thanks — your message is on its way. I&apos;ll get back to you soon.
                  </p>
                ) : (
                  <form
                    className="mt-5 space-y-3"
                    onSubmit={async (e) => {
                      e.preventDefault();
                      setSending(true);
                      setSendError(false);
                      try {
                        await sendContactMessage({ data: form });
                        setSent(true);
                      } catch {
                        setSendError(true);
                      } finally {
                        setSending(false);
                      }
                    }}
                  >
                    <input
                      required
                      type="text"
                      placeholder="Your name"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="w-full rounded-sm border border-primary-foreground/25 bg-transparent px-3 py-2 text-sm placeholder:text-primary-foreground/50 focus:outline-none focus:ring-1 focus:ring-primary-foreground/50"
                    />
                    <input
                      required
                      type="email"
                      placeholder="Your email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="w-full rounded-sm border border-primary-foreground/25 bg-transparent px-3 py-2 text-sm placeholder:text-primary-foreground/50 focus:outline-none focus:ring-1 focus:ring-primary-foreground/50"
                    />
                    <input
                      required
                      type="text"
                      placeholder="Subject"
                      value={form.subject}
                      onChange={(e) => setForm({ ...form, subject: e.target.value })}
                      className="w-full rounded-sm border border-primary-foreground/25 bg-transparent px-3 py-2 text-sm placeholder:text-primary-foreground/50 focus:outline-none focus:ring-1 focus:ring-primary-foreground/50"
                    />
                    <textarea
                      required
                      placeholder="Your message"
                      rows={4}
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      className="w-full resize-none rounded-sm border border-primary-foreground/25 bg-transparent px-3 py-2 text-sm placeholder:text-primary-foreground/50 focus:outline-none focus:ring-1 focus:ring-primary-foreground/50"
                    />
                    {sendError && (
                      <p className="text-sm text-primary-foreground/80">
                        Something went wrong sending that — please try again.
                      </p>
                    )}
                    <button
                      type="submit"
                      disabled={sending}
                      className="rounded-sm bg-foreground px-5 py-2.5 text-sm font-medium text-background hover:bg-foreground/90 disabled:opacity-60"
                    >
                      {sending ? "Sending…" : "Send message →"}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
