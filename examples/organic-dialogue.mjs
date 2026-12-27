// Demonstrate multi-beat non-repetitive personality-voiced dialogue across biomes and languages.
import { population, speakExchange, DialogueMemory } from "../dist/index.mjs";

const memory = new DialogueMemory();
const pairs = [
  {
    label: "Alpine skiing in Zermatt",
    pos: { lat: 46.0207, lon: 7.7491 },
    ctx: { city: "Zermatt", temperatureC: -5, snow: 0.8, biome: "alpine_snow", activity: "downhill_skiing", language: "en" },
  },
  {
    label: "Surfing at Waikiki",
    pos: { lat: 21.2766, lon: -157.8266 },
    ctx: { city: "Honolulu", temperatureC: 29, biome: "beach", activity: "surfing", language: "en" },
  },
  {
    label: "Evening street chat in Tokyo",
    pos: { lat: 35.6913, lon: 139.695 },
    ctx: { city: "Tokyo", temperatureC: 15, biome: "urban", hour: 19, language: "ja" },
  },
  {
    label: "Park basketball in New York",
    pos: { lat: 40.7711, lon: -73.9742 },
    ctx: { city: "New York", temperatureC: 22, biome: "park", activity: "basketball", language: "en" },
  },
];

for (const item of pairs) {
  console.log(`\n=== ${item.label} ===`);
  const cast = population(19, item.pos);
  const a = cast.resident(0, { adult: true }).persona;
  const b = cast.resident(1, { adult: true }).persona;
  console.log(`Cast: ${a.name} (${a.archetype}, ${a.voice.register}) & ${b.name} (${b.archetype}, ${b.voice.register})`);
  for (let round = 0; round < 2; round++) {
    const ex = speakExchange(a, b, round, item.ctx, memory);
    for (const [lineA, lineB] of ex.lines) {
      if (lineA) console.log(`  ${ex.speaker}: ${lineA}`);
      if (lineB) console.log(`  ${ex.partner ?? "Partner"}: ${lineB}`);
    }
  }
}
