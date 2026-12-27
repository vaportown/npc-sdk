// Copyright 2026 XTE Industries LLC
// SPDX-License-Identifier: MIT
// Weather, locale, biome, activity, age, and personality-aware wardrobe composer.
// Outputs both full Studio Garment[] arrays and compact instanced crowd descriptors.

import type { Garment } from "../wear/outfit";
import type { ActivitySpec, Biome, WardrobePreset } from "./activities";
import { activityById } from "./activities";
import type { Persona } from "./identity";
import type { Location } from "./regions";

export interface EnvironmentContext {
  /** Ambient air temperature in °C. */
  readonly temperatureC?: number;
  /** Live rain intensity, 0..1. */
  readonly rain?: number;
  /** Snow cover or active snowfall intensity, 0..1. */
  readonly snow?: number;
  /** Wind speed in m/s. */
  readonly windMps?: number;
  /** Sun intensity / clear daylight, 0..1. */
  readonly sun?: number;
  /** Local biome. */
  readonly biome?: Biome;
  /** Active activity ID from src/sdk/activities.ts. */
  readonly activity?: string;
  /** Local hour 0..24. */
  readonly hour?: number;
  /** Month 1..12. */
  readonly month?: number;
  /** Geographic location for regional fashion accents. */
  readonly location?: Location;
}

export type HeadwearProp = "none" | "beanie" | "cap" | "sun_hat" | "ski_helmet" | "bike_helmet" | "hard_hat";

export interface CrowdDress {
  /** Preferred baked crowd rig archetype (0..7). */
  readonly rig: number;
  /** Primary top/outerwear 24-bit sRGB color. */
  readonly coat: number;
  /** Primary lower garment 24-bit sRGB color. */
  readonly pants: number;
  /** Optional 3D headwear prop on the crowd/Studio figure. */
  readonly headwear: HeadwearProp;
  readonly headwearColor: number;
  /** Optional scarf accent around the neck in cold/snow weather. */
  readonly scarf?: number;
  /** Whether the person should carry an umbrella in rain. */
  readonly umbrella: boolean;
  /** Whether they wear a raincoat / hooded shell in rain. */
  readonly raincoat: boolean;
  /** Whether they wear tinted sunglasses. */
  readonly sunglasses: boolean;
  /** Whether they wear alpine goggles. */
  readonly goggles: boolean;
  /** Thermal tier selected by the composer. */
  readonly tier: "snow" | "cold" | "rain" | "cool" | "mild" | "warm" | "beach" | "sport" | "work";
}

export interface OutfitPlan {
  readonly wears: readonly Garment[];
  readonly crowd: CrowdDress;
  readonly summary: string;
}

function mix(seed: number): number {
  seed = Math.imul(seed ^ (seed >>> 16), 0x7feb352d);
  seed = Math.imul(seed ^ (seed >>> 15), 0x846ca68b);
  return (seed ^ (seed >>> 16)) >>> 0;
}

const draw = (seed: number, ch: number) =>
  mix(seed + Math.imul(ch, 0x9e3779b9)) / 4294967296;

const pick = <T>(list: readonly T[], seed: number, ch: number): T =>
  list[Math.floor(draw(seed, ch) * list.length)]!;

const hexToInt = (hex: string) => parseInt(hex.slice(1), 16);

// Curated fashion palettes tuned for natural outdoor PBR readability.
const palettes = {
  urbanNeutral: ["#1d2026", "#2b303a", "#3e434d", "#eae5dc", "#d6cfc2", "#8e867a", "#5a534a", "#202b40"],
  warmSummer: ["#f2ece1", "#e86452", "#f0a943", "#1a8f96", "#447dc4", "#e37b97", "#79a86b", "#f4d36b", "#d95d39", "#ffffff"],
  tropicalBeach: ["#ff6b57", "#19a8ad", "#f7be38", "#f6efe4", "#28589c", "#ef7a9e", "#2d936c", "#1b1e24", "#e65038", "#8ecae6"],
  rainShell: ["#eab92a", "#1e3a5f", "#3e5f4d", "#c84b39", "#242830", "#2f6f8f", "#c8ab7c", "#7c303e"],
  alpineSnow: ["#c9342c", "#1e4d8c", "#f0a828", "#ecebe4", "#21262e", "#1d706a", "#7f365c", "#d96432", "#475842"],
  athletic: ["#1f2a44", "#c83e3b", "#177d78", "#26282e", "#eae8e2", "#e88b35", "#3566a8", "#5f7d58", "#7d4f8c"],
  denimBottoms: ["#446494", "#32496b", "#7c9ab8", "#23252b", "#393c45", "#b7a17c", "#595f4a", "#eae4d8"],
  winterBottoms: ["#1e2026", "#252f42", "#353840", "#454a3d", "#4a382c", "#1f2b38"],
  workSafety: ["#d7ff3e", "#f28c28", "#e8b923"],
  earthWork: ["#5c6148", "#6d5239", "#486488", "#8c7658", "#3b424c"],
  hairMatchShoes: ["#ece9e1", "#22242a", "#4a3428", "#7b5336", "#2a3548", "#c9b59a"],
} as const;

type RegionFlavor = "south_asia" | "mena" | "tropical_island" | "east_asia" | "europe_metro" | "alpine" | "coastal_warm" | "global";

function regionFlavor(location?: Location): RegionFlavor {
  const c = location?.country?.toUpperCase() ?? "";
  if (["IN", "PK", "BD", "LK", "NP"].includes(c)) return "south_asia";
  if (["AE", "SA", "QA", "KW", "OM", "BH", "EG", "MA", "JO", "TN"].includes(c)) return "mena";
  if (["PR", "BR", "JM", "BS", "BB", "DO", "CU", "CR", "TH", "ID", "PH", "MV", "FJ", "PF"].includes(c)) return "tropical_island";
  if (["JP", "KR", "CN", "TW", "HK", "SG"].includes(c)) return "east_asia";
  if (["CH", "AT", "NO", "IS", "SE", "FI"].includes(c)) return "alpine";
  if (["FR", "IT", "GB", "DE", "NL", "ES", "PT", "BE"].includes(c)) return "europe_metro";
  if (location && Math.abs(location.lat) < 28) return "coastal_warm";
  return "global";
}

function defaultTempFor(env: EnvironmentContext): number {
  if (env.temperatureC !== undefined && Number.isFinite(env.temperatureC)) return env.temperatureC;
  if (env.biome === "alpine_snow") return -4;
  if (env.biome === "beach") return 27;
  if (env.biome === "desert") return 31;
  const lat = Math.abs(env.location?.lat ?? 36);
  return Math.round(30 - lat * 0.44);
}

function choosePalette(p: Persona, env: EnvironmentContext, tier: CrowdDress["tier"], seed: number): string {
  if (tier === "snow") return pick(palettes.alpineSnow, seed, 101);
  if (tier === "rain") return pick(palettes.rainShell, seed, 102);
  if (tier === "beach") return pick(palettes.tropicalBeach, seed, 103);
  if (tier === "sport") return pick(palettes.athletic, seed, 104);
  if (tier === "work") return pick(palettes.workSafety, seed, 105);
  if (p.behavior.fashion === "minimalist" || p.behavior.fashion === "smart-casual") {
    return draw(seed, 106) < 0.72 ? pick(palettes.urbanNeutral, seed, 107) : pick(palettes.warmSummer, seed, 108);
  }
  if (tier === "warm") return pick(palettes.warmSummer, seed, 109);
  if (p.behavior.fashion === "alpine") return pick(palettes.alpineSnow, seed, 110);
  if (p.behavior.fashion === "athletic") return pick(palettes.athletic, seed, 111);
  return draw(seed, 112) < 0.45 ? pick(palettes.urbanNeutral, seed, 113) : pick(palettes.warmSummer, seed, 114);
}

/**
 * Compose a complete, layered, weather-, locale-, biome-, activity-, and personality-appropriate
 * outfit for both full Studio characters and the instanced Earth crowd.
 */
export function composeOutfit(
  p: Persona,
  env: EnvironmentContext = {},
  options: { glasses?: boolean; baseTopHex?: string; baseBottomHex?: string } = {},
): OutfitPlan {
  const seed = mix(p.seed ^ 0x57454152);
  const fem = p.presentation === "feminine";
  const adult = p.age >= 18;
  const temp = defaultTempFor(env);
  const rain = Math.max(0, env.rain ?? 0);
  const snow = Math.max(0, env.snow ?? 0);
  const wind = Math.max(0, env.windMps ?? 2);
  const sun = env.sun ?? (rain > 0.1 ? 0.15 : 0.75);
  const biome: Biome = env.biome ?? (snow > 0.25 ? "alpine_snow" : "urban");
  const act: ActivitySpec | undefined = env.activity ? activityById[env.activity] : undefined;
  const flavor = regionFlavor(env.location);
  const preset: WardrobePreset | undefined = act?.wardrobe;

  const isSnow =
    preset === "alpine_ski" ||
    biome === "alpine_snow" ||
    snow >= 0.12 ||
    temp <= 1.5;
  const isRain = !isSnow && (preset === "rain_shell" || rain >= 0.08);
  const isWork = preset === "workwear_safety" || preset === "workwear_farm";
  const isSport =
    !isSnow &&
    (preset === "athletic_run" ||
      preset === "court_sport" ||
      preset === "field_sport" ||
      preset === "yoga_studio" ||
      preset === "cycling_kit" ||
      preset === "alpine_hike");
  const isBeach =
    !isSnow &&
    !isRain &&
    (preset === "beach_swim" ||
      preset === "watersport_warm" ||
      preset === "watersport_wetsuit" ||
      (biome === "beach" && temp >= 20));
  const isCold = !isSnow && !isRain && temp <= 11;
  const isCool = !isSnow && !isRain && !isCold && temp <= 18;
  const isHot = !isSnow && !isRain && !isBeach && (temp >= 25 || (temp >= 22 && flavor === "tropical_island"));

  const tier: CrowdDress["tier"] = isSnow
    ? "snow"
    : isWork
      ? "work"
      : isRain
        ? "rain"
        : isBeach
          ? "beach"
          : isSport
            ? "sport"
            : isCold
              ? "cold"
              : isCool
                ? "cool"
                : isHot
                  ? "warm"
                  : "mild";

  const mainHex = options.baseTopHex ?? choosePalette(p, env, tier, seed);
  const bottomHex =
    options.baseBottomHex ??
    (isSnow
      ? pick(palettes.winterBottoms, seed, 120)
      : isSport
        ? pick(["#1d1f26", "#253147", "#343740", "#495448"], seed, 121)
        : pick(palettes.denimBottoms, seed, 122));
  const accentHex = pick(palettes.warmSummer, seed, 123);
  const shoeHex = pick(palettes.hairMatchShoes, seed, 124);
  const wears: Garment[] = [];
  const tags: string[] = [];

  let headwear: HeadwearProp = "none";
  let headwearColor = hexToInt(pick(palettes.urbanNeutral, seed, 125));
  let scarf: number | undefined;
  let sunglasses = false;
  let goggles = false;
  let raincoat = false;
  let umbrella = false;

  // Rig index mapping into 8 calibrated crowd archetypes:
  // 0,6 = fem cool/jacket | 1,3 = masc cool/jacket
  // 2 = fem mild/casual   | 5 = masc mild/casual
  // 4 = fem warm/active   | 7 = masc warm/active
  let rig = fem ? 2 : 5;

  if (isSnow) {
    rig = fem ? 0 : 1;
    const alpineSport = preset === "alpine_ski";
    const baseLayer: Garment = { kind: "top", style: "base layer", colors: { main: "#23262e" } };
    const mid: Garment =
      draw(seed, 130) < 0.52
        ? { kind: "sweater", style: "chunky sweater", colors: { main: accentHex } }
        : { kind: "sweater", style: "turtleneck", colors: { main: "#eae4d8" } };
    const bottoms: Garment = {
      kind: "trousers",
      style: alpineSport ? "track pants" : draw(seed, 131) < 0.5 ? "cargo trousers" : "jeans",
      colors: { main: bottomHex },
    };
    const outer: Garment = alpineSport
      ? { kind: "coat", style: "parka", open: 0, colors: { main: mainHex } }
      : draw(seed, 132) < 0.55
        ? { kind: "coat", style: "parka", open: 0, colors: { main: mainHex } }
        : { kind: "coat", style: "overcoat", open: 0, colors: { main: mainHex } };
    wears.push(baseLayer, bottoms, mid, outer, { kind: "boots", style: "snow boots", colors: { main: "#2c2420" } });
    headwear = alpineSport ? "ski_helmet" : draw(seed, 133) < 0.78 ? "beanie" : "none";
    headwearColor = hexToInt(alpineSport ? pick(["#1b1d22", "#e8e6df", mainHex], seed, 134) : pick(palettes.alpineSnow, seed, 135));
    scarf = hexToInt(pick(palettes.alpineSnow, seed, 136));
    goggles = alpineSport || (snow > 0.35 && draw(seed, 137) < 0.35);
    if (headwear === "beanie") wears.push({ kind: "hat", style: "beanie", colors: { main: "#" + headwearColor.toString(16).padStart(6, "0") } });
    if (headwear === "ski_helmet") wears.push({ kind: "hat", style: "helmet", colors: { main: "#" + headwearColor.toString(16).padStart(6, "0") } });
    wears.push({ kind: "scarf", style: alpineSport ? "neck warmer" : "scarf", colors: { main: "#" + scarf.toString(16).padStart(6, "0") } });
    if (goggles) wears.push({ kind: "glasses", style: "goggles", lens: "tinted", colors: { main: "#1d1f24", lenses: "#e67e22" } });
    tags.push(alpineSport ? "alpine ski shell, snow boots, helmet, goggles" : "insulated winter parka, chunky knit, snow boots, beanie & scarf");
  } else if (isWork) {
    rig = fem ? 6 : 3;
    const safety = preset === "workwear_safety";
    wears.push(
      { kind: "trousers", style: "cargo trousers", colors: { main: safety ? "#2e3440" : pick(palettes.earthWork, seed, 140) } },
      { kind: "shirt", style: safety ? "flannel shirt" : "denim shirt", colors: { main: safety ? "#3a4556" : "#5e7898" } },
      ...(safety ? [{ kind: "jacket" as const, style: "windbreaker", colors: { main: "#d7ff3e" } }] : []),
      { kind: "boots", style: "lace-up boots", colors: { main: "#5e3d28" } },
    );
    headwear = safety ? "hard_hat" : draw(seed, 141) < 0.65 ? "sun_hat" : "cap";
    headwearColor = safety ? 0xffc636 : 0xc9ae7a;
    wears.push({
      kind: "hat",
      style: headwear === "hard_hat" ? "helmet" : headwear === "sun_hat" ? "sun hat" : "cap",
      colors: { main: "#" + headwearColor.toString(16).padStart(6, "0") },
    });
    tags.push(safety ? "high-vis shell, cargo trousers, work boots, hard hat" : "work shirt, cargo trousers, sturdy boots");
  } else if (isRain) {
    rig = fem ? 6 : 3;
    raincoat = true;
    umbrella = draw(seed, 145) < Math.min(0.86, 0.25 + rain * 0.65) * p.behavior.umbrellaPreference;
    const coatStyle = draw(seed, 146) < 0.56 ? "raincoat" : draw(seed, 147) < 0.8 ? "trench coat" : "windbreaker";
    const baseTop: Garment = { kind: "top", style: "long-sleeved T-shirt", colors: { main: "#ebe8e1" } };
    const trousers: Garment = { kind: "trousers", style: "jeans", colors: { main: bottomHex } };
    const outer: Garment =
      coatStyle === "windbreaker"
        ? { kind: "jacket", style: "windbreaker", open: 0, colors: { main: mainHex } }
        : { kind: "coat", style: coatStyle, open: 0, colors: { main: mainHex } };
    wears.push(
      baseTop,
      trousers,
      outer,
      { kind: "boots", style: coatStyle === "raincoat" ? "rain boots" : "chelsea boots", colors: { main: coatStyle === "raincoat" ? mainHex : "#25211e" } },
    );
    tags.push(umbrella ? `${coatStyle}, boots, and umbrella` : `hooded ${coatStyle} and boots`);
  } else if (isBeach) {
    rig = fem ? 4 : 7;
    const wetsuit = (preset === "watersport_wetsuit" && temp < 22) || (temp < 19 && biome === "water");
    if (wetsuit) {
      wears.push(
        { kind: "jumpsuit", style: "wetsuit", colors: { main: "#191c22" } },
      );
      tags.push("full wetsuit");
    } else if (adult) {
      const styleRoll = draw(seed, 150);
      if (fem) {
        if (styleRoll < 0.44) {
          wears.push(
            { kind: "briefs", style: "bikini bottoms", colors: { main: mainHex } },
            { kind: "bra", style: "bikini top", colors: { main: mainHex } },
            ...(draw(seed, 151) < 0.35 ? [{ kind: "skirt" as const, style: "sarong", colors: { main: accentHex } }] : []),
          );
          tags.push("bikini swimwear");
        } else if (styleRoll < 0.72) {
          wears.push(
            { kind: "shorts", style: "denim shorts", colors: { main: "#7c99b8" } },
            { kind: "top", style: "crop top", colors: { main: mainHex } },
          );
          tags.push("crop top and denim shorts");
        } else {
          wears.push(
            { kind: "dress", style: draw(seed, 152) < 0.55 ? "summer dress" : "slip dress", colors: { main: mainHex } },
          );
          tags.push("breezy beach dress");
        }
        wears.push({ kind: "sandals", style: draw(seed, 153) < 0.6 ? "flip-flops" : "sandals", colors: { main: "#4a3428" } });
      } else {
        if (styleRoll < 0.56) {
          wears.push(
            { kind: "shorts", style: "swim trunks", colors: { main: mainHex } },
            { kind: "top", style: "tank top", colors: { main: draw(seed, 154) < 0.5 ? "#f5f1e8" : accentHex } },
          );
          tags.push("tank top and swim trunks");
        } else {
          wears.push(
            { kind: "shorts", style: "shorts", colors: { main: "#b7a17c" } },
            { kind: "shirt", style: "Hawaiian shirt", colors: { main: mainHex } },
          );
          tags.push("Hawaiian shirt and shorts");
        }
        wears.push({ kind: "sandals", style: draw(seed, 155) < 0.65 ? "flip-flops" : "slides", colors: { main: "#2c2826" } });
      }
      sunglasses = sun > 0.35 && draw(seed, 156) < 0.68;
      if (sun > 0.45 && draw(seed, 157) < 0.38) {
        headwear = fem ? "sun_hat" : "cap";
        headwearColor = fem ? 0xd9c08a : hexToInt(accentHex);
        wears.push({ kind: "hat", style: fem ? "sun hat" : "cap", colors: { main: "#" + headwearColor.toString(16).padStart(6, "0") } });
      }
      if (fem && draw(seed, 158) < 0.45) wears.push({ kind: "jewelry", style: "anklet" });
    } else {
      // Youth beach play clothes (never adult swimwear).
      wears.push(
        { kind: "shorts", style: "shorts", colors: { main: mainHex } },
        { kind: "top", style: "T-shirt", colors: { main: "#f5f2ea" } },
        { kind: "sandals", style: "slides", colors: { main: "#2a3548" } },
      );
      tags.push("T-shirt, shorts, and slides");
    }
  } else if (isSport) {
    rig = fem ? 4 : 7;
    if (preset === "alpine_hike") {
      wears.push(
        temp > 21
          ? { kind: "shorts", style: "shorts", colors: { main: "#545b46" } }
          : { kind: "trousers", style: "cargo trousers", colors: { main: "#545b46" } },
        { kind: "top", style: temp < 14 ? "long-sleeved T-shirt" : "T-shirt", colors: { main: mainHex } },
        ...(temp < 17 || wind > 6 ? [{ kind: "jacket" as const, style: "fleece jacket", colors: { main: accentHex } }] : []),
        { kind: "boots", style: "lace-up boots", colors: { main: "#6d4830" } },
      );
      if (sun > 0.4 && draw(seed, 160) < 0.45) {
        headwear = "cap";
        headwearColor = hexToInt("#4b5240");
        wears.push({ kind: "hat", style: "cap", colors: { main: "#4b5240" } });
      }
      tags.push("hiking pack layers and trail boots");
    } else if (preset === "yoga_studio") {
      if (fem && adult) {
        wears.push(
          { kind: "trousers", style: "joggers", colors: { main: bottomHex } },
          { kind: "bra", style: "sports bra", colors: { main: mainHex } },
        );
      } else {
        wears.push(
          { kind: "shorts", style: "gym shorts", colors: { main: bottomHex } },
          { kind: "top", style: "tank top", colors: { main: mainHex } },
        );
      }
      wears.push({ kind: "shoes", style: "sneakers", colors: { main: "#ece9e1" } });
      tags.push("athletic studio kit");
    } else if (preset === "cycling_kit") {
      wears.push(
        { kind: "shorts", style: "gym shorts", colors: { main: "#1b1d22" } },
        { kind: "top", style: "football shirt", colors: { main: mainHex } },
        { kind: "shoes", style: "sneakers", colors: { main: "#ece9e1" } },
      );
      headwear = "bike_helmet";
      headwearColor = hexToInt(pick(["#ecebe4", "#1b1d22", mainHex], seed, 161));
      wears.push({ kind: "hat", style: "helmet", colors: { main: "#" + headwearColor.toString(16).padStart(6, "0") } });
      sunglasses = sun > 0.35;
      tags.push("cycling jersey, shorts, helmet");
    } else {
      const jersey = preset === "field_sport" || preset === "court_sport";
      wears.push(
        { kind: "shorts", style: "gym shorts", colors: { main: bottomHex } },
        {
          kind: "top",
          style: fem && adult && temp > 22 && draw(seed, 162) < 0.4
            ? "crop top"
            : jersey
              ? "football shirt"
              : "tank top",
          colors: { main: mainHex },
        },
        { kind: "shoes", style: "sneakers", colors: { main: "#f2f0e8" } },
      );
      if (sun > 0.45 && draw(seed, 163) < 0.32) {
        headwear = "cap";
        headwearColor = hexToInt(mainHex);
        wears.push({ kind: "hat", style: "cap", colors: { main: mainHex } });
      }
      tags.push("sportswear and trainers");
    }
  } else if (isCold) {
    rig = fem ? (draw(seed, 165) < 0.5 ? 0 : 6) : draw(seed, 165) < 0.5 ? 1 : 3;
    const coatRoll = draw(seed, 166);
    wears.push(
      { kind: "top", style: "long-sleeved T-shirt", colors: { main: "#ece8e0" } },
      { kind: "trousers", style: draw(seed, 167) < 0.55 ? "jeans" : "trousers", colors: { main: bottomHex } },
      coatRoll < 0.35
        ? { kind: "coat", style: "overcoat", open: 1.8, colors: { main: mainHex } }
        : coatRoll < 0.65
          ? { kind: "coat", style: "peacoat", open: 0, colors: { main: mainHex } }
          : coatRoll < 0.85
            ? { kind: "jacket", style: "leather jacket", open: 1.5, colors: { main: "#1f2024" } }
            : { kind: "sweater", style: "chunky sweater", colors: { main: mainHex } },
      { kind: "boots", style: draw(seed, 168) < 0.5 ? "chelsea boots" : "lace-up boots", colors: { main: "#2c2420" } },
    );
    if (temp < 7 && draw(seed, 169) < 0.55) {
      headwear = "beanie";
      headwearColor = hexToInt(pick(palettes.alpineSnow, seed, 170));
      wears.push({ kind: "hat", style: "beanie", colors: { main: "#" + headwearColor.toString(16).padStart(6, "0") } });
    }
    if (temp < 8 && draw(seed, 171) < 0.55) {
      scarf = hexToInt(pick(palettes.warmSummer, seed, 172));
      wears.push({ kind: "scarf", style: "scarf", colors: { main: "#" + scarf.toString(16).padStart(6, "0") } });
    }
    tags.push("layered cold-weather coat and boots");
  } else if (isHot) {
    rig = fem ? 4 : 7;
    const hotRoll = draw(seed, 175);
    if (flavor === "mena" && draw(seed, 176) < 0.38) {
      wears.push(
        { kind: "robe", style: "thobe", colors: { main: "#f5f2ea" } },
        { kind: "sandals", style: "sandals", colors: { main: "#4a3428" } },
      );
      tags.push("breathable thobe and sandals");
    } else if (flavor === "south_asia" && draw(seed, 177) < 0.36) {
      wears.push(
        { kind: "trousers", style: "shalwar", colors: { main: "#f2ece0" } },
        { kind: "top", style: fem && adult ? "choli" : "T-shirt", colors: { main: mainHex } },
        { kind: "sandals", style: "sandals", colors: { main: "#5e3d28" } },
      );
      tags.push("linen regional summer attire");
    } else if (fem && adult) {
      if (hotRoll < 0.28) {
        wears.push(
          { kind: "shorts", style: "denim shorts", colors: { main: "#7997b8" } },
          { kind: "top", style: "crop top", colors: { main: mainHex } },
        );
        tags.push("crop top and denim shorts");
      } else if (hotRoll < 0.54) {
        wears.push(
          { kind: "skirt", style: "miniskirt", colors: { main: bottomHex } },
          { kind: "top", style: draw(seed, 178) < 0.5 ? "camisole" : "tank top", colors: { main: mainHex } },
        );
        tags.push("camisole and miniskirt");
      } else if (hotRoll < 0.82) {
        wears.push({ kind: "dress", style: draw(seed, 179) < 0.6 ? "summer dress" : "slip dress", colors: { main: mainHex } });
        tags.push("summer sundress");
      } else {
        wears.push(
          { kind: "shorts", style: "shorts", colors: { main: "#c4b08b" } },
          { kind: "top", style: "tank top", colors: { main: mainHex } },
        );
        tags.push("tank top and linen shorts");
      }
      wears.push({ kind: "sandals", style: draw(seed, 180) < 0.5 ? "sandals" : "slides", colors: { main: "#593d2d" } });
    } else {
      wears.push(
        { kind: "shorts", style: draw(seed, 181) < 0.5 ? "shorts" : "gym shorts", colors: { main: bottomHex } },
        hotRoll < 0.35
          ? { kind: "top", style: "tank top", colors: { main: mainHex } }
          : hotRoll < 0.72
            ? { kind: "top", style: "loose T-shirt", colors: { main: mainHex } }
            : { kind: "shirt", style: "short-sleeved shirt", colors: { main: mainHex } },
        draw(seed, 182) < 0.45
          ? { kind: "sandals", style: "slides", colors: { main: "#2b2c32" } }
          : { kind: "shoes", style: "sneakers", colors: { main: "#ece9e1" } },
      );
      tags.push("warm-weather shorts and breathable top");
    }
    sunglasses = sun > 0.35 && draw(seed, 183) < 0.58;
    if (sun > 0.45 && draw(seed, 184) < 0.25) {
      headwear = fem && draw(seed, 185) < 0.5 ? "sun_hat" : "cap";
      headwearColor = headwear === "sun_hat" ? 0xd9c08a : hexToInt(accentHex);
      wears.push({ kind: "hat", style: headwear === "sun_hat" ? "sun hat" : "cap", colors: { main: "#" + headwearColor.toString(16).padStart(6, "0") } });
    }
  } else {
    // Cool or mild everyday urban & regional fashion.
    const layered = isCool || wind > 7 || draw(seed, 190) < 0.42;
    rig = fem
      ? layered
        ? draw(seed, 191) < 0.5 ? 0 : 6
        : draw(seed, 191) < 0.5 ? 2 : 4
      : layered
        ? draw(seed, 191) < 0.5 ? 1 : 3
        : draw(seed, 191) < 0.5 ? 5 : 7;
    const stylePick = draw(seed, 192);
    if (p.behavior.fashion === "smart-casual" || (p.behavior.fashion === "classic" && stylePick < 0.38)) {
      wears.push(
        { kind: "shirt", style: "shirt", colors: { main: "#f2f1ed" } },
        { kind: "trousers", style: "suit trousers", colors: { main: bottomHex } },
        { kind: "jacket", style: "blazer", open: 2.4, colors: { main: mainHex } },
        { kind: "shoes", style: fem ? "loafers" : "dress shoes", colors: { main: "#30272a" } },
      );
      tags.push("tailored blazer, shirt, and trousers");
    } else if (fem && !layered && stylePick < 0.4) {
      wears.push(
        { kind: "dress", style: draw(seed, 193) < 0.5 ? "shirt dress" : "T-shirt dress", colors: { main: mainHex } },
        { kind: "shoes", style: "sneakers", colors: { main: "#ece9e1" } },
      );
      tags.push("casual dress and sneakers");
    } else if (layered) {
      const jacketStyle = pick(
        ["denim jacket", "leather jacket", "track jacket", "windbreaker", "fleece jacket", "cardigan", "hoodie"] as const,
        seed,
        194,
      );
      wears.push(
        { kind: "top", style: "T-shirt", colors: { main: "#edeae2" } },
        { kind: "trousers", style: pick(["jeans", "chinos", "wide trousers", "loose jeans"] as const, seed, 195), colors: { main: bottomHex } },
        jacketStyle === "cardigan" || jacketStyle === "hoodie"
          ? { kind: "sweater", style: jacketStyle, colors: { main: mainHex } }
          : { kind: "jacket", style: jacketStyle, open: 1.5, colors: { main: mainHex } },
        { kind: "shoes", style: draw(seed, 196) < 0.72 ? "sneakers" : "high-tops", colors: { main: shoeHex } },
      );
      tags.push(`${jacketStyle} and trousers`);
    } else {
      wears.push(
        { kind: "trousers", style: pick(["jeans", "chinos", "loose jeans", "joggers"] as const, seed, 197), colors: { main: bottomHex } },
        pick(
          [
            { kind: "top" as const, style: "T-shirt", colors: { main: mainHex } },
            { kind: "top" as const, style: "polo shirt", colors: { main: mainHex } },
            { kind: "shirt" as const, style: "flannel shirt", colors: { main: mainHex } },
            { kind: "sweater" as const, style: "sweatshirt", colors: { main: mainHex } },
          ],
          seed,
          198,
        ),
        { kind: "shoes", style: "sneakers", colors: { main: shoeHex } },
      );
      tags.push("casual street outfit");
    }
    sunglasses = sun > 0.55 && draw(seed, 199) < 0.24;
  }

  // Eyewear & jewelry details.
  if (!goggles) {
    if (sunglasses) {
      wears.push({
        kind: "glasses",
        style: "sunglasses",
        lens: "tinted",
        colors: { main: "#1b1b1c", lenses: "#1a1d24" },
      });
    } else if (options.glasses) {
      const frameStyle = pick(
        ["square glasses", "round glasses", "panto glasses", "rectangular glasses", "half-rim glasses"] as const,
        seed,
        201,
      );
      wears.push({ kind: "glasses", style: frameStyle, colors: { main: "#2c2420" } });
    }
  }
  if (adult && draw(seed, 202) < 0.36) {
    wears.push({ kind: "watch", style: "watch", colors: { main: "#3a2a20" } });
  }
  if (adult && draw(seed, 203) < (fem ? 0.42 : 0.14)) {
    wears.push({
      kind: "jewelry",
      style: pick(fem ? ["hoop earrings", "pendant", "necklace", "bracelet"] as const : ["necklace", "bracelet", "ring"] as const, seed, 204),
    });
  }

  // Hard youth (<18) wardrobe guard: never emit adult swimwear or cropped/revealing cuts.
  const safeWears = adult
    ? wears
    : wears
        .filter((g) => g.kind !== "bra" && g.kind !== "briefs")
        .map((g) => {
          if (g.style === "swim trunks") return { ...g, style: "shorts" as const };
          if (g.style === "crop top" || g.style === "choli" || g.style === "camisole") {
            return { ...g, kind: "top" as const, style: "T-shirt" as const };
          }
          if (g.style === "miniskirt") return { ...g, kind: "shorts" as const, style: "shorts" as const };
          if (g.style === "slip dress") return { ...g, style: "T-shirt dress" as const };
          return g;
        });

  return {
    wears: safeWears,
    crowd: {
      rig,
      coat: hexToInt(mainHex),
      pants: hexToInt(bottomHex),
      headwear,
      headwearColor,
      scarf,
      umbrella,
      raincoat,
      sunglasses,
      goggles,
      tier,
    },
    summary: tags.join(", "),
  };
}
