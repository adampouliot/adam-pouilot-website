import type { Look } from "./types";

/* Paper and ink. One dark ink and one blank for everything; each subject has
   its own paper and one spot colour. */

const ink = "#1a1730";
const blank = "#fffaf0";

export const looks = {
  plain: { paper: "#f3ede1", ink, blank, spot: "#ff5a36" },
  kato: { paper: "#ff5c38", ink, blank, spot: "#ffd23f" },
  shell: { paper: "#f8a9c6", ink, blank, spot: "#f0382b" },
  rockets: { paper: "#8ac5f4", ink, blank, spot: "#ff5c38" },
  blazeblock: { paper: "#ffc72e", ink, blank, spot: "#ff5c38" },
  airbrake: { paper: "#62cf9b", ink, blank, spot: "#ffd23f" },
} satisfies Record<string, Look>;

/** The sheet on the home page a project belongs to, and so the paper it is printed on. */
export function sheetOf(slug: string): keyof typeof looks {
  if (slug === "abs") return "airbrake";
  if (slug.startsWith("blazeblock")) return "blazeblock";
  return "rockets";
}
