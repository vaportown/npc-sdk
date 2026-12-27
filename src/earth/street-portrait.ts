// Copyright 2026 XTE Industries LLC
// SPDX-License-Identifier: FSL-1.1-MIT

import type { Link } from "../figure/maker";
import type { Garment } from "../wear/outfit";
import { character, composeOutfit, personaOf, population, type EnvironmentContext, type Human, type OutfitPlan, type Persona } from "../sdk";
import { eyes } from "../vendor/world/look";
import { look } from "./pedestrian";
import type { WearableSpec } from "./wearables";

// An adult from a fixed global slot. Crossing a district boundary changes
// the street population, never the person at the controls.
export const explorerSeed = 0;
export const explorer = population(0x45525448).human(79, look(explorerSeed), true);

const colour = (rgb: number) => "#" + rgb.toString(16).padStart(6, "0");

// In the SDK's style order. Lengths in centimetres, from forehead to nape.
const cuts: Link["looks"][] = [
  {
    worn: "high ponytail", parting: "soft", "front length": 38, "top length": 43,
    "side length": 40, "back length": 41, "nape length": 42, "volume on top": 4,
    "wave length": 9, "wave width": 7, flyaways: 22,
  },
  { "front length": 3, "top length": 4, "side length": 1, "back length": 1.5 },
  { coil: 90, "wave length": 1.1, "front length": 9, "top length": 10, "side length": 6, "back length": 7 },
  { parting: "line", "front length": 25, "top length": 27, "side length": 17, "back length": 15 },
  { worn: "low bun", "front length": 36, "top length": 40, "side length": 32, "back length": 32 },
  { parting: "soft", "front length": 9, "top length": 10, "side length": 3, "back length": 4 },
  { "front length": 0.25, "top length": 0.25, "side length": 0.18, "back length": 0.18 },
  { worn: "two braids", "front length": 38, "top length": 38, "side length": 32, "back length": 34 },
  { worn: "locs", "front length": 15, "top length": 18, "side length": 10, "back length": 13 },
];

// Filter out headwear/scarf/tinted-glasses entries handled by the 3D wearable attachment
// so Studio's garment tailor receives only garments it sews cleanly.
function studioSewableWears(wears: readonly Garment[]): Garment[] {
  return wears.filter((g) => {
    if (g.kind === "hat" || g.kind === "scarf") return false;
    if (g.kind === "glasses" && (g.lens === "tinted" || g.style === "goggles" || g.style === "sunglasses")) return false;
    return true;
  });
}

export interface StudioStreetBundle {
  readonly link: Link;
  readonly persona: Persona;
  readonly outfit?: OutfitPlan;
  readonly wearables?: WearableSpec;
  readonly accessories?: WearableSpec;
}

// Expand the same resident that owns the game rig. Studio measures the
// body in centimetres, facial features in millimetres and mass in kg.
// When `env` is supplied, dresses the avatar in full weather-, locale-, biome-,
// activity-, and personality-appropriate Studio fashion.
export function streetPortrait(h: Human, env?: EnvironmentContext): Link {
  return streetPortraitBundle(h, env).link;
}

export function streetPortraitBundle(h: Human, env?: EnvironmentContext): StudioStreetBundle {
  if (h.age < 18) throw RangeError("Studio street portraits require an adult");
  const { shape, colors } = character(h);
  const build = h.rig % 2;
  const beard = h.beard === 2 ? 9 : h.beard === 1 ? 1 : 0;
  const shirt = colour(h.shirt);
  const jeans: Garment = { kind: "trousers", style: "jeans", colors: { main: colour(h.trousers) } };
  const tee: Garment = { kind: "top", style: "T-shirt", colors: { main: h.jacket ? "#e7e4de" : shirt } };

  let wears: Garment[];
  let outfitPlan: OutfitPlan | undefined;
  let wearables: WearableSpec | undefined;
  const p = personaOf(h, env?.location);

  if (env) {
    outfitPlan = composeOutfit(p, env, { glasses: h.glasses });
    wears = studioSewableWears(outfitPlan.wears);
    if (!wears.length) wears = [jeans, tee, { kind: "shoes", style: "sneakers", colors: { main: "#e9e6dd" } }];
    wearables = {
      headwear: outfitPlan.crowd.headwear,
      headwearColor: outfitPlan.crowd.headwearColor,
      scarf: outfitPlan.crowd.scarf,
      sunglasses: outfitPlan.crowd.sunglasses,
      goggles: outfitPlan.crowd.goggles,
    };
  } else {
    const clothes: Garment[] = h.jacket
      // Tuck the base layer in so it cannot show through the jacket hem.
      ? [tee, jeans, { kind: "jacket", style: "track jacket", open: 1.4, colors: { main: shirt } }]
      : [jeans, tee];
    wears = [
      ...clothes,
      { kind: "shoes", style: "sneakers", colors: { main: "#e9e6dd" } },
      ...(h.glasses ? [{ kind: "glasses" as const, style: "square glasses" }] : []),
    ];
  }

  // Fit-leaning athletic mass and shoulder taper in Studio centimetres & kg.
  const fit = h.fitness ?? 0.74;
  const bmi = 17.8 + 8.6 * h.build + 1.9 * build - (fit - 0.7) * 1.1;

  const link: Link = {
    seed: h.seed,
    sizes: {
      build,
      age: h.age,
      height: 100 * h.height,
      weight: bmi * h.height ** 2,
      shoulders: (36.5 + 5.2 * build + (fit - 0.65) * 1.4) * h.width,
      faceHeight: 112 + 7 * build + [0, -4, 3, 1][shape.face]!,
      jawWidth: 94 + 9 * build + 3 * shape.jaw,
      noseWidth: 33 + 3 * build + 2 * shape.nose,
      mouthWidth: 47 + 3 * build + 2 * shape.mouth,
    },
    looks: {
      ...cuts[h.hairStyle],
      "skin color": colour(h.skin),
      "hair color": colour(h.hair),
      "hair tip color": colour(h.hair),
      "eyebrow color": colour(h.hair),
      "resting smile": 40,
      freckles: h.seed % 12,
      "iris color": eyes[colors.eyes]![1],
      "chin length": beard,
      "cheek length": beard,
      "mustache length": h.beard === 3 ? 6 : beard,
    },
    wears,
  };
  return { link, persona: p, outfit: outfitPlan, wearables, accessories: wearables };
}
