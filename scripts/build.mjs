#!/usr/bin/env node
// Copyright 2026 XTE Industries LLC
// SPDX-License-Identifier: MIT
// Builds the standalone publish-ready @npc.ing/sdk package in packages/npc-sdk/dist/.

import { build } from "esbuild";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const root = resolve(".");
const dist = resolve(root, "dist");
await mkdir(dist, { recursive: true });

// 1. Core zero-dependency browser- and Node-pure ESM bundle (no node:* imports).
const coreEntry = `
export * from "${resolve("src/sdk/index.ts")}";
export { streetPortrait, streetPortraitBundle, explorer, explorerSeed } from "${resolve("src/earth/street-portrait.ts")}";
`;

await build({
  stdin: {
    contents: coreEntry,
    resolveDir: resolve("."),
    loader: "ts",
  },
  bundle: true,
  format: "esm",
  platform: "neutral",
  mainFields: ["module", "main"],
  target: "es2022",
  outfile: resolve(dist, "index.mjs"),
  banner: {
    js: "// @npc.ing/sdk - Procedural character, persona, dialogue, wardrobe, and activity engine.\n// License: MIT AND FSL-1.1-MIT (see LICENSE.md and NOTICE.md).",
  },
});

// 2. Three.js 3D accessories adapter (keeps "three" external as optional peerDependency).
await build({
  entryPoints: [resolve("src/earth/wearables.ts")],
  bundle: true,
  format: "esm",
  platform: "neutral",
  target: "es2022",
  external: ["three"],
  outfile: resolve(dist, "wearables.mjs"),
});

// 3. Standalone zero-dependency hosted preview client.
await build({
  entryPoints: [resolve("src/client/npc.mjs")],
  bundle: true,
  format: "esm",
  platform: "neutral",
  external: ["node:*"],
  target: "es2022",
  outfile: resolve(dist, "client.mjs"),
});

// 4. Write exact TypeScript declaration files matching runtime exports.
const indexDts = `export interface Position {
  lat: number;
  lon: number;
}
export interface Location extends Position {
  country: string;
  district?: string;
}
export type Biome =
  | "urban"
  | "park"
  | "beach"
  | "water"
  | "mountain"
  | "alpine_snow"
  | "forest"
  | "rural"
  | "desert";
export type ActivityDomain =
  | "alpine_winter"
  | "mountain_wilderness"
  | "court_field_sport"
  | "fitness_mindbody"
  | "water_marine"
  | "urban_culture"
  | "work_craft_agriculture"
  | "active_mobility_play";
export type EquipmentKind =
  | "none"
  | "skis_poles"
  | "snowboard"
  | "nordic_skis"
  | "snowshoes_poles"
  | "snowmobile"
  | "sled"
  | "ice_skates"
  | "trekking_poles"
  | "climbing_gear"
  | "camping_kit"
  | "binoculars"
  | "basketball"
  | "soccer_ball"
  | "tennis_racket"
  | "volleyball"
  | "baseball_bat"
  | "cricket_bat"
  | "football_oval"
  | "golf_club"
  | "skateboard"
  | "bicycle"
  | "scooter"
  | "rollerblades"
  | "yoga_mat"
  | "boxing_gloves"
  | "jump_rope"
  | "frisbee"
  | "kite"
  | "surfboard"
  | "paddleboard"
  | "windsurf_sail"
  | "kitesurf_wing"
  | "kayak"
  | "rowing_shell"
  | "sailboat"
  | "jetski"
  | "fishing_rod"
  | "snorkel_fins"
  | "guitar"
  | "violin"
  | "easel_brush"
  | "chess_board"
  | "camera"
  | "umbrella"
  | "coffee_cup"
  | "market_bag"
  | "food_cart"
  | "hard_hat_tool"
  | "farm_tool"
  | "garden_tool"
  | "delivery_pack"
  | "dog_leash";
export type WardrobePreset =
  | "everyday"
  | "business"
  | "summer_casual"
  | "beach_swim"
  | "rain_shell"
  | "winter_street"
  | "alpine_ski"
  | "alpine_hike"
  | "athletic_run"
  | "court_sport"
  | "field_sport"
  | "yoga_studio"
  | "cycling_kit"
  | "watersport_wetsuit"
  | "watersport_warm"
  | "workwear_safety"
  | "workwear_farm"
  | "cultural_evening";
export type Archetype =
  | "warm local"
  | "playful storyteller"
  | "focused athlete"
  | "dry observer"
  | "curious explorer"
  | "calm minimalist"
  | "bold trendsetter"
  | "free-spirited wanderer"
  | "practical neighbor"
  | "lively host";
export type FashionStyle =
  | "classic"
  | "athletic"
  | "minimalist"
  | "streetwear"
  | "coastal"
  | "alpine"
  | "expressive"
  | "smart-casual";
export type HeadwearProp =
  | "none"
  | "beanie"
  | "cap"
  | "sun_hat"
  | "ski_helmet"
  | "bike_helmet"
  | "hard_hat";

export interface PersonalityTraits {
  readonly warmth: number;
  readonly energy: number;
  readonly curiosity: number;
  readonly wit: number;
  readonly poise: number;
  readonly adventurousness: number;
}
export interface VoiceProfile {
  readonly pitchHz: number;
  readonly tempo: number;
  readonly chattiness: number;
  readonly register: "warm" | "dry" | "brisk" | "curious" | "playful" | "calm";
}
export interface BehaviorProfile {
  readonly paceFactor: number;
  readonly sociability: number;
  readonly umbrellaPreference: number;
  readonly outdoorsiness: number;
  readonly lingerTendency: number;
  readonly fashion: FashionStyle;
}
export interface Persona {
  readonly seed: number;
  readonly name: string;
  readonly petName: string;
  readonly language: string;
  readonly regionKey: string;
  readonly age: number;
  readonly presentation: "feminine" | "masculine";
  readonly calling: string;
  readonly interests: readonly [string, string, string];
  readonly traits: PersonalityTraits;
  readonly archetype: Archetype;
  readonly voice: VoiceProfile;
  readonly behavior: BehaviorProfile;
}
export interface Human {
  readonly seed: number;
  readonly age: number;
  readonly rig: number;
  readonly height: number;
  readonly width: number;
  readonly build: number;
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
export interface Character {
  readonly size: number;
  readonly shape: Record<string, number>;
  readonly colors: Record<string, number>;
  readonly clothes: Record<string, number>;
  readonly detail?: Record<string, unknown>;
}
export interface EnvironmentContext {
  readonly temperatureC?: number;
  readonly rain?: number;
  readonly snow?: number;
  readonly windMps?: number;
  readonly sun?: number;
  readonly biome?: Biome;
  readonly activity?: string;
  readonly hour?: number;
  readonly month?: number;
  readonly location?: Location;
}
export interface CrowdDress {
  readonly rig: number;
  readonly coat: number;
  readonly pants: number;
  readonly headwear: HeadwearProp;
  readonly headwearColor: number;
  readonly scarf?: number;
  readonly umbrella: boolean;
  readonly raincoat: boolean;
  readonly sunglasses: boolean;
  readonly goggles: boolean;
  readonly tier: "snow" | "cold" | "rain" | "cool" | "mild" | "warm" | "beach" | "sport" | "work";
}
export interface Garment {
  readonly kind: string;
  readonly style?: string;
  readonly open?: number;
  readonly lens?: string;
  readonly colors?: Readonly<Record<string, string>>;
}
export interface OutfitPlan {
  readonly wears: readonly Garment[];
  readonly crowd: CrowdDress;
  readonly summary: string;
}
export interface ActivitySpec {
  readonly id: string;
  readonly label: string;
  readonly domain: ActivityDomain;
  readonly biomes: readonly Biome[];
  readonly equipment: EquipmentKind;
  readonly wardrobe: WardrobePreset;
  readonly minTempC?: number;
  readonly maxTempC?: number;
  readonly requiresSnow?: boolean;
  readonly maxRain?: number;
  readonly minWindMps?: number;
  readonly groupSize: readonly [number, number];
  readonly speedMps: readonly [number, number];
  readonly speechTopic: string;
  readonly adultOnly?: boolean;
}
export interface ActivityQuery {
  readonly biome?: Biome;
  readonly domain?: ActivityDomain;
  readonly temperatureC?: number;
  readonly rain?: number;
  readonly snow?: number;
  readonly windMps?: number;
  readonly hasWater?: boolean;
  readonly adult?: boolean;
}
export interface SpeechContext {
  readonly city?: string;
  readonly district?: string;
  readonly ride?: string;
  readonly food?: string;
  readonly venue?: string;
  readonly company?: string;
  readonly language?: string;
  readonly temperatureC?: number;
  readonly rain?: number;
  readonly snow?: number;
  readonly fog?: number;
  readonly windMps?: number;
  readonly night?: number;
  readonly hour?: number;
  readonly weekday?: number;
  readonly biome?: Biome;
  readonly activity?: string;
  readonly quarrel?: boolean;
  readonly puddle?: boolean;
  readonly running?: boolean;
  readonly park?: boolean;
}
export interface Exchange {
  readonly speaker: string;
  readonly partner?: string;
  readonly lines: readonly [string, string][];
  readonly motif: string;
}
export declare class DialogueMemory {
  seen(line: string, motif: string): number;
  record(line: string, motif: string): void;
}
export declare const baseHeight: number;
export declare const looks: number;
export declare function outfit(rig: number): unknown;
export declare function pack(character: Character): string;
export declare function unpack(code: string): Character;
export declare function character(h: Human): Character;
export declare function locate(p?: Position): Location | undefined;
export declare function persona(
  seed: number,
  options?: { age?: number; presentation?: "feminine" | "masculine"; location?: Location; lang?: string },
): Persona;
export declare function personaOf(h: Human, location?: Location, lang?: string): Persona;
export declare function composeOutfit(
  person: Persona,
  env?: EnvironmentContext,
  options?: { glasses?: boolean; baseTopHex?: string; baseBottomHex?: string },
): OutfitPlan;
export declare function dressHuman(h: Human, env?: EnvironmentContext, location?: Location): OutfitPlan;
export declare function speakExchange(
  speaker: Persona,
  partner: Persona | undefined,
  round: number,
  ctx?: SpeechContext,
  memory?: DialogueMemory,
): Exchange;
export declare function speakSolo(
  speaker: Persona,
  round: number,
  ctx?: SpeechContext,
  memory?: DialogueMemory,
): string;
export declare const activityArcs: Readonly<Record<string, readonly string[]>>;
export declare function population(
  seed: number,
  place?: Location | Position,
): {
  readonly location?: Location;
  readonly source: string;
  readonly mix: unknown;
  human(index: number, rig?: number, adult?: boolean, env?: EnvironmentContext): Human;
  resident(
    index: number,
    options?: { rig?: number; adult?: boolean; env?: EnvironmentContext },
  ): { human: Human; persona: Persona; outfit: OutfitPlan };
};
export declare const explorerSeed: number;
export declare const explorer: Human;
export declare function streetPortrait(human: Human, env?: EnvironmentContext): Record<string, unknown>;
export declare function streetPortraitBundle(
  human: Human,
  env?: EnvironmentContext,
): {
  link: Record<string, unknown>;
  persona: Persona;
  outfit?: OutfitPlan;
  wearables?: {
    headwear: HeadwearProp;
    headwearColor: number;
    sunglasses: boolean;
    goggles: boolean;
    scarf?: number;
  };
  accessories?: {
    headwear: HeadwearProp;
    headwearColor: number;
    sunglasses: boolean;
    goggles: boolean;
    scarf?: number;
  };
};
export declare const activities: readonly ActivitySpec[];
export declare const activityById: Readonly<Record<string, ActivitySpec>>;
export declare const activityDomains: Readonly<Record<ActivityDomain, { readonly title: string; readonly summary: string }>>;
export declare function eligibleActivities(query: ActivityQuery): ActivitySpec[];
`;

const wearablesDts = `import type * as T from "three";
import type { HeadwearProp } from "./index";

export interface WearableSpec {
  readonly headwear: HeadwearProp;
  readonly headwearColor: number;
  readonly sunglasses?: boolean;
  readonly goggles?: boolean;
  readonly scarf?: number;
}
export declare function buildHeadAccessories(spec: WearableSpec): T.Group | undefined;
export declare function disposeHeadAccessories(group: T.Object3D): void;
`;

const clientDts = `export declare function newKey(): string;
export declare class NPCError extends Error {
  code: string;
  status: number;
  retryAfter: number;
  constructor(code: string, message: string, status?: number, delay?: number);
}
export declare function client(key: string): {
  register(): Promise<{ expires: number; credits?: number }>;
  create(brief: string, action: string): Promise<{ id: string; state: string }>;
  status(id: string): Promise<Record<string, unknown>>;
  wait(
    id: string,
    opts?: { onState?: (row: Record<string, unknown>) => void; signal?: AbortSignal; timeout?: number },
  ): Promise<Record<string, unknown>>;
  download(asset: Record<string, unknown>): Promise<ArrayBuffer>;
};
`;

await writeFile(resolve(dist, "index.d.ts"), indexDts);
await writeFile(resolve(dist, "wearables.d.ts"), wearablesDts);
await writeFile(resolve(dist, "client.d.ts"), clientDts);

console.log("Built @npc.ing/sdk into dist/");
