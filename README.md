# @npc.ing/sdk

Generate open-source 3D characters, regional populations, persistent personalities, weather-aware wardrobes, and non-repetitive procedural dialogue offline in Node.js or the browser.

Each generated resident combines country-level demographic priors, athletic-leaning proportions, a deterministic name and six-trait personality profile, a climate- and activity-matched Studio garment list, and an optional 107-joint animated glTF 2.0 `.glb` export.

```sh
npm install github:vaportown/npc-sdk
npx npc-sdk persona 42 --lat 46.02 --lon 7.75
npx npc-sdk wardrobe 42 --lat 46.02 --lon 7.75 --temp -6 --snow 0.8 --biome alpine_snow --activity downhill_skiing
npx npc-sdk dialogue 12 48 --activity surfing --biome beach --temp 28 --rounds 3
```

## Recover a cloud request

Use a fictional adult description. Cloud creation sends the brief to OpenAI through Vercel and may use a project credit. Use the same project for retries. With `NPC_PROJECT_KEY` unset, the client saves a limited trial in `~/.config/npc.ing` on the first creation.

```sh
npx npc-sdk cloud create "An adult botanist" --out guide.glb
```

The command prints the action UUID to standard error before submitting the job. If the reply is lost, repeat the same brief with `--action UUID` using that value. A new action can start a second job.

Once the client prints a job ID, use `npx npc-sdk cloud resume JOB_ID --out guide.glb` to finish the download. Resume sends no creation request. The client checks the file size and checksum, preserves any file already at the destination, and prints the final JSON to standard output.

## Capabilities

| Module | What it generates | Dependencies |
| :--- | :--- | :--- |
| `population` | Deterministic regional residents from World Bank WDI and Census age priors with athletic-leaning body proportions and natural walking pace | None |
| `persona` | Persistent regional given name, pet name, archetype, calling, three personal interests, six personality traits, vocal synthesis profile, and behavior multipliers across 22 linguistic name banks | None |
| `composeOutfit` | Layered Studio garment arrays (`Garment[]`) and compact crowd dress specs adapted to temperature, rain, snow, wind, sun, biome, regional fashion, and activity | None |
| `speakExchange` / `speakSolo` | Multi-beat conversations and solo remarks with `DialogueMemory` anti-repetition, personality voice register, local city/food/transit grounding, and 9 languages (English plus 8 localized banks) | None |
| `activities` | 57 outdoor human activities partitioned into 8 MECE domains (alpine winter, mountain wilderness, court and field sports, mind-body fitness, water and marine, urban culture, work and agriculture, and active mobility) | None |
| `@npc.ing/sdk/wearables` | Three.js hats, helmets, eyewear, scarves, phones, umbrellas, stop paddles, hand tools, and sports equipment | Optional peer: `three` |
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

A stop paddle, phone, or umbrella uses a grip at the origin in metres with +X forward. Attach the mesh to a grip aligned with the palm.

```js
import { Mesh } from "three";
import { buildPropGeometry, propMaterial } from "@npc.ing/sdk/wearables";

const paddle = new Mesh(buildPropGeometry("stop_paddle"), propMaterial());
rightGrip.add(paddle);
```

For a crowd, share the geometry and material in an `InstancedMesh`. Use `umbrellaStyle(seed)` for a repeatable fabric color and width. Set the instance color to tint the canopy and scale X and Z by the width. Use `buildPropGeometry("umbrella", false)` for distant walkers. To draw other tools through your own renderer, pass `drawHandProp` a painter with `part` and `link` methods and the hand positions. Dispose of shared geometries and materials after the last wearer releases them.

For outdoor scenes, call `walkingProp` once when the person enters the view and keep the result until they leave. A walk can start with a phone, an umbrella, or empty hands. Keeping that choice stable prevents a slowdown or conversation from changing the visible prop.

The adapter also provides `drawLeash`, `drawRiderHelmet`, and `drawWaterGear` for renderers that batch their own geometry. Use `buildPropGeometry("coffee_cup")` for a cup with a sleeve and lid. Use `phoneScreen` to align a live viewfinder on the phone’s negative X face.

Batch sports equipment through `drawSkateboard`, `drawInlineSkate`, `drawWinterGear`, and `drawExerciseMat`. Each receives an `ActivityPart` callback for boxes in metres. Keep the wearer’s position and heading in the scene. Pass both ankle joints to `drawWinterGear` for a skier in motion. The same adapter includes park equipment, a folding map, and the dimensions of delivery parcels.

```js
import { drawSkateboard, skateboardHeight } from "@npc.ing/sdk/wearables";

const boxes = [];
drawSkateboard((...part) => boxes.push(part), 0xef6436);
console.log(boxes.length, skateboardHeight); // 10, 0.11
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

`@npc.ing/sdk` source code is licensed under the MIT License (see [LICENSE.md](LICENSE.md)). When distributing exported 3D Studio `.glb` assets, keep [NOTICE.md](NOTICE.md) with your build to preserve the required Apache 2.0, MIT, CC0, CC BY 3.0, and CC BY 4.0 upstream attributions.
