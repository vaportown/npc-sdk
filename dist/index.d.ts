// The public portrait and garment shapes omit Studio internals.
export interface Position {
  lat: number;
  lon: number;
}
export interface Character {
  readonly size: number;
  readonly shape: Record<string, number>;
  readonly colors: Record<string, number>;
  readonly clothes: Record<string, number>;
  readonly detail?: Record<string, unknown>;
}
export interface Garment {
  readonly kind: string;
  readonly style?: string;
  readonly open?: number;
  readonly lens?: string;
  readonly colors?: Readonly<Record<string, string>>;
}
export type PackedCharacter = Readonly<ReturnType<typeof pack>>;
export declare function unpack(code: PackedCharacter): Character;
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

/** Return the persistent persona (name, traits, calling, interests, voice, behavior) for any Human. */
export declare function personaOf(h: Human, location?: Location, lang?: string): Persona;
/** Compose a complete weather/locale/activity-appropriate outfit plan for any Human. */
export declare function dressHuman(h: Human, env?: EnvironmentContext, location?: Location): OutfitPlan;
export declare function population(seed: number, place?: Location | {
    lat: number;
    lon: number;
}): {
    location: Location | undefined;
    source: string;
    mix: Readonly<{
        youth: number;
        older: number;
    }>;
    human(index: number, rig?: number, adult?: boolean, env?: EnvironmentContext): Human;
    /** The environment location takes precedence for clothing. Identity stays with the cast. */
    resident(index: number, options?: {
        rig?: number;
        adult?: boolean;
        env?: EnvironmentContext;
    }): {
        human: Human;
        persona: Persona;
        outfit: OutfitPlan;
    };
};
export declare function character(h: Human): Character;
export declare function locate(p?: Position): Location | undefined;
export declare const baseHeight = 1.78;
export declare const looks = 8;
export declare function outfit(i: number): Character;
export declare function pack(v: Character): number[];
/**
 * Derive a rich, deterministic, persistent identity and personality for any avatar.
 * Stable across frames, camera cuts, and sessions for the same seed and place.
 */
export declare function persona(seed: number, options?: {
    age?: number;
    presentation?: "feminine" | "masculine";
    location?: Location;
    lang?: string;
}): Persona;
/**
 * Compose a complete, layered, weather-, locale-, biome-, activity-, and personality-appropriate
 * outfit for both full Studio characters and the instanced Earth crowd.
 */
export declare function composeOutfit(p: Persona, env?: EnvironmentContext, options?: {
    glasses?: boolean;
    baseTopHex?: string;
    baseBottomHex?: string;
}): OutfitPlan;
/**
 * Generate a rich, non-repetitive, personality- and situation-grounded conversation
 * between two avatars (or a solo remark when partner is omitted).
 */
export declare function speakExchange(speaker: Persona, partner: Persona | undefined, round: number, ctx?: SpeechContext, memory?: DialogueMemory): Exchange;
/**
 * Generate a single organic, personality-voiced solo remark grounded in live weather,
 * biome, time of day, activity, and personal interests.
 */
export declare function speakSolo(speaker: Persona, round: number, ctx?: SpeechContext, memory?: DialogueMemory): string;
export declare class DialogueMemory {
    private readonly recentMotifs;
    private readonly recentLines;
    seen(line: string, motif: string): number;
    record(line: string, motif: string): void;
}
export declare const activityArcs: Readonly<Record<string, readonly string[]>>;
export declare const activities: readonly ActivitySpec[];
export declare const activityById: Readonly<Record<string, ActivitySpec>>;
export declare const activityDomains: Readonly<Record<ActivityDomain, {
    readonly title: string;
    readonly summary: string;
}>>;
/** Return every activity eligible for the given biome, domain, and live weather conditions. */
export declare function eligibleActivities(q: ActivityQuery): ActivitySpec[];
export type Location = Position & {
    country: string;
    district?: string;
};
export interface Persona {
    readonly seed: number;
    readonly name: string;
    readonly petName: string;
    readonly language: string;
    readonly regionKey: string;
    readonly age: number;
    readonly presentation: "feminine" | "masculine";
    readonly calling: string;
    readonly interests: readonly [
        string,
        string,
        string
    ];
    readonly traits: PersonalityTraits;
    readonly archetype: Archetype;
    readonly voice: VoiceProfile;
    readonly behavior: BehaviorProfile;
}
export interface PersonalityTraits {
    /** Social friendliness and empathy, 0..1. */
    readonly warmth: number;
    /** Physical vigor, pace, and expressiveness, 0..1. */
    readonly energy: number;
    /** Attention to surroundings, architecture, nature, and people, 0..1. */
    readonly curiosity: number;
    /** Playfulness, dry humor, and conversational spark, 0..1. */
    readonly wit: number;
    /** Composure, patience, and measured carriage, 0..1. */
    readonly poise: number;
    /** Appetite for outdoors, sports, weather, and detours, 0..1. */
    readonly adventurousness: number;
}
export type Archetype = "warm local" | "playful storyteller" | "focused athlete" | "dry observer" | "curious explorer" | "calm minimalist" | "bold trendsetter" | "free-spirited wanderer" | "practical neighbor" | "lively host";
export type FashionStyle = "classic" | "athletic" | "minimalist" | "streetwear" | "coastal" | "alpine" | "expressive" | "smart-casual";
export interface VoiceProfile {
    /** Fundamental pitch in Hz for speech synthesis. */
    readonly pitchHz: number;
    /** Relative speaking cadence multiplier, 0.86..1.24. */
    readonly tempo: number;
    /** Conversational frequency multiplier, 0.35..1.35. */
    readonly chattiness: number;
    /** Subtle stylistic register guiding phrasing. */
    readonly register: "warm" | "dry" | "brisk" | "curious" | "playful" | "calm";
}
export interface BehaviorProfile {
    /** Multiplier on walking/jogging speed derived from energy and poise. */
    readonly paceFactor: number;
    /** Tendency to engage in conversation or call out to surroundings, 0..1. */
    readonly sociability: number;
    /** Tendency to use an umbrella vs raincoat/braving drizzle, 0..1. */
    readonly umbrellaPreference: number;
    /** Preference for active sports, trails, and open-air outings, 0..1. */
    readonly outdoorsiness: number;
    /** Likelihood of pausing to admire scenery, art, or street life, 0..1. */
    readonly lingerTendency: number;
    /** Aesthetic leaning used by the wardrobe composer. */
    readonly fashion: FashionStyle;
}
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
export interface OutfitPlan {
    readonly wears: readonly Garment[];
    readonly crowd: CrowdDress;
    readonly summary: string;
}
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
export type HeadwearProp = "none" | "beanie" | "cap" | "sun_hat" | "ski_helmet" | "bike_helmet" | "hard_hat";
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
    readonly lines: readonly [
        string,
        string
    ][];
    readonly motif: string;
}
export type ActivityDomain = "alpine_winter" | "mountain_wilderness" | "court_field_sport" | "fitness_mindbody" | "water_marine" | "urban_culture" | "work_craft_agriculture" | "active_mobility_play";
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
    readonly groupSize: readonly [
        number,
        number
    ];
    readonly speedMps: readonly [
        number,
        number
    ];
    readonly speechTopic: string;
    readonly adultOnly?: boolean;
}
export type Biome = "urban" | "park" | "beach" | "water" | "mountain" | "alpine_snow" | "forest" | "rural" | "desert";
export type EquipmentKind = "none" | "skis_poles" | "snowboard" | "nordic_skis" | "snowshoes_poles" | "snowmobile" | "sled" | "ice_skates" | "trekking_poles" | "climbing_gear" | "camping_kit" | "binoculars" | "basketball" | "soccer_ball" | "tennis_racket" | "volleyball" | "baseball_bat" | "cricket_bat" | "football_oval" | "golf_club" | "skateboard" | "bicycle" | "scooter" | "rollerblades" | "yoga_mat" | "boxing_gloves" | "jump_rope" | "frisbee" | "kite" | "surfboard" | "paddleboard" | "windsurf_sail" | "kitesurf_wing" | "kayak" | "rowing_shell" | "sailboat" | "jetski" | "fishing_rod" | "snorkel_fins" | "guitar" | "violin" | "easel_brush" | "chess_board" | "camera" | "umbrella" | "coffee_cup" | "market_bag" | "food_cart" | "hard_hat_tool" | "farm_tool" | "garden_tool" | "delivery_pack" | "dog_leash";
export type WardrobePreset = "everyday" | "business" | "summer_casual" | "beach_swim" | "rain_shell" | "winter_street" | "alpine_ski" | "alpine_hike" | "athletic_run" | "court_sport" | "field_sport" | "yoga_studio" | "cycling_kit" | "watersport_wetsuit" | "watersport_warm" | "workwear_safety" | "workwear_farm" | "cultural_evening";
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
