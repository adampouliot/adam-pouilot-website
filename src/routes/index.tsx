import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Adam Pouliot — Founder & CEO, Kato Housing" },
      { name: "description", content: "Adam Pouliot — Founder & CEO of Kato Housing and junior at the University of Maryland studying Quantitative Economics and Business." },
      { property: "og:title", content: "Adam Pouliot" },
      { property: "og:description", content: "Founder & CEO, Kato Housing · Junior, University of Maryland." },
    ],
  }),
  component: Index,
});

function Index() {
  const stats = [
    { value: "14,870+", label: "students explored Kato" },
    { value: "685+", label: "units on the platform" },
    { value: "$0", label: "paid marketing" },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
        <nav className="mx-auto flex max-w-4xl items-center justify-between px-6 py-5">
          <a href="#top" className="text-sm font-medium tracking-tight">
            Adam Pouliot
          </a>
          <div className="flex items-center gap-6 text-sm text-muted-foreground">
            <a href="#work" className="hover:text-foreground">Work</a>
            <a href="#about" className="hover:text-foreground">About</a>
            <a href="#contact" className="hover:text-foreground">Contact</a>
          </div>
        </nav>
      </header>

      <main id="top" className="mx-auto max-w-4xl px-6">
        <section className="py-24 sm:py-32">
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
            Adam Pouliot
          </h1>
          <p className="mt-4 text-base text-muted-foreground sm:text-lg">
            Founder &amp; CEO, Kato Housing · Junior, University of Maryland.
          </p>
          <p className="mt-8 max-w-2xl text-base leading-relaxed text-foreground sm:text-lg">
            I build things that fix problems I&apos;ve had myself. Kato started because
            finding off-campus housing at UMD was a nightmare — now thousands of
            students use it every week.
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
            <a
              href="#contact"
              className="inline-flex items-center rounded-sm border border-border px-5 py-2.5 text-sm font-medium text-foreground hover:bg-secondary"
            >
              Get in touch
            </a>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-px overflow-hidden rounded-sm border border-border bg-border sm:grid-cols-3">
          {stats.map((s) => (
            <div key={s.label} className="bg-background p-6">
              <div className="text-2xl font-semibold tracking-tight sm:text-3xl">
                {s.value}
              </div>
              <div className="mt-2 text-sm text-muted-foreground">{s.label}</div>
            </div>
          ))}
        </section>

        <section id="work" className="py-24">
          <h2 className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Work
          </h2>
          <div className="mt-8 space-y-6">
            <article className="rounded-sm border-2 border-foreground/80 p-8">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-xl font-semibold tracking-tight">Kato Housing</h3>
                <span className="text-sm text-muted-foreground">Founder &amp; CEO</span>
              </div>
              <p className="mt-4 text-base leading-relaxed text-foreground">
                Student-focused apartment search and subletting platform for UMD and
                College Park. Bootstrapped to nearly 15,000 users with zero paid
                marketing. Partnered with the City of College Park. 685+ units and
                135+ active sublets live on the platform.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap gap-2">
                  {["PropTech", "SaaS", "College Park MD"].map((t) => (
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
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-xl font-semibold tracking-tight">Startup Shell</h3>
                <span className="text-sm text-muted-foreground">
                  Director of Partnerships
                </span>
              </div>
              <p className="mt-4 text-base leading-relaxed text-foreground">
                UMD&apos;s student-run startup incubator. Manage alumni, donor, and
                corporate sponsor relationships for a community with $2B+ in
                collective portfolio value.
              </p>
            </article>
          </div>
        </section>

        <section id="about" className="border-t border-border py-24">
          <h2 className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
            About
          </h2>
          <p className="mt-8 max-w-2xl text-base leading-relaxed text-foreground sm:text-lg">
            I&apos;m a junior at UMD studying Quantitative Economics and Business.
            Before Kato I built a UV fire detection system that won a national
            engineering competition and led to patents, and a rocket airbrake
            system that qualified for nationals. I&apos;m drawn to hard problems with
            a clear user at the center. Currently interning in project analytics
            at Whiting-Turner while running Kato full-time.
          </p>
        </section>
      </main>

      <footer id="contact" className="border-t border-border">
        <div className="mx-auto max-w-4xl px-6 py-10">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
            <a
              href="mailto:adampouliot54@gmail.com"
              className="text-foreground underline-offset-4 hover:underline"
            >
              adampouliot54@gmail.com
            </a>
            <a
              href="https://linkedin.com/in/-adam-pouliot/"
              target="_blank"
              rel="noreferrer"
              className="text-foreground underline-offset-4 hover:underline"
            >
              LinkedIn
            </a>
            <a
              href="https://katohousing.org"
              target="_blank"
              rel="noreferrer"
              className="text-foreground underline-offset-4 hover:underline"
            >
              katohousing.org
            </a>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            © {new Date().getFullYear()} Adam Pouliot
          </p>
        </div>
      </footer>
    </div>
  );
}
