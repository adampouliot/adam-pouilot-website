import type { Project } from "@/print/types";
import { l2Rocket } from "./l2-rocket";
import { l1Rocket } from "./l1-rocket";
import { tarc2022 } from "./tarc-2022";
import { tarc2023 } from "./tarc-2023";
import { turbofan } from "./turbofan";
import { blazeblock } from "./blazeblock";
import { blazeblockSite } from "./blazeblock-site";

/** Every project with a walkthrough. */
const all = [l1Rocket, l2Rocket, tarc2022, tarc2023, blazeblock, blazeblockSite, turbofan];

export const projects: Record<string, Project> = Object.fromEntries(all.map((p) => [p.slug, p]));
