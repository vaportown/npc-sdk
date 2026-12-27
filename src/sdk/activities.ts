// Copyright 2026 XTE Industries LLC
// SPDX-License-Identifier: MIT
// Exhaustive MECE taxonomy of outdoor human activities on Earth.
// Eight mutually exclusive, collectively exhaustive domains spanning all climates,
// terrains, sports, cultural life, work, and active mobility.

export type ActivityDomain =
  | "alpine_winter"
  | "mountain_wilderness"
  | "court_field_sport"
  | "fitness_mindbody"
  | "water_marine"
  | "urban_culture"
  | "work_craft_agriculture"
  | "active_mobility_play";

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

export const activityDomains: Readonly<Record<ActivityDomain, { readonly title: string; readonly summary: string }>> = {
  alpine_winter: {
    title: "Alpine, snow, and winter sports",
    summary: "Skiing, snowboarding, cross-country skiing, snowshoeing, snowmobiling, sledding, ice skating, and snow play.",
  },
  mountain_wilderness: {
    title: "Mountain, trail, and wilderness adventure",
    summary: "Mountain hiking, trail running, rock climbing, mountain biking, camping, wildlife watching, and horseback riding.",
  },
  court_field_sport: {
    title: "Court, field, and arena sports",
    summary: "Basketball, soccer, tennis, pickleball, volleyball, beach volleyball, baseball, cricket, rugby, golf, track, and skateparks.",
  },
  fitness_mindbody: {
    title: "Fitness, mind-body, and martial arts",
    summary: "Yoga, pilates, tai chi, calisthenics, shadowboxing, jump rope, running clubs, and outdoor stretching.",
  },
  water_marine: {
    title: "Water, surf, and marine life",
    summary: "Surfing, paddleboarding, windsurfing, kitesurfing, kayaking, rowing, sailing, swimming, diving, fishing, and beach lounging.",
  },
  urban_culture: {
    title: "Urban culture, arts, social, and civic life",
    summary: "Busking, plein-air painting, outdoor chess, street dance, sightseeing, cafe dining, markets, reading, and festivals.",
  },
  work_craft_agriculture: {
    title: "Work, trade, craft, and agriculture",
    summary: "Construction, street care, delivery couriers, farming, vineyards, orchards, harbour work, street vendors, and emergency services.",
  },
  active_mobility_play: {
    title: "Active mobility, play, and everyday life",
    summary: "Walking, commuting, cycling, e-scooters, rollerblading, skateboarding, dog walking, kite flying, frisbee, and family play.",
  },
};

export const activities: readonly ActivitySpec[] = [
  // 1. Alpine, Snow & Winter Sports
  {
    id: "downhill_skiing", label: "Downhill skiing", domain: "alpine_winter",
    biomes: ["alpine_snow", "mountain"], equipment: "skis_poles", wardrobe: "alpine_ski",
    maxTempC: 6, requiresSnow: true, maxRain: 0.25, groupSize: [1, 4], speedMps: [4.5, 11.5], speechTopic: "skiing",
  },
  {
    id: "snowboarding", label: "Snowboarding", domain: "alpine_winter",
    biomes: ["alpine_snow", "mountain"], equipment: "snowboard", wardrobe: "alpine_ski",
    maxTempC: 6, requiresSnow: true, maxRain: 0.25, groupSize: [1, 3], speedMps: [4.2, 10.2], speechTopic: "snowboarding",
  },
  {
    id: "cross_country_skiing", label: "Cross-country skiing", domain: "alpine_winter",
    biomes: ["alpine_snow", "forest", "park"], equipment: "nordic_skis", wardrobe: "alpine_ski",
    maxTempC: 4, requiresSnow: true, maxRain: 0.25, groupSize: [1, 3], speedMps: [2.4, 4.6], speechTopic: "skiing",
  },
  {
    id: "snowshoeing", label: "Snowshoeing", domain: "alpine_winter",
    biomes: ["alpine_snow", "mountain", "forest"], equipment: "snowshoes_poles", wardrobe: "alpine_ski",
    maxTempC: 5, requiresSnow: true, maxRain: 0.3, groupSize: [1, 4], speedMps: [0.95, 1.55], speechTopic: "snowshoeing",
  },
  {
    id: "snowmobiling", label: "Snowmobiling", domain: "alpine_winter",
    biomes: ["alpine_snow", "mountain", "rural"], equipment: "snowmobile", wardrobe: "alpine_ski",
    maxTempC: 4, requiresSnow: true, maxRain: 0.3, groupSize: [1, 2], speedMps: [6.5, 14.0], speechTopic: "snowmobiling", adultOnly: true,
  },
  {
    id: "sledding", label: "Sledding", domain: "alpine_winter",
    biomes: ["alpine_snow", "park", "mountain"], equipment: "sled", wardrobe: "winter_street",
    maxTempC: 4, requiresSnow: true, maxRain: 0.25, groupSize: [1, 4], speedMps: [2.5, 6.2], speechTopic: "snow_play",
  },
  {
    id: "ice_skating", label: "Ice skating", domain: "alpine_winter",
    biomes: ["alpine_snow", "park", "urban"], equipment: "ice_skates", wardrobe: "winter_street",
    maxTempC: 3, maxRain: 0.2, groupSize: [2, 8], speedMps: [2.0, 4.8], speechTopic: "ice_skating",
  },
  {
    id: "snow_play", label: "Building a snowman", domain: "alpine_winter",
    biomes: ["alpine_snow", "park", "urban"], equipment: "none", wardrobe: "winter_street",
    maxTempC: 3, requiresSnow: true, maxRain: 0.2, groupSize: [2, 4], speedMps: [0, 1.2], speechTopic: "snow_play",
  },

  // 2. Mountain, Trail & Wilderness Adventure
  {
    id: "mountain_hiking", label: "Mountain hiking", domain: "mountain_wilderness",
    biomes: ["mountain", "forest", "rural"], equipment: "trekking_poles", wardrobe: "alpine_hike",
    minTempC: -4, maxRain: 0.45, groupSize: [1, 4], speedMps: [1.05, 1.6], speechTopic: "hiking",
  },
  {
    id: "trail_running", label: "Trail running", domain: "mountain_wilderness",
    biomes: ["mountain", "forest", "park"], equipment: "none", wardrobe: "athletic_run",
    minTempC: 0, maxRain: 0.4, groupSize: [1, 3], speedMps: [2.6, 4.2], speechTopic: "running",
  },
  {
    id: "rock_climbing", label: "Rock climbing", domain: "mountain_wilderness",
    biomes: ["mountain", "desert"], equipment: "climbing_gear", wardrobe: "alpine_hike",
    minTempC: 4, maxRain: 0.15, groupSize: [2, 3], speedMps: [0.15, 0.45], speechTopic: "climbing", adultOnly: true,
  },
  {
    id: "mountain_biking", label: "Mountain biking", domain: "mountain_wilderness",
    biomes: ["mountain", "forest", "desert"], equipment: "bicycle", wardrobe: "cycling_kit",
    minTempC: 2, maxRain: 0.35, groupSize: [1, 3], speedMps: [3.8, 7.2], speechTopic: "cycling",
  },
  {
    id: "camping", label: "Wilderness camping", domain: "mountain_wilderness",
    biomes: ["mountain", "forest", "rural", "desert"], equipment: "camping_kit", wardrobe: "alpine_hike",
    minTempC: -2, maxRain: 0.5, groupSize: [2, 4], speedMps: [0, 0.9], speechTopic: "camping",
  },
  {
    id: "birdwatching", label: "Wildlife watching", domain: "mountain_wilderness",
    biomes: ["forest", "park", "mountain", "rural"], equipment: "binoculars", wardrobe: "alpine_hike",
    minTempC: -5, maxRain: 0.35, groupSize: [1, 3], speedMps: [0, 0.6], speechTopic: "nature",
  },

  // 3. Court, Field & Arena Sports
  {
    id: "basketball", label: "Basketball", domain: "court_field_sport",
    biomes: ["park", "urban"], equipment: "basketball", wardrobe: "court_sport",
    minTempC: 5, maxRain: 0.2, groupSize: [2, 6], speedMps: [1.5, 4.2], speechTopic: "basketball",
  },
  {
    id: "soccer", label: "Soccer scrimmage", domain: "court_field_sport",
    biomes: ["park", "urban", "rural"], equipment: "soccer_ball", wardrobe: "field_sport",
    minTempC: 3, maxRain: 0.35, groupSize: [4, 8], speedMps: [1.8, 4.8], speechTopic: "soccer",
  },
  {
    id: "tennis", label: "Tennis rally", domain: "court_field_sport",
    biomes: ["park", "urban"], equipment: "tennis_racket", wardrobe: "court_sport",
    minTempC: 6, maxRain: 0.15, groupSize: [2, 4], speedMps: [1.2, 3.6], speechTopic: "tennis",
  },
  {
    id: "pickleball", label: "Pickleball", domain: "court_field_sport",
    biomes: ["park", "urban"], equipment: "tennis_racket", wardrobe: "court_sport",
    minTempC: 6, maxRain: 0.15, groupSize: [2, 4], speedMps: [1.0, 2.8], speechTopic: "tennis",
  },
  {
    id: "volleyball", label: "Court volleyball", domain: "court_field_sport",
    biomes: ["park", "urban"], equipment: "volleyball", wardrobe: "court_sport",
    minTempC: 10, maxRain: 0.15, groupSize: [4, 6], speedMps: [0.8, 2.6], speechTopic: "volleyball",
  },
  {
    id: "beach_volleyball", label: "Beach volleyball", domain: "court_field_sport",
    biomes: ["beach"], equipment: "volleyball", wardrobe: "beach_swim",
    minTempC: 18, maxRain: 0.15, groupSize: [4, 4], speedMps: [1.0, 2.8], speechTopic: "volleyball",
  },
  {
    id: "baseball", label: "Baseball catch and batting", domain: "court_field_sport",
    biomes: ["park", "rural"], equipment: "baseball_bat", wardrobe: "field_sport",
    minTempC: 8, maxRain: 0.2, groupSize: [3, 6], speedMps: [1.0, 4.4], speechTopic: "baseball",
  },
  {
    id: "cricket", label: "Cricket match", domain: "court_field_sport",
    biomes: ["park", "rural"], equipment: "cricket_bat", wardrobe: "field_sport",
    minTempC: 10, maxRain: 0.2, groupSize: [3, 6], speedMps: [0.9, 4.0], speechTopic: "cricket",
  },
  {
    id: "rugby_football", label: "Football and rugby passing", domain: "court_field_sport",
    biomes: ["park", "rural"], equipment: "football_oval", wardrobe: "field_sport",
    minTempC: 4, maxRain: 0.35, groupSize: [2, 6], speedMps: [1.8, 4.8], speechTopic: "soccer",
  },
  {
    id: "golf", label: "Golf swing and putting", domain: "court_field_sport",
    biomes: ["park", "rural"], equipment: "golf_club", wardrobe: "court_sport",
    minTempC: 6, maxRain: 0.25, groupSize: [1, 4], speedMps: [0, 1.2], speechTopic: "golf",
  },
  {
    id: "track_sprinting", label: "Track athletics", domain: "court_field_sport",
    biomes: ["park", "urban"], equipment: "none", wardrobe: "athletic_run",
    minTempC: 3, maxRain: 0.35, groupSize: [2, 6], speedMps: [3.2, 6.2], speechTopic: "running",
  },
  {
    id: "skatepark", label: "Skateboarding", domain: "court_field_sport",
    biomes: ["park", "urban"], equipment: "skateboard", wardrobe: "everyday",
    minTempC: 4, maxRain: 0.15, groupSize: [1, 4], speedMps: [2.2, 4.8], speechTopic: "skating",
  },

  // 4. Fitness, Mind-Body & Martial Arts
  {
    id: "yoga", label: "Outdoor yoga", domain: "fitness_mindbody",
    biomes: ["park", "beach", "urban"], equipment: "yoga_mat", wardrobe: "yoga_studio",
    minTempC: 12, maxRain: 0.1, groupSize: [1, 6], speedMps: [0, 0], speechTopic: "yoga",
  },
  {
    id: "tai_chi", label: "Tai chi", domain: "fitness_mindbody",
    biomes: ["park", "urban"], equipment: "none", wardrobe: "yoga_studio",
    minTempC: 4, maxRain: 0.15, groupSize: [2, 8], speedMps: [0, 0.2], speechTopic: "tai_chi",
  },
  {
    id: "calisthenics", label: "Calisthenics workout", domain: "fitness_mindbody",
    biomes: ["park", "beach", "urban"], equipment: "none", wardrobe: "athletic_run",
    minTempC: 6, maxRain: 0.2, groupSize: [1, 4], speedMps: [0, 0.4], speechTopic: "fitness",
  },
  {
    id: "boxing_martial_arts", label: "Shadowboxing and sparring", domain: "fitness_mindbody",
    biomes: ["park", "urban", "beach"], equipment: "boxing_gloves", wardrobe: "athletic_run",
    minTempC: 8, maxRain: 0.2, groupSize: [1, 2], speedMps: [0.3, 1.4], speechTopic: "fitness",
  },
  {
    id: "jump_rope", label: "Jump rope", domain: "fitness_mindbody",
    biomes: ["park", "urban", "beach"], equipment: "jump_rope", wardrobe: "athletic_run",
    minTempC: 6, maxRain: 0.2, groupSize: [1, 2], speedMps: [0, 0.2], speechTopic: "fitness",
  },
  {
    id: "running_club", label: "Running club pack", domain: "fitness_mindbody",
    biomes: ["urban", "park", "beach"], equipment: "none", wardrobe: "athletic_run",
    minTempC: -2, maxRain: 0.45, groupSize: [3, 6], speedMps: [2.7, 3.9], speechTopic: "running",
  },

  // 5. Water, Surf & Marine Sports
  {
    id: "surfing", label: "Surfing", domain: "water_marine",
    biomes: ["beach", "water"], equipment: "surfboard", wardrobe: "watersport_wetsuit",
    minTempC: 10, maxRain: 0.35, groupSize: [1, 6], speedMps: [2.2, 6.5], speechTopic: "surfing",
  },
  {
    id: "paddleboarding", label: "Stand-up paddleboarding", domain: "water_marine",
    biomes: ["water", "beach"], equipment: "paddleboard", wardrobe: "watersport_warm",
    minTempC: 14, maxRain: 0.25, groupSize: [1, 4], speedMps: [1.0, 2.2], speechTopic: "water_sports",
  },
  {
    id: "windsurfing", label: "Windsurfing", domain: "water_marine",
    biomes: ["water", "beach"], equipment: "windsurf_sail", wardrobe: "watersport_wetsuit",
    minTempC: 12, maxRain: 0.3, minWindMps: 4.5, groupSize: [1, 4], speedMps: [4.2, 8.8], speechTopic: "water_sports",
  },
  {
    id: "kitesurfing", label: "Kitesurfing", domain: "water_marine",
    biomes: ["water", "beach"], equipment: "kitesurf_wing", wardrobe: "watersport_wetsuit",
    minTempC: 12, maxRain: 0.3, minWindMps: 5.5, groupSize: [1, 3], speedMps: [5.0, 10.5], speechTopic: "water_sports",
  },
  {
    id: "kayaking", label: "Kayaking", domain: "water_marine",
    biomes: ["water", "beach"], equipment: "kayak", wardrobe: "watersport_warm",
    minTempC: 8, maxRain: 0.35, groupSize: [1, 4], speedMps: [1.4, 2.6], speechTopic: "water_sports",
  },
  {
    id: "rowing", label: "Rowing and sculling", domain: "water_marine",
    biomes: ["water"], equipment: "rowing_shell", wardrobe: "athletic_run",
    minTempC: 6, maxRain: 0.35, groupSize: [1, 4], speedMps: [2.6, 4.4], speechTopic: "water_sports",
  },
  {
    id: "open_water_swimming", label: "Open-water swimming", domain: "water_marine",
    biomes: ["water", "beach"], equipment: "none", wardrobe: "beach_swim",
    minTempC: 12, maxRain: 0.25, groupSize: [1, 6], speedMps: [0.65, 1.35], speechTopic: "beach",
  },
  {
    id: "shore_fishing", label: "Pier and shore fishing", domain: "water_marine",
    biomes: ["water", "beach", "urban"], equipment: "fishing_rod", wardrobe: "everyday",
    minTempC: 2, maxRain: 0.4, groupSize: [1, 3], speedMps: [0, 0.1], speechTopic: "fishing",
  },
  {
    id: "beach_lounging", label: "Sunbathing and beach picnic", domain: "water_marine",
    biomes: ["beach"], equipment: "none", wardrobe: "beach_swim",
    minTempC: 18, maxRain: 0.1, groupSize: [1, 4], speedMps: [0, 0], speechTopic: "beach",
  },

  // 6. Urban Culture, Arts, Social & Civic Life
  {
    id: "street_music", label: "Street music and busking", domain: "urban_culture",
    biomes: ["urban", "park"], equipment: "guitar", wardrobe: "cultural_evening",
    minTempC: 5, maxRain: 0.12, groupSize: [1, 4], speedMps: [0, 0.2], speechTopic: "music",
  },
  {
    id: "plein_air_painting", label: "Plein-air painting", domain: "urban_culture",
    biomes: ["park", "urban", "beach", "mountain"], equipment: "easel_brush", wardrobe: "everyday",
    minTempC: 8, maxRain: 0.1, groupSize: [1, 2], speedMps: [0, 0], speechTopic: "art",
  },
  {
    id: "outdoor_chess", label: "Outdoor chess", domain: "urban_culture",
    biomes: ["park", "urban"], equipment: "chess_board", wardrobe: "everyday",
    minTempC: 6, maxRain: 0.1, groupSize: [2, 4], speedMps: [0, 0], speechTopic: "chess",
  },
  {
    id: "street_dance", label: "Plaza dancing", domain: "urban_culture",
    biomes: ["urban", "park", "beach"], equipment: "none", wardrobe: "cultural_evening",
    minTempC: 12, maxRain: 0.12, groupSize: [2, 6], speedMps: [0.4, 1.5], speechTopic: "dance",
  },
  {
    id: "sightseeing_photo", label: "Sightseeing and photography", domain: "urban_culture",
    biomes: ["urban", "mountain", "beach", "park"], equipment: "camera", wardrobe: "everyday",
    minTempC: -5, maxRain: 0.3, groupSize: [1, 5], speedMps: [0.2, 1.0], speechTopic: "sightseeing",
  },
  {
    id: "cafe_dining", label: "Outdoor cafe and market", domain: "urban_culture",
    biomes: ["urban"], equipment: "coffee_cup", wardrobe: "everyday",
    minTempC: 5, maxRain: 0.25, groupSize: [1, 4], speedMps: [0, 0.6], speechTopic: "cafe",
  },

  // 7. Work, Trade, Craft & Agriculture
  {
    id: "construction_crew", label: "Construction and roadwork", domain: "work_craft_agriculture",
    biomes: ["urban", "rural"], equipment: "hard_hat_tool", wardrobe: "workwear_safety",
    minTempC: -10, maxRain: 0.6, groupSize: [2, 5], speedMps: [0.2, 1.0], speechTopic: "work", adultOnly: true,
  },
  {
    id: "agriculture_harvest", label: "Farming and vineyard tending", domain: "work_craft_agriculture",
    biomes: ["rural"], equipment: "farm_tool", wardrobe: "workwear_farm",
    minTempC: 2, maxRain: 0.45, groupSize: [1, 4], speedMps: [0.3, 1.0], speechTopic: "farming", adultOnly: true,
  },
  {
    id: "park_gardening", label: "Park gardening and groundskeeping", domain: "work_craft_agriculture",
    biomes: ["park", "urban"], equipment: "garden_tool", wardrobe: "workwear_farm",
    minTempC: 2, maxRain: 0.4, groupSize: [1, 3], speedMps: [0.2, 0.8], speechTopic: "nature", adultOnly: true,
  },
  {
    id: "street_vendor", label: "Street vendor and food cart", domain: "work_craft_agriculture",
    biomes: ["urban", "park", "beach"], equipment: "food_cart", wardrobe: "everyday",
    minTempC: 2, maxRain: 0.35, groupSize: [1, 3], speedMps: [0, 0.4], speechTopic: "cafe", adultOnly: true,
  },
  {
    id: "courier_delivery", label: "Courier delivery", domain: "work_craft_agriculture",
    biomes: ["urban"], equipment: "delivery_pack", wardrobe: "everyday",
    minTempC: -15, maxRain: 0.9, groupSize: [1, 1], speedMps: [1.4, 5.5], speechTopic: "commute", adultOnly: true,
  },

  // 8. Active Mobility, Play & Everyday Life
  {
    id: "street_walking", label: "Walking and commuting", domain: "active_mobility_play",
    biomes: ["urban", "park", "rural", "beach", "alpine_snow"], equipment: "none", wardrobe: "everyday",
    minTempC: -35, maxRain: 1.0, groupSize: [1, 2], speedMps: [0.85, 1.75], speechTopic: "street",
  },
  {
    id: "cycling", label: "Urban cycling", domain: "active_mobility_play",
    biomes: ["urban", "park", "rural", "beach"], equipment: "bicycle", wardrobe: "cycling_kit",
    minTempC: -2, maxRain: 0.4, groupSize: [1, 3], speedMps: [3.2, 6.8], speechTopic: "cycling",
  },
  {
    id: "dog_walking", label: "Dog walking and fetch", domain: "active_mobility_play",
    biomes: ["urban", "park", "beach", "rural"], equipment: "dog_leash", wardrobe: "everyday",
    minTempC: -15, maxRain: 0.65, groupSize: [1, 2], speedMps: [0.9, 1.6], speechTopic: "dog",
  },
  {
    id: "frisbee", label: "Frisbee toss", domain: "active_mobility_play",
    biomes: ["park", "beach"], equipment: "frisbee", wardrobe: "summer_casual",
    minTempC: 12, maxRain: 0.15, groupSize: [2, 4], speedMps: [0.8, 2.5], speechTopic: "park",
  },
  {
    id: "kite_flying", label: "Kite flying", domain: "active_mobility_play",
    biomes: ["park", "beach", "mountain"], equipment: "kite", wardrobe: "summer_casual",
    minTempC: 6, maxRain: 0.2, minWindMps: 3.0, groupSize: [1, 3], speedMps: [0.3, 1.6], speechTopic: "wind",
  },
];

export const activityById: Readonly<Record<string, ActivitySpec>> = Object.fromEntries(
  activities.map((a) => [a.id, a]),
);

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

/** Return every activity eligible for the given biome, domain, and live weather conditions. */
export function eligibleActivities(q: ActivityQuery): ActivitySpec[] {
  const temp = q.temperatureC ?? 20;
  const rain = q.rain ?? 0;
  const hasSnow = q.snow === undefined
    ? q.biome === "alpine_snow" || q.domain === "alpine_winter"
    : q.snow >= 0.08;
  const wind = q.windMps ?? 2;
  return activities.filter((a) => {
    if (q.domain && a.domain !== q.domain) return false;
    if (q.biome && !a.biomes.includes(q.biome)) return false;
    if (q.hasWater === true && a.domain !== "water_marine" && !a.biomes.includes("water") && !a.biomes.includes("beach")) {
      return false;
    }
    if (q.hasWater === false && a.domain === "water_marine") return false;
    if (a.requiresSnow && !hasSnow) return false;
    if (a.minTempC !== undefined && temp < a.minTempC) return false;
    if (a.maxTempC !== undefined && temp > a.maxTempC) return false;
    if (a.maxRain !== undefined && rain > a.maxRain) return false;
    if (a.minWindMps !== undefined && wind < a.minWindMps) return false;
    if (q.adult === false && a.adultOnly) return false;
    return true;
  });
}
