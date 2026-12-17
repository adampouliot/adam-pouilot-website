import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import type { CSSProperties, ReactNode } from "react";
import { looks } from "@/print/looks";

import appCss from "../styles.css?url";

/** For search engines and link previews. */
const ABOUT =
  "Co-founder of Kato, Director of Partnerships at Startup Shell, and a senior at Maryland who builds rockets.";

/** A sheet with nothing on it but type. */
function PlainSheet({ word, children }: { word: string; children: ReactNode }) {
  const { paper, ink, spot } = looks.plain;
  return (
    <main className="stage h-dvh">
      <div
        data-on=""
        className="sheet flex h-full flex-col justify-end px-5 pb-5 sm:px-8 sm:pb-6"
        style={{ "--paper": paper, "--ink": ink, "--spot": spot } as CSSProperties}
      >
        <p className="say" data-on="">
          {children}
        </p>
        <h1 className="word" style={{ "--letters": word.length } as CSSProperties}>
          {word}
        </h1>
      </div>
    </main>
  );
}

function NotFoundComponent() {
  return (
    <PlainSheet word="Not here">
      There&apos;s no page at this address.{" "}
      <Link to="/" className="go">
        Go to the front page
      </Link>
      .
    </PlainSheet>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  return (
    <PlainSheet word="Oops">
      Something broke and this page didn&apos;t load.{" "}
      <button
        type="button"
        className="go"
        onClick={() => {
          router.invalidate();
          reset();
        }}
      >
        Try again
      </button>{" "}
      or{" "}
      <a href="/" className="go">
        go to the front page
      </a>
      .
    </PlainSheet>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Adam Pouliot" },
      {
        name: "description",
        content: ABOUT,
      },
      { name: "theme-color", content: looks.plain.paper },
      { name: "author", content: "Adam Pouliot" },
      { property: "og:title", content: "Adam Pouliot" },
      {
        property: "og:description",
        content: ABOUT,
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [
      // With the page, so that the name doesn't change its shape after it is there.
      ...["dela-gothic-one", "hanken-grotesk"].map((font) => ({
        rel: "preload",
        as: "font",
        type: "font/woff2",
        href: `/fonts/${font}.woff2`,
        crossOrigin: "anonymous" as const,
      })),
      {
        rel: "icon",
        type: "image/png",
        href: "/favicon.png",
      },
      {
        rel: "stylesheet",
        href: appCss,
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Outlet />
    </QueryClientProvider>
  );
}
