// Copyright 2026 XTE Industries LLC
// SPDX-License-Identifier: MIT
// Open-source runtime for synthetic casts, demographics, personalities,
// weather/locale fashion, MECE Earth activities, and organic procedural speech.
import { pants, shirts, type Character } from "../cast/world";
import { colors, tones } from "../vendor/world/look";
import { profile } from "./population";
import { locate, type Location } from "./regions";
import { baseHeight, looks, outfit } from "./rig";
import { persona, type Persona, type PersonalityTraits, type Archetype, type FashionStyle, type VoiceProfile, type BehaviorProfile } from "./identity";
import { composeOutfit, type EnvironmentContext, type OutfitPlan, type CrowdDress, type HeadwearProp } from "./wardrobe";
import { speakExchange, speakSolo, DialogueMemory, activityArcs, type SpeechContext, type Exchange } from "./dialogue";
import { activities, activityById, activityDomains, eligibleActivities, type ActivityDomain, type ActivitySpec, type Biome, type EquipmentKind, type WardrobePreset, type ActivityQuery } from "./activities";

export { locate };
export { baseHeight, looks, outfit };
export { pack, unpack, type Character } from "../cast/world";
export { persona };
export { composeOutfit };
export { speakExchange, speakSolo, DialogueMemory, activityArcs };
export { activities, activityById, activityDomains, eligibleActivities };
export type {
  Location,
  Persona,
  PersonalityTraits,
  Archetype,
  FashionStyle,
  VoiceProfile,
  BehaviorProfile,
  EnvironmentContext,
  OutfitPlan,
  CrowdDress,
  HeadwearProp,
  SpeechContext,
  Exchange,
  ActivityDomain,
  ActivitySpec,
  Biome,
  EquipmentKind,
  WardrobePreset,
  ActivityQuery,
};

// Distances are metres, pace is metres per second, width and stride are
// ratios. Colors are 24-bit sRGB so other renderers can use the same cast.
export interface Human {
  readonly seed: number;
  readonly age: number;
  readonly rig: number;
  readonly height: number;
  readonly width: number;
  readonly build: number;
  /** Athletic fitness score (0..1), leaning active and toned across ages. */
  readonly fitness: number;
  readonly pace: number;
  readonly stride: number;
  readonly skin: number;
  readonly hair: number;
  readonly shirt: number;
  readonly trousers: number;
  readonly hairStyle: number;
  readonly glasses: boolean;
  readonly beard: number;
  readonly jacket: boolean;
  readonly print: number;
}

function mix(seed: number) {
  seed = Math.imul(seed ^ (seed >>> 16), 0x7feb352d);
  seed = Math.imul(seed ^ (seed >>> 15), 0x846ca68b);
  return (seed ^ (seed >>> 16)) >>> 0;
}
const draw = (seed: number, channel: number) => mix(seed + Math.imul(channel, 0x9e3779b9)) / 4294967296;
const clamp = (lo: number, x: number, hi: number) => Math.min(hi, Math.max(lo, x));
// Truncated bell-shaped variation keeps the central forms common.
const bell = (seed: number, start: number) =>
  Math.sqrt(3) *
  (draw(seed, start) + draw(seed, start + 1) + draw(seed, start + 2) + draw(seed, start + 3) - 2);
const control = (seed: number, start: number, scale = 1) =>
  clamp(-3, Math.round(bell(seed, start) * scale), 3);
const palette = (values: readonly (readonly [string, string, ...unknown[]])[]) =>
  values.map(([, hex]) => parseInt(hex.slice(1), 16));
const skin = palette(tones),
  hair = palette(colors),
  shirtsRgb = palette(shirts),
  leggings = palette(pants);
const cuts = Array.from({ length: looks }, (_, i) => outfit(i).shape.style);
const everyday = [8, 9, 10, 11, 12, 13, 15, 16, 17, 18, 19, 7, 3, 4, 5, 0, 14, 15, 10, 13];
const denim = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 7, 1, 5, 0, 9];
const roots = [0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 4];
const pick = (list: number[], seed: number, c: number) => list[Math.floor(draw(seed, c) * list.length)]!;

/** Return the persistent persona (name, traits, calling, interests, voice, behavior) for any Human. */
export function personaOf(h: Human, location?: Location, lang?: string): Persona {
  return persona(h.seed, {
    age: h.age,
    presentation: h.rig % 2 === 0 ? "feminine" : "masculine",
    location,
    lang,
  });
}

/** Compose a complete weather/locale/activity-appropriate outfit plan for any Human. */
export function dressHuman(h: Human, env: EnvironmentContext = {}, location?: Location): OutfitPlan {
  const loc = env.location ?? location;
  const p = personaOf(h, loc);
  return composeOutfit(p, { ...env, location: loc }, { glasses: h.glasses });
}

export function population(seed: number, place?: Location | { lat: number; lon: number }) {
  const location = place && "country" in place ? place : locate(place);
  const demographics = profile(location);
  const offset = mix(seed ^ 0xf257ac89);
  const latitude = Number.isFinite(location?.lat) ? Math.abs(location!.lat) : 38;
  const hasJacket = (rig: number) => rig === 0 || rig === 1 || rig === 3 || rig === 6;

  // Consecutive slots spread out over the CDF even on a short pier.
  function baseHuman(index: number, rig: number | undefined, adult: boolean): Human {
    if (!Number.isSafeInteger(index) || index < 0 || index > 0xffffffff)
      throw new RangeError("Invalid resident index");
    if (rig !== undefined && (!Number.isInteger(rig) || rig < 0 || rig >= looks))
      throw new RangeError("Unknown human rig");
    const key = mix(index ^ mix(seed));
    const q = ((offset + Math.imul(index, 0x9e3779b9)) >>> 0) / 4294967296;
    const { age, female } = demographics.sample(q, adult);
    const warm = draw(key, 24) < clamp(0.13, (latitude - 11) * 0.013, 0.79);
    const second = draw(key, 2) < 0.5;
    const isFem = rig !== undefined ? rig % 2 === 0 : draw(key, 1) < female;
    const selected = rig ?? (isFem
      ? warm ? (second ? 0 : 6) : (second ? 2 : 4)
      : warm ? (second ? 1 : 3) : (second ? 5 : 7));
    const broad = selected % 2;
    const adultHeight = 1.632 + 0.123 * broad + 0.068 * bell(key, 3);
    const growth = clamp(0, (age - 5) / (11 + 2 * broad), 1);
    const height = clamp(
      1.16,
      1.125 +
        (adultHeight - 1.125) * growth +
        0.043 * (1 - growth) * bell(key, 3) -
        Math.max(0, age - 58) * 0.0016,
      2.06,
    );
    // Fit-leaning body distribution across ages: leaner waist and toned athletic frame,
    // while preserving natural human diversity.
    const fitness = clamp(
      0.25,
      0.74 + 0.14 * bell(key, 140) - Math.max(0, age - 58) * 0.004,
      0.98,
    );
    const build = clamp(0.08, 0.37 + 0.175 * bell(key, 7) - (fitness - 0.7) * 0.14, 0.88);
    const width = clamp(0.81, 0.84 + 0.27 * build + 0.03 * (fitness - 0.65) + 0.028 * bell(key, 11), 1.24);
    const stride = clamp(0.84, 0.96 + 0.2 * (height - 1.6) + 0.038 * bell(key, 15), 1.15);
    // Personality energy subtly influences natural walking pace.
    const energy = clamp(0.1, 0.5 + 0.34 * (draw(mix(key ^ 0x4944454e), 12) + draw(mix(key ^ 0x4944454e), 13) - 1), 0.96);
    const paceFactor = 0.94 + 0.16 * (energy - 0.5);
    const pace = clamp(
      0.76,
      (1.375 + 0.145 * bell(key, 19)) * stride * paceFactor - Math.max(0, age - 67) * 0.007,
      1.88,
    );
    const silver = draw(key, 23) < clamp(0, (age - 39) / 42, 0.88);
    return {
      seed: key,
      age,
      rig: selected,
      height,
      width,
      build,
      fitness,
      stride,
      pace,
      skin: skin[Math.floor(draw(key, 25) * skin.length)]!,
      hair: hair[silver ? 5 : pick(roots, key, 26)]!,
      hairStyle: rig !== undefined ? cuts[selected]! : Math.floor(draw(key, 27) * 9),
      glasses: draw(key, 28) < 0.087 + age * 0.0049,
      beard: age >= 18 && broad && draw(key, 29) < 0.34 ? 1 + Math.floor(draw(key, 30) * 3) : 0,
      shirt: shirtsRgb[pick(everyday, key, 31)]!,
      trousers: leggings[pick(denim, key, 32)]!,
      print: draw(key, 33) < 0.52 ? 0 : 1 + Math.floor(draw(key, 34) * 5),
      jacket: hasJacket(selected),
    };
  }

  // A trip changes clothing, while the cast determines age, presentation and identity.
  function dressed(h: Human, env: EnvironmentContext | undefined, pinned: boolean) {
    const who = personaOf(h, location);
    const outfit = composeOutfit(who, { ...env, location: env?.location ?? location }, { glasses: h.glasses });
    const rig = env && !pinned ? outfit.crowd.rig : h.rig;
    const human = rig === h.rig ? h : { ...h, rig, jacket: hasJacket(rig) };
    return { human, persona: who, outfit };
  }

  return {
    location,
    source: demographics.source,
    mix: demographics.mix,
    // A stable slot can be revisited without replaying the rest of the cast.
    human(index: number, rig?: number, adult = false, env?: EnvironmentContext): Human {
      const h = baseHuman(index, rig, adult);
      return env && rig === undefined ? dressed(h, env, false).human : h;
    },
    /** The environment location takes precedence for clothing. Identity stays with the cast. */
    resident(index: number, options: { rig?: number; adult?: boolean; env?: EnvironmentContext } = {}) {
      const h = baseHuman(index, options.rig, options.adult ?? false);
      return dressed(h, options.env, options.rig !== undefined);
    },
  };
}

// Expand only nearby residents into full native npc.ing portrait controls.
export function character(h: Human): Character {
  const model = outfit(h.rig);
  const { shape, colors, clothes } = model;
  const seed = h.seed;
  model.size = clamp(65, Math.round((h.height / baseHeight) * 100), 120);
  // Fit-leaning taper: trim waist relative to shoulders/chest.
  const fitBonus = ((h.fitness ?? 0.74) - 0.65) * 1.4;
  const mass = (h.build - 0.44) * 5.8 - fitBonus * 0.55;
  const frame = (h.width - 0.96) * 10.5 + fitBonus * 0.45;
  shape.style = h.hairStyle;
  shape.face = Math.floor(draw(seed, 35) * 4);
  shape.shoulders = clamp(-3, Math.round(frame + 0.68 * bell(seed, 36)), 3);
  shape.chest = clamp(-3, Math.round(frame + 0.65 * bell(seed, 40)), 3);
  shape.waist = clamp(-3, Math.round(mass - 0.35 + 0.48 * bell(seed, 44)), 3);
  shape.hips = clamp(-3, Math.round(0.58 * mass + 0.62 * bell(seed, 48)), 3);
  shape.thighs = clamp(-3, Math.round(0.64 * mass + 0.58 * bell(seed, 52)), 3);
  shape.arms = clamp(-3, Math.round(0.55 * mass + 0.35 * fitBonus + 0.55 * bell(seed, 56)), 3);
  shape.jaw = control(seed, 60);
  shape.nose = control(seed, 64);
  shape.mouth = clamp(-2, control(seed, 68, 0.82), 2);
  shape.brows = clamp(-2, control(seed, 72, 0.82), 2);
  model.detail = {
    cheeks: control(seed, 76),
    chin: control(seed, 80),
    eyelids: control(seed, 84, 0.8),
    bridge: control(seed, 88, 0.81),
    lips: control(seed, 92),
    browweight: control(seed, 96),
    eyespan: control(seed, 100, 0.74),
    faceLength: control(seed, 104),
    furrows: clamp(0, Math.round((h.age - 42) / 16 + bell(seed, 108) * 0.45), 3),
    hairline: control(seed, 112, 0.8),
    lift: control(seed, 116),
    wave: control(seed, 120),
    highlights: control(seed, 124, 0.8),
  };
  colors.tone = skin.indexOf(h.skin);
  colors.hair = hair.indexOf(h.hair);
  colors.eyes = Math.floor(draw(seed, 128) * 5);
  colors.beard = h.beard;
  clothes.accessory = h.glasses ? 1 : 0;
  clothes.pattern = h.print;
  clothes.shirt = shirtsRgb.indexOf(h.shirt);
  clothes.pants = leggings.indexOf(h.trousers);
  return model;
}
