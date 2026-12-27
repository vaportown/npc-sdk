// Generate regional crowds with names, personalities, weather-adapted outfits, and eligible activities.
import { population, eligibleActivities } from "../dist/index.mjs";

const scenes = [
  {
    title: "Zermatt alpine snow (-6 C)",
    pos: { lat: 46.0207, lon: 7.7491 },
    env: { temperatureC: -6, snow: 0.85, rain: 0, windMps: 4.5, biome: "alpine_snow", activity: "downhill_skiing" },
  },
  {
    title: "Waikiki surf beach (29 C)",
    pos: { lat: 21.2766, lon: -157.8266 },
    env: { temperatureC: 29, snow: 0, rain: 0, windMps: 5, sun: 0.95, biome: "beach", activity: "surfing" },
  },
  {
    title: "Tokyo rainy evening (11 C)",
    pos: { lat: 35.6913, lon: 139.695 },
    env: { temperatureC: 11, snow: 0, rain: 0.72, windMps: 3.5, biome: "urban", hour: 19 },
  },
];

for (const scene of scenes) {
  console.log(`\n=== ${scene.title} ===`);
  const cast = population(7, scene.pos);
  for (let i = 0; i < 4; i++) {
    const r = cast.resident(i, { env: scene.env });
    console.log(
      `  ${r.persona.name} (${r.persona.age}, ${r.persona.archetype}, ${r.persona.calling}) -> ${r.outfit.summary}`,
    );
  }
  const acts = eligibleActivities({
    biome: scene.env.biome,
    temperatureC: scene.env.temperatureC,
    snow: scene.env.snow,
    rain: scene.env.rain,
    windMps: scene.env.windMps,
    hasWater: scene.env.biome === "beach",
  });
  console.log(`  Eligible activities (${acts.length}): ${acts.slice(0, 6).map((a) => a.label).join(", ")}`);
}
