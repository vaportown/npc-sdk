// Compare composed Studio wardrobes for the same person across four climates and activities.
import { population, composeOutfit } from "../dist/index.mjs";

const cast = population(3, { lat: 37.7749, lon: -122.4194 });
const person = cast.resident(2, { adult: true }).persona;

const climates = [
  { label: "Tropical beach (31 C)", env: { temperatureC: 31, sun: 0.95, biome: "beach", activity: "beach_lounging" } },
  { label: "Rainy city (11 C)", env: { temperatureC: 11, rain: 0.78, windMps: 5, biome: "urban" } },
  { label: "Alpine snow (-7 C)", env: { temperatureC: -7, snow: 0.9, biome: "alpine_snow", activity: "downhill_skiing" } },
  { label: "Morning park yoga (19 C)", env: { temperatureC: 19, sun: 0.7, biome: "park", activity: "yoga" } },
];

console.log(`Resident: ${person.name} (${person.age}, ${person.archetype}, fashion=${person.behavior.fashion})`);
for (const c of climates) {
  const plan = composeOutfit(person, c.env);
  console.log(`\n[${c.label}] ${plan.summary}`);
  console.log(`  Garments: ${plan.wears.map((g) => `${g.style ?? g.kind} (${g.colors?.main ?? "default"})`).join(", ")}`);
  console.log(`  3D props: headwear=${plan.crowd.headwear}, sunglasses=${plan.crowd.sunglasses}, goggles=${plan.crowd.goggles}, umbrella=${plan.crowd.umbrella}`);
}
