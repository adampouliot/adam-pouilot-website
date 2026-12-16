import { useEffect, useState, type ReactNode } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { sendContactMessage } from "@/lib/contact.functions";
import { ModelTile } from "@/components/model/ModelTile";
import { projects } from "@/projects";
import headshot from "@/assets/images/adam-pouliot-headshot.png";
import headshotFramed from "@/assets/adam-pouliot-headshot-framed.png";
import katoDoGood from "@/assets/images/kato-do-good-accelerator.png";
import spaceportCup from "@/assets/images/spaceport-america-cup.jpg";
import l1Rocket from "@/assets/images/l1-certification-rocket.jpg";
import g10FinLayup from "@/assets/images/g10-fin-layup.jpg";
import katoPitchDingman from "@/assets/images/kato-pitch-dingman.jpg";
import collegeParkUmd from "@/assets/images/college-park-umd.webp";
import katoCtvNews from "@/assets/images/kato-ctv-news.webp";
import collegeParkCityHall from "@/assets/images/college-park-city-hall.jpeg";
import umdGrant from "@/assets/images/umd-grant.jpeg";
import katoBoothDisplay from "@/assets/images/kato-booth-display.jpeg";
import katoShowcaseConversation from "@/assets/images/kato-showcase-conversation.jpeg";
import katoShowcaseTeam from "@/assets/images/kato-showcase-team.jpeg";
import katoShowcaseInterview from "@/assets/images/kato-showcase-interview.jpeg";
import katoLogo from "@/assets/images/kato-logo-white.png";
import startupShellLogo from "@/assets/images/startup-shell-logo-white.png";
import startupShellTalk from "@/assets/images/startup-shell-talk.jpeg";
import startupShellSponsors from "@/assets/images/startup-shell-sponsors.jpeg";
import featuredLogo from "@/assets/images/featured-logo.svg";
import marylandTodayLogo from "@/assets/images/maryland-today-featured.png";
import pitchDingmanLogo from "@/assets/images/pitch-dingman-logo.png";
import umdLogo from "@/assets/images/umd-logo.png";
import ctvNewsLogo from "@/assets/images/ctv-news.png";
import startupShellWhite from "@/assets/images/startup-shell-white.png";
import cityOfCollegeParkLogo from "@/assets/images/city-of-college-park.png";
import doGoodLogo from "@/assets/images/DoGoodWhite.png";
import blazeblockWindow from "@/assets/images/blazeblock-prototype-window.jpg";
import blazeblockDesk from "@/assets/images/blazeblock-prototype-desk.jpg";
import blazeblockWorkbench from "@/assets/images/blazeblock-workbench.jpeg";

const DESCRIPTION =
  "Adam Pouliot – Co-Founder & CEO of Kato Housing. Senior at the University of Maryland studying Quantitative Economics. GTM, B2B sales, and full-stack.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: DESCRIPTION },
      { name: "description", content: DESCRIPTION },
      { name: "theme-color", content: "#0c110f" },
      { property: "og:title", content: "Adam Pouliot" },
      { property: "og:description", content: DESCRIPTION },
      { name: "twitter:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

type Media = { src: string; alt: string; caption?: string; href?: string; video?: boolean };

const pressLogos: { src: string; alt: string; big?: boolean; tall?: boolean }[] = [
  { src: featuredLogo, alt: "Robert H. Smith School of Business" },
  { src: marylandTodayLogo, alt: "Maryland Today" },
  { src: ctvNewsLogo, alt: "CTV News" },
  { src: pitchDingmanLogo, alt: "Pitch Dingman Competition", tall: true },
  { src: umdLogo, alt: "University of Maryland" },
  { src: doGoodLogo, alt: "Do Good", big: true },
  { src: cityOfCollegeParkLogo, alt: "City of College Park" },
  { src: startupShellWhite, alt: "Startup Shell" },
];

const stats = [
  { value: "~15K", label: "Students explored Kato" },
  { value: "685+", label: "Units on the platform" },
  { value: "135+", label: "Active sublets" },
  { value: "$0", label: "Paid marketing" },
];

const milestones: { label: string; title: string; href?: string; image: string; imageAlt: string; imageLabel: string }[] = [
  { label: "Press", title: "Featured on Maryland Today", href: "https://today.umd.edu/finding-an-off-campus-apartment-can-be-stressful-a-student-created-platform-aims-to-change-that", image: collegeParkUmd, imageAlt: "University of Maryland campus gate in College Park", imageLabel: "College Park, MD" },
  { label: "Press", title: "Featured on Prince George's Community Television", href: "https://youtu.be/8rZsTD7p6P0?si=MZjiwlSzEfN6Ljhe&t=854", image: katoCtvNews, imageAlt: "Adam Pouliot being interviewed on CTV News about Kato", imageLabel: "CTV News — PGCTV" },
  { label: "Award", title: "Won Best in Customer Discovery — Pitch Dingman ($3K)", image: katoPitchDingman, imageAlt: "Kato team accepting Best in Customer Discovery at Pitch Dingman", imageLabel: "Pitch Dingman, Nov 2025" },
  { label: "Grant", title: "UMD Entrepreneurship Fund Grant ($1K)", image: umdGrant, imageAlt: "Kato team accepting UMD Entrepreneurship Fund Grant", imageLabel: "UMD Entrepreneurship Fund" },
  { label: "Community", title: "City of College Park recognition", image: collegeParkCityHall, imageAlt: "City of College Park city hall building", imageLabel: "City of College Park" },
  { label: "Accelerator", title: "UMD Do Good Accelerator ($2K)", image: katoDoGood, imageAlt: "The red Do Good arches outside the Thurgood Marshall School of Public Policy building", imageLabel: "UMD Do Good Institute" },
];

const katoPhotos: Media[] = [
  { src: katoShowcaseConversation, alt: "Adam Pouliot speaking with students at the Kato showcase" },
  { src: katoShowcaseTeam, alt: "The Kato team beside their showcase display" },
  { src: katoShowcaseInterview, alt: "Adam Pouliot being interviewed at the Kato showcase" },
  { src: katoBoothDisplay, alt: "Adam Pouliot and a teammate at the Kato Student Housing booth" },
];

const shellMedia: Media[] = [
  { src: "https://img.youtube.com/vi/YDeUeej19Xc/hqdefault.jpg", href: "https://youtu.be/YDeUeej19Xc?si=RgFYVf_oh4aBbjVN", alt: "Startup Shell Spring 2026 Fundraising Promo Video", caption: "Spring 2026 Fundraising Promo Video", video: true },
  { src: startupShellTalk, alt: "Adam Pouliot speaking at a talk hosted by Startup Shell and Z-Fellows", caption: "Talk hosted by Shell & Z-Fellows" },
  { src: startupShellSponsors, alt: "Startup Shell's sponsor display wall", caption: "Startup Shell's Sponsor Display, May 2026" },
];

const rocketMedia: Media[] = [
  { src: "https://img.youtube.com/vi/N5hfFdTtJA4/hqdefault.jpg", href: "https://www.youtube.com/watch?v=N5hfFdTtJA4", alt: "Rocketry video 1", caption: "Flight video", video: true },
  { src: "https://img.youtube.com/vi/l4UvRMBBmLQ/hqdefault.jpg", href: "https://www.youtube.com/watch?v=l4UvRMBBmLQ", alt: "Rocketry video 2", caption: "Flight video", video: true },
  { src: spaceportCup, alt: "The launch field at Spaceport America Cup with a red rocket on the ground", caption: "Spaceport America Cup, 2024" },
  { src: l1Rocket, alt: "Adam Pouliot standing beside his Level 1 certification rocket on the launch pad", caption: "Level-1 Certification Rocket" },
  { src: g10FinLayup, alt: "A rocket airframe with tip-to-tip fiberglass layup and custom surface mounted G10 fiberglass fins on a workbench", caption: "Tip-to-tip fiberglass layup, custom G10 fins" },
];

const blazeMedia: Media[] = [
  { src: "https://img.youtube.com/vi/TjzG0CATU7E/hqdefault.jpg", href: "https://www.youtube.com/watch?v=TjzG0CATU7E", alt: "BlazeBlock demo video", caption: "Demo video", video: true },
  { src: blazeblockWindow, alt: "BlazeBlock prototype on a windowsill with its green indicator light on", caption: "Prototype, UV/IR sensors" },
  { src: blazeblockDesk, alt: "BlazeBlock device enclosure sitting on a desk", caption: "Device enclosure" },
  { src: blazeblockWorkbench, alt: "Workbench with soldering iron, multimeter, monitors and a breadboard used to build the BlazeBlock prototype", caption: "My desk at the time" },
];

const socialLinks = [
  { label: "LinkedIn", href: "https://linkedin.com/in/-adam-pouliot/" },
  { label: "GitHub", href: "https://github.com/adampouliot" },
  { label: "Instagram", href: "https://www.instagram.com/adam_pouliot/" },
  { label: "Twitter", href: "https://x.com/adam_pouliot_" },
  { label: "katohousing.org", href: "https://katohousing.org" },
  { label: "startupshell.org", href: "https://startupshell.org" },
];

/* ---------- small building blocks ---------- */

function Mono({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span className={`font-mono text-[11px] uppercase tracking-[0.14em] ${className}`}>{children}</span>
  );
}

function SectionHeader({ index, title, aside }: { index: string; title: string; aside?: string }) {
  return (
    <div className="flex items-center justify-between border-b border-border px-6 py-4 sm:px-10">
      <Mono className="text-muted-foreground">
        <span className="text-primary">{index}</span>
        <span className="mx-2 text-border">/</span>
        {title}
      </Mono>
      {aside && <Mono className="text-muted-foreground">{aside}</Mono>}
    </div>
  );
}

function OpenLink({ href, children = "Open" }: { href: string; children?: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="group inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-primary hover:text-foreground"
    >
      {children}
      <span className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5">↗</span>
    </a>
  );
}

function Tags({ items }: { items: string[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((t) => (
        <span
          key={t}
          className="rounded-sm border border-border px-2 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground"
        >
          {t}
        </span>
      ))}
    </div>
  );
}

function MediaTile({ item, className = "" }: { item: Media; className?: string }) {
  const body = (
    <>
      <div className={`relative overflow-hidden rounded-sm border border-border bg-muted ${className}`}>
        <img
          src={item.src}
          alt={item.alt}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        {item.video && (
          <span className="absolute left-2 top-2 rounded-sm bg-background/80 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-primary backdrop-blur">
            ▶ Video
          </span>
        )}
      </div>
      {item.caption && (
        <span className="mt-2 block text-xs leading-snug text-muted-foreground">{item.caption}</span>
      )}
    </>
  );
  return item.href ? (
    <a href={item.href} target="_blank" rel="noreferrer" className="group block">
      {body}
    </a>
  ) : (
    <div className="group">{body}</div>
  );
}

function MediaStrip({ items }: { items: Media[] }) {
  return (
    <div className="relative">
      <div className="no-scrollbar flex gap-3 overflow-x-auto pb-1">
        {items.map((m) => (
          <div key={m.src} className="w-56 shrink-0">
            <MediaTile item={m} className="aspect-[4/3]" />
          </div>
        ))}
      </div>
    </div>
  );
}

function Clock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  if (!now) return <span className="invisible">THU 01 JAN 2026 · 00:00:00 ET</span>;
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return (
    <span suppressHydrationWarning>
      {`${get("weekday")} ${get("day")} ${get("month")} ${get("year")} · ${get("hour")}:${get("minute")}:${get("second")} ET`.toUpperCase()}
    </span>
  );
}

/* ---------- page ---------- */

function Index() {
  const [contactOpen, setContactOpen] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState(false);

  useEffect(() => {
    if (!contactOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setContactOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [contactOpen]);

  const inputClass =
    "w-full rounded-sm border border-input bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none";

  return (
    <div className="min-h-screen bg-background text-foreground antialiased">
      {/* ---------- top bar ---------- */}
      <header className="sticky top-0 z-40 border-b border-border bg-header backdrop-blur-md">
        <nav className="mx-auto flex max-w-6xl items-center justify-between border-x border-border px-6 py-3.5 sm:px-10">
          <a href="#top" className="flex items-center gap-2.5">
            <span className="h-2 w-2 rounded-full bg-primary" />
            <Mono className="text-foreground">Adam Pouliot</Mono>
          </a>
          <Mono className="hidden text-muted-foreground lg:block">
            College Park, MD · <Clock />
          </Mono>
          <div className="flex items-center gap-6">
            <div className="hidden items-center gap-6 sm:flex">
              {[
                ["Work", "#work"],
                ["Projects", "#projects"],
                ["About", "#about"],
              ].map(([label, href]) => (
                <a key={href} href={href}>
                  <Mono className="text-muted-foreground transition-colors hover:text-foreground">{label}</Mono>
                </a>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setContactOpen(true)}
              className="rounded-sm bg-primary px-3.5 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-primary-foreground transition-opacity hover:opacity-90"
            >
              Contact ↗
            </button>
          </div>
        </nav>
      </header>

      <main id="top" className="mx-auto max-w-6xl border-x border-border">
        {/* ---------- hero ---------- */}
        <section className="relative overflow-hidden border-b border-border">

          <div className="relative px-6 pt-10 sm:px-10 sm:pt-14">
            <div className="flex items-center justify-between">
              <Mono className="text-muted-foreground">GTM · B2B Sales · Full-stack</Mono>
              <Mono className="hidden text-muted-foreground sm:block">College Park, MD</Mono>
            </div>
            <h1 className="mt-6 whitespace-nowrap font-display text-[clamp(2rem,11.2vw,8.75rem)] font-medium uppercase leading-[0.85] tracking-[-0.045em]">
              Adam Pouliot
            </h1>
          </div>

          <div className="relative mt-10 grid border-t border-border lg:grid-cols-12">
            <div className="flex flex-col justify-between gap-10 px-6 py-10 sm:px-10 sm:py-14 lg:col-span-7 lg:border-r lg:border-border">
              <p className="font-display text-[clamp(1.75rem,3.4vw,2.75rem)] leading-[1.12] tracking-[-0.02em]">
                Hi, I&apos;m Adam. I study Quantitative Economics at Maryland, I&apos;m co-founder &amp; CEO of{" "}
                <a href="https://katohousing.org" target="_blank" rel="noreferrer" className="text-primary underline decoration-primary/40 decoration-1 underline-offset-[6px] hover:decoration-primary">
                  Kato Housing
                </a>{" "}
                and Director of Partnerships at{" "}
                <a href="https://startupshell.org" target="_blank" rel="noreferrer" className="text-primary underline decoration-primary/40 decoration-1 underline-offset-[6px] hover:decoration-primary">
                  Startup Shell
                </a>
                .
              </p>
              <div>
                <Mono className="block leading-relaxed text-muted-foreground">
                  Co-Founder &amp; CEO, Kato Housing
                  <br />
                  Economics B.S., University of Maryland &apos;27
                </Mono>
                <div className="mt-6 flex flex-wrap gap-3">
                  <a
                    href="https://katohousing.org"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-sm bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
                  >
                    View Kato <span aria-hidden>→</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setContactOpen(true)}
                    className="inline-flex items-center rounded-sm border border-input px-5 py-3 text-sm font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
                  >
                    Start a conversation
                  </button>
                </div>
              </div>
            </div>

            <div className="border-t border-border px-6 py-10 sm:px-10 sm:py-14 lg:col-span-5 lg:border-t-0">
              <figure className="mx-auto max-w-xs lg:max-w-none">
                <div className="relative overflow-hidden rounded-sm border border-border bg-card p-2">
                  <img src={headshot} alt="Adam Pouliot" className="aspect-[4/5] w-full rounded-[2px] object-cover object-top" />
                  <div className="absolute bottom-4 left-4 flex flex-wrap gap-1.5">
                    {["GTM", "B2B Sales", "Marketing"].map((tag) => (
                      <span
                        key={tag}
                        className="rounded-sm border border-primary/40 bg-background/85 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-primary backdrop-blur"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
                <figcaption className="mt-3 flex justify-between">
                  <Mono className="text-muted-foreground">Fig. 01</Mono>
                  <Mono className="text-muted-foreground">Adam Pouliot</Mono>
                </figcaption>
              </figure>
            </div>
          </div>
        </section>

        {/* ---------- stats ---------- */}
        <section className="grid grid-cols-2 gap-px border-b border-border bg-border lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="bg-background px-6 py-8 sm:px-10">
              <div className="font-display text-4xl tracking-[-0.03em] text-foreground sm:text-5xl">{s.value}</div>
              <Mono className="mt-3 flex items-center gap-2 text-muted-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                {s.label}
              </Mono>
            </div>
          ))}
        </section>

        {/* ---------- press ---------- */}
        <section className="border-b border-border">
          <SectionHeader index="00" title="Featured by & recognized by" />
          <div className="grid grid-cols-2 gap-px bg-border sm:grid-cols-4">
            {pressLogos.map((logo) => (
              <div key={logo.alt} className="flex h-28 items-center justify-center bg-background px-6">
                <img
                  src={logo.src}
                  alt={logo.alt}
                  className={`w-auto object-contain opacity-60 transition-opacity hover:opacity-100 ${
                    logo.big ? "h-12 max-w-[170px]" : logo.tall ? "h-10 max-w-[150px]" : "h-7 max-w-[140px]"
                  }`}
                />
              </div>
            ))}
          </div>
        </section>

        {/* ---------- work ---------- */}
        <section id="work" className="scroll-mt-14 border-b border-border">
          <SectionHeader index="01" title="Work" aside="2 ventures" />

          {/* Kato */}
          <article className="border-b border-border bg-card">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border px-6 py-5 sm:px-10">
              <div className="flex items-center gap-5">
                <h3 className="font-display text-3xl uppercase tracking-[-0.03em] sm:text-4xl">Kato Housing</h3>
                <img src={katoLogo} alt="Kato Housing logo" className="hidden h-8 w-auto opacity-90 sm:block" />
              </div>
              <OpenLink href="https://katohousing.org">katohousing.org</OpenLink>
            </div>
            <div className="grid gap-10 px-6 py-10 sm:px-10 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <Mono className="text-primary">Co-Founder &amp; CEO</Mono>
                <p className="mt-4 text-[15px] leading-relaxed text-foreground/90">
                  Student-focused apartment search and subletting marketplace for UMD and College Park. I designed and built the product, ran customer discovery, and closed our first paying property-manager client on a per-lead pricing model. Bootstrapped to nearly 15,000 users with $0 in paid marketing through content and campus outreach. 685+ units and 135+ active sublets live on the platform. Recognized by the City of College Park, and backed by $6K in non-dilutive funding.
                </p>
                <div className="mt-6">
                  <Tags items={["PropTech", "Marketplace", "College Park MD"]} />
                </div>
                <div className="mt-8">
                  <ModelTile project={projects["college-park"]} label="College Park · Kato's 3D map" cta="Explore the map in 3D ↗" />
                </div>
              </div>
              <div className="grid content-start grid-cols-2 gap-3 sm:grid-cols-4 lg:col-span-7 lg:grid-cols-2">
                {katoPhotos.map((p) => (
                  <MediaTile key={p.src} item={p} className="aspect-[4/3]" />
                ))}
              </div>
            </div>
            <div className="grid gap-px border-t border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
              {milestones.map((m) => {
                const inner = (
                  <>
                    <div className="flex items-center justify-between">
                      <Mono className="text-primary">{m.label}</Mono>
                      {m.href && <span className="text-muted-foreground transition-colors group-hover:text-primary">↗</span>}
                    </div>
                    <p className="mt-2 min-h-[2.75rem] text-sm leading-snug text-foreground">{m.title}</p>
                    <div className="mt-4 aspect-[16/9] overflow-hidden rounded-sm border border-border">
                      <img src={m.image} alt={m.imageAlt} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                    </div>
                    <span className="mt-2 block text-xs text-muted-foreground">{m.imageLabel}</span>
                  </>
                );
                return m.href ? (
                  <a key={m.title} href={m.href} target="_blank" rel="noreferrer" className="group block bg-card p-6 transition-colors hover:bg-secondary">
                    {inner}
                  </a>
                ) : (
                  <div key={m.title} className="group bg-card p-6">
                    {inner}
                  </div>
                );
              })}
            </div>
          </article>

          {/* Startup Shell */}
          <article className="bg-card">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border px-6 py-5 sm:px-10">
              <div className="flex items-center gap-5">
                <h3 className="font-display text-3xl uppercase tracking-[-0.03em] sm:text-4xl">Startup Shell</h3>
                <img src={startupShellLogo} alt="Startup Shell logo" className="hidden h-7 w-auto opacity-90 sm:block" />
              </div>
              <OpenLink href="https://startupshell.org">startupshell.org</OpenLink>
            </div>
            <div className="grid gap-10 px-6 py-10 sm:px-10 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <Mono className="text-primary">Director of Partnerships</Mono>
                <p className="mt-4 text-[15px] leading-relaxed text-foreground/90">
                  UMD&apos;s student-run startup incubator, with $2B+ in collective portfolio value across its alumni companies. I manage alumni, donor, and corporate sponsor relationships: building the sponsor pipeline, re-engaging lapsed donors, and producing fundraising materials including the Spring 2026 fundraising video.
                </p>
                <div className="mt-8">
                  <ModelTile project={projects["idea-factory"]} label="The Shell's home · IDEA Factory" cta="Walk around it in 3D ↗" />
                </div>
              </div>
              <div className="grid content-start gap-3 sm:grid-cols-3 lg:col-span-7">
                {shellMedia.map((m) => (
                  <MediaTile key={m.src} item={m} className="aspect-[4/3]" />
                ))}
              </div>
            </div>
          </article>
        </section>

        {/* ---------- projects ---------- */}
        <section id="projects" className="scroll-mt-14 border-b border-border">
          <SectionHeader index="02" title="Projects" aside="Hardware" />
          <div className="grid gap-px bg-border lg:grid-cols-2">
            {[
              {
                title: "High-powered rockets",
                meta: "Personal project · Terrapin Rocket Team · Summer 2023 – Present",
                body: "Led my high school's competition rocketry club and built a custom active airbrake system that deployed mid-flight to hit a target altitude. In college I designed and flew my own rockets from scratch, earning Level 1 and Level 2 high-powered rocketry certifications. One crashed from 2,000 feet; I rebuilt it and flew it again a month later. I now run the high-powered certification program for the Terrapin Rocket Team at UMD, guiding members through their own L1 and L2 flights.",
                media: rocketMedia,
                tags: ["Hardware", "Aerospace", "High school → college", "Leadership"],
                models: [
                  { slug: "l2-rocket", label: "Onyx II · L2 rocket" },
                  { slug: "l1-rocket", label: "L1 rocket" },
                  { slug: "tarc-2022", label: "TARC 2022" },
                  { slug: "tarc-2023", label: "TARC 2023" },
                  { slug: "abs", label: "Airbrake" },
                ],
              },
              {
                title: "BlazeBlock",
                meta: "Personal project · Spring 2023 – Summer 2025",
                body: "A UV/IR flame detection device that alerts homeowners within seconds of ignition instead of the minutes a standard smoke detector takes. In side-by-side tests it detected fires 83% faster on average. I built the working prototype in high school, placed third at the Howard County Engineering Expo, received feedback from my local fire department, and filed a patent.",
                media: blazeMedia,
                tags: ["Hardware", "Fire safety"],
                models: [
                  { slug: "blazeblock-v2", label: "BlazeBlock V2" },
                  { slug: "blazeblock", label: "V1 prototype" },
                  { slug: "blazeblock-site", label: "Construction site" },
                ],
              },
              {
                title: "RC turbofan",
                meta: "Weekend build · High school",
                body: "A small turbofan I designed and built in one Friday night in high school, around the motor from an old RC car: a bladed fan up front, the motor right behind it, and a casing that tapers into a nozzle.",
                tags: ["Hardware", "Weekend build"],
                models: [{ slug: "turbofan", label: "RC turbofan" }],
                wide: true,
              },
            ].map((p) => (
              <article key={p.title} className={`flex min-w-0 flex-col bg-card ${"wide" in p ? "lg:col-span-2" : ""}`}>
                <div className="flex items-center justify-between gap-4 border-b border-border px-6 py-5 sm:px-10">
                  <h3 className="font-display text-2xl uppercase tracking-[-0.03em] sm:text-3xl">{p.title}</h3>
                  {p.media?.[0].href && <OpenLink href={p.media[0].href}>Watch</OpenLink>}
                </div>
                <div className={`flex min-w-0 flex-1 flex-col gap-6 px-6 py-8 sm:px-10 ${"wide" in p ? "lg:grid lg:grid-cols-2 lg:items-start lg:gap-x-10" : ""}`}>
                  <div className={"wide" in p ? "lg:row-span-4" : "contents"}>
                    <ModelTile project={projects[p.models[0].slug]} label={p.models[0].label} />
                  </div>
                  {p.models.length > 1 && (
                    <div className={`grid gap-3 ${p.models.length === 4 ? "grid-cols-3" : "grid-cols-2"}`}>
                      {p.models.slice(1).map((m) => (
                        <ModelTile key={m.slug} project={projects[m.slug]} label={m.label} small />
                      ))}
                    </div>
                  )}
                  {p.media && <MediaStrip items={p.media} />}
                  <Mono className="text-primary">{p.meta}</Mono>
                  <p className="text-[15px] leading-relaxed text-foreground/90">{p.body}</p>
                  <div className="mt-auto pt-2">
                    <Tags items={p.tags} />
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* ---------- about ---------- */}
        <section id="about" className="scroll-mt-14 border-b border-border">
          <SectionHeader index="03" title="About" />
          <div className="grid gap-10 px-6 py-14 sm:px-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <div className="lg:sticky lg:top-24">
                <Mono className="text-muted-foreground">Currently</Mono>
                <ul className="mt-4 space-y-3 text-sm">
                  {[
                    ["Kato Housing", "Co-Founder & CEO"],
                    ["Startup Shell", "Director of Partnerships"],
                    ["Terrapin Rocket Team", "HPR certification lead"],
                    ["University of Maryland", "Quant. Economics, '27"],
                  ].map(([org, role]) => (
                    <li key={org} className="flex items-baseline justify-between gap-4 border-b border-border pb-3">
                      <span className="text-foreground">{org}</span>
                      <span className="text-right text-muted-foreground">{role}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="space-y-6 lg:col-span-8">
              <p className="font-display text-2xl leading-snug tracking-[-0.015em] sm:text-3xl">
                I&apos;m a senior at the University of Maryland studying Quantitative Economics and Business, and the founder and CEO of Kato Housing.
              </p>
              <div className="space-y-5 text-base leading-relaxed text-foreground/85 sm:text-[17px]">
                <p>I didn&apos;t start in business. I began in Mechanical Engineering at UMBC, building rockets and a fire-detection device, and transferred to UMD in 2024 because I kept caring more about whether someone would actually use the thing than about the thing itself. Most of what I know technically, full-stack development, data pipelines, hardware, I taught myself along the way.</p>
                <p>Kato started the way most of my projects do: something was broken for me personally. Finding an apartment in College Park was miserable, so I interviewed students in dining halls and on the quad, built a first version, and kept rebuilding it. It took seven months to find the real business model. In summer 2026 I chose not to continue my internship and went all in on Kato. Since then we&apos;ve closed our first paying property-manager clients, been recognized by the City of College Park for our work on student housing, and are bringing on a marketing and engineering team.</p>
                <p>Alongside Kato, I&apos;m Director of Partnerships at Startup Shell, UMD&apos;s student-run incubator, where I manage sponsor and donor relationships, and I run the high-powered rocketry certification program for the Terrapin Rocket Team.</p>
              </div>
            </div>
          </div>
        </section>

        {/* ---------- contact / footer ---------- */}
        <footer id="contact" className="relative overflow-hidden">
          <SectionHeader index="04" title="Contact" />
          <div className="relative px-6 py-16 sm:px-10 sm:py-20">
            <button
              type="button"
              onClick={() => setContactOpen(true)}
              className="group block text-left"
            >
              <span className="block font-display text-[clamp(2.5rem,7.5vw,6rem)] uppercase leading-[0.9] tracking-[-0.04em] transition-colors group-hover:text-primary">
                Start a conversation{" "}
                <span className="inline-block text-primary transition-transform group-hover:-translate-y-1 group-hover:translate-x-1">↗</span>
              </span>
            </button>
            <p className="mt-6 max-w-md text-muted-foreground">Send me a note — it lands straight in my inbox.</p>
          </div>
          <div className="relative flex flex-wrap items-center justify-between gap-6 border-t border-border px-6 py-6 sm:px-10">
            <div className="flex flex-wrap gap-x-6 gap-y-3">
              {socialLinks.map((l) => (
                <OpenLink key={l.href} href={l.href}>
                  {l.label}
                </OpenLink>
              ))}
            </div>
            <Mono className="text-muted-foreground">© {new Date().getFullYear()} Adam Pouliot</Mono>
          </div>
        </footer>
      </main>

      {/* ---------- contact modal ---------- */}
      {contactOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm"
          onClick={() => setContactOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="contact-title"
            className="relative w-full max-w-2xl overflow-hidden rounded-sm border border-border bg-card shadow-[0_30px_80px_rgba(0,0,0,0.6)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-border px-6 py-3.5">
              <Mono className="text-muted-foreground">
                <span className="text-primary">●</span> New message
              </Mono>
              <button
                type="button"
                onClick={() => setContactOpen(false)}
                aria-label="Close"
                className="font-mono text-xs text-muted-foreground hover:text-foreground"
              >
                ESC ✕
              </button>
            </div>
            <div className="flex flex-col gap-6 p-6 sm:flex-row sm:items-start sm:p-8">
              <div className="hidden shrink-0 sm:block">
                <img src={headshotFramed} alt="Adam Pouliot" className="h-40 w-auto rounded-sm border border-border" />
                <Mono className="mt-2 block text-center text-muted-foreground">Adam Pouliot</Mono>
              </div>
              <div className="min-w-0 flex-1">
                <h2 id="contact-title" className="font-display text-3xl uppercase tracking-[-0.03em]">
                  Start a conversation
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">Send me a note — it lands straight in my inbox.</p>
                {sent ? (
                  <p className="mt-6 rounded-sm border border-primary/40 bg-primary/10 px-4 py-3 text-sm text-foreground">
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
                    <div className="grid gap-3 sm:grid-cols-2">
                      <input
                        required
                        type="text"
                        placeholder="Your name"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        className={inputClass}
                      />
                      <input
                        required
                        type="email"
                        placeholder="Your email"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <input
                      required
                      type="text"
                      placeholder="Subject"
                      value={form.subject}
                      onChange={(e) => setForm({ ...form, subject: e.target.value })}
                      className={inputClass}
                    />
                    <textarea
                      required
                      placeholder="Your message"
                      rows={4}
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      className={`${inputClass} resize-none`}
                    />
                    {sendError && (
                      <p className="text-sm text-destructive">Something went wrong sending that — please try again.</p>
                    )}
                    <button
                      type="submit"
                      disabled={sending}
                      className="rounded-sm bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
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
