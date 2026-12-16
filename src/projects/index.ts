import type { Project } from "@/components/model/types";
import { l2Rocket } from "./l2-rocket";
import { l1Rocket } from "./l1-rocket";
import { tarc2022 } from "./tarc-2022";
import { airbrake } from "./abs";
import { turbofan } from "./turbofan";
import { blazeblock } from "./blazeblock";
import { blazeblockV2 } from "./blazeblock-v2";
import { blazeblockSite } from "./blazeblock-site";

/** Every project with a 3D walkthrough, by slug. */
export const projects: Record<string, Project> = Object.fromEntries(
  [l2Rocket, l1Rocket, tarc2022, airbrake, turbofan, blazeblock, blazeblockV2, blazeblockSite].map((p) => [p.slug, p]),
);
