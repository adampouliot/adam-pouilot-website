/** For when the server can't make a page at all, so it can't lean on anything else in the site
    but the typefaces. It looks like PlainSheet in routes/__root.tsx. */
export function renderErrorPage(): string {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Oops</title>
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>
      @font-face { font-family: "Dela Gothic One"; src: url("/fonts/dela-gothic-one.woff2") format("woff2"); }
      @font-face { font-family: "Hanken Grotesk"; src: url("/fonts/hanken-grotesk.woff2") format("woff2"); font-weight: 400 700; }
      body { margin: 0; min-height: 100vh; min-height: 100dvh; box-sizing: border-box; padding: 1.5rem 2rem; display: flex; flex-direction: column; justify-content: flex-end; background: #f3ede1; color: #1a1730; font: 500 clamp(1.1875rem, 1.7vw, 2.25rem)/1.28 "Hanken Grotesk", "Helvetica Neue", Arial, sans-serif; }
      p { margin: 0; max-width: 34ch; }
      h1 { margin: 0; font: 400 min(23vw, calc((100vw - 4rem) / 4), 26vh, 12rem)/1.16 "Dela Gothic One", "Arial Black", sans-serif; letter-spacing: -0.02em; }
      a { color: inherit; text-decoration-thickness: 2px; text-underline-offset: 0.16em; }
    </style>
  </head>
  <body>
    <p>Something broke and this page didn't load. <a href="">Try again</a> or <a href="/">go to the front page</a>.</p>
    <h1>Oops</h1>
  </body>
</html>`;
}
