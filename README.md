# @npc.ing/sdk

Generate open-source 3D characters, regional populations, persistent personalities, weather-aware wardrobes, and non-repetitive procedural dialogue offline in Node.js or the browser.

Each generated resident combines country-level demographic priors, athletic-leaning proportions, a deterministic name and six-trait personality profile, a climate- and activity-matched Studio garment list, and an optional 107-joint animated glTF 2.0 `.glb` export.

```sh
npm install github:vaportown/npc-sdk
npx npc-sdk persona 42 --lat 46.02 --lon 7.75
npx npc-sdk wardrobe 42 --lat 46.02 --lon 7.75 --temp -6 --snow 0.8 --biome alpine_snow --activity downhill_skiing
npx npc-sdk dialogue 12 48 --activity surfing --biome beach --temp 28 --rounds 3
```

## Capabilities

| Module | What it generates | Dependencies |
| :--- | :--- | :--- |
| `population` | Deterministic regional residents from World Bank WDI and Census age priors with athletic-leaning body proportions and natural walking pace | None |
| `persona` | Persistent regional given name, pet name, archetype, calling, three personal interests, six personality traits, vocal synthesis profile, and behavior multipliers across 22 linguistic name banks | None |
| `composeOutfit` | Layered Studio garment arrays (`Garment[]`) and compact crowd dress specs adapted to temperature, rain, snow, wind, sun, biome, regional fashion, and activity | None |
| `speakExchange` / `speakSolo` | Multi-beat conversations and solo remarks with `DialogueMemory` anti-repetition, personality voice register, local city/food/transit grounding, and 9 languages (English plus 8 localized banks) | None |
| `activities` | 57 outdoor human activities partitioned into 8 MECE domains (alpine winter, mountain wilderness, court and field sports, mind-body fitness, water and marine, urban culture, work and agriculture, and active mobility) | None |
| `@npc.ing/sdk/wearables` | Procedural Three.js 3D head and neck accessories (beanies, caps, sun hats, ski helmets, bike helmets, hard hats, ski goggles, sunglasses, and scarves) | Optional peer: `three` |
| `@npc.ing/sdk/client` | Zero-dependency client for downloading the verified 107-joint rigged glTF 2.0 `sample.glb` (`Idle` and `Walk` loops) and calling the hosted Studio preview API | None |

## Quickstart in JavaScript and TypeScript

```js
import {
  population,
  speakExchange,
  DialogueMemory,
  eligibleActivities,
} from "@npc.ing/sdk";

const zermatt = { lat: 46.0207, lon: 7.7491 };
const env = {
  temperatureC: -5,
  snow: 0.85,
  windMps: 4,
  biome: "alpine_snow",
  activity: "downhill_skiing",
};

const cast = population(101, zermatt);
const a = cast.resident(0, { adult: true, env });
const b = cast.resident(1, { adult: true, env });

console.log(a.persona.name, a.persona.archetype, a.outfit.summary);

const memory = new DialogueMemory();
const chat = speakExchange(a.persona, b.persona, 0, {
  city: "Zermatt",
  temperatureC: env.temperatureC,
  snow: env.snow,
  biome: env.biome,
  activity: env.activity,
}, memory);

for (const [lineA, lineB] of chat.lines) {
  console.log(`${chat.speaker}: ${lineA}`);
  if (lineB) console.log(`${chat.partner}: ${lineB}`);
}

const winterOptions = eligibleActivities({
  biome: "alpine_snow",
  temperatureC: -5,
  snow: 0.85,
});
console.log(winterOptions.map((item) => item.id));
```

## Interactive lab and Studio GLB assets

Try the offline procedural generator in your browser at [npc.ing/sdk](https://npc.ing/sdk/), or download the verified 107-joint rigged glTF 2.0 sample (`Idle` and `Walk` clips, `walkMetersPerSecond: 1.27`):

```sh
npx npc-sdk sample sample.glb
```

To mount matching 3D headwear, goggles, sunglasses, or scarves onto the head bone in Three.js:

```js
import { buildHeadAccessories } from "@npc.ing/sdk/wearables";

const accessories = buildHeadAccessories({
  headwear: "ski_helmet",
  headwearColor: 0x1e5aa8,
  goggles: true,
  scarf: 0xd63c30,
});
if (accessories) headBone.add(accessories);
```

## Build and run examples locally

```sh
npm install
npm run build
npm test
node examples/world-crowd.mjs
node examples/organic-dialogue.mjs
node examples/weather-wardrobe.mjs
```

## Licensing and third-party notices

`@npc.ing/sdk` is licensed under `MIT AND FSL-1.1-MIT` (see [LICENSE.md](LICENSE.md)): newly authored procedural persona, wardrobe, dialogue, activity, 3D wearables, and open Studio generator modules are MIT-licensed, while bundled shared `cast` and `world` modules carry FSL-1.1-MIT. When distributing exported 3D Studio `.glb` assets, keep [NOTICE.md](NOTICE.md) with your build to preserve the required Apache 2.0, MIT, CC0, CC BY 3.0, and CC BY 4.0 upstream attributions.
