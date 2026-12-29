#!/usr/bin/env node
// Copyright 2026 XTE Industries LLC
// SPDX-License-Identifier: MIT
// Command-line interface for @npc.ing/sdk.

import { readFile, writeFile, stat } from "node:fs/promises";
import { createHash } from "node:crypto";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { parseArgs } from "node:util";
import {
  activities,
  activityById,
  activityDomains,
  composeOutfit,
  DialogueMemory,
  eligibleActivities,
  locate,
  persona,
  personaOf,
  population,
  speakExchange,
  speakSolo,
  streetPortraitBundle,
} from "../dist/index.mjs";
import { newKey, NPCError, runCLI } from "../dist/client.mjs";

const SAMPLE_SHA256 = "26768acab231e27d5b5386fa126c6abab4473ec8f91c87a83f2e3a65d5d178c9";

const here = dirname(fileURLToPath(import.meta.url));

function flags(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (next !== undefined && !next.startsWith("--")) {
        out[key] = next;
        i++;
      } else {
        out[key] = true;
      }
    } else {
      out._.push(a);
    }
  }
  return out;
}

const num = (v, fallback) => (v !== undefined && Number.isFinite(Number(v)) ? Number(v) : fallback);

function buildEnv(f) {
  const loc =
    f.lat !== undefined && f.lon !== undefined
      ? locate({ lat: Number(f.lat), lon: Number(f.lon) })
      : locate({ lat: 37.7749, lon: -122.4194 });
  return {
    loc,
    env: {
      temperatureC: num(f.temp, 20),
      rain: num(f.rain, 0),
      snow: num(f.snow, 0),
      windMps: num(f.wind, 3),
      sun: num(f.sun, 0.78),
      biome: typeof f.biome === "string" ? f.biome : "urban",
      activity: typeof f.activity === "string" ? f.activity : undefined,
      hour: num(f.hour, 13),
      month: num(f.month, 6),
      location: loc,
    },
  };
}

function help() {
  console.log(`@npc.ing/sdk - Open-source procedural character, dialogue, wardrobe, and GLB SDK

Commands:
  npc-sdk persona <seed> [--lat N --lon N --age N --json]
  npc-sdk population [--seed N --lat N --lon N --count 10 --temp N --rain N --snow N --biome B --activity A --json]
  npc-sdk wardrobe <seed> [--lat N --lon N --temp N --rain N --snow N --biome B --activity A --json]
  npc-sdk dialogue <seedA> [seedB] [--lat N --lon N --activity A --biome B --temp N --snow N --rain N --rounds 3 --lang en --json]
  npc-sdk activities [--domain D --biome B --temp N --snow N --rain N --wind N --water --json]
  npc-sdk spec <seed> [--lat N --lon N --temp N --rain N --snow N --biome B --activity A --out spec.json]
  npc-sdk generate <seed> [--out character.glb --spec-out spec.json --lat N --lon N --temp N --snow N --biome B --activity A]
  npc-sdk sample [sample.glb]
  npc-sdk cloud key
  npc-sdk cloud create "brief" [--action UUID] [--out character.glb]
  npc-sdk cloud resume JOB_ID [--out character.glb]

Cloud creation sends a fictional adult description to OpenAI via Vercel.
Set NPC_PROJECT_KEY or use a local trial saved in ~/.config/npc.ing.
Read the action and job ID on stderr. If creation loses its reply, retry
the same brief and project with --action UUID. Once you have a job ID,
use resume to download it without creating another job. Choose a new
output filename. Only the final result goes to stdout.

Examples:
  npc-sdk persona 42 --lat 35.69 --lon 139.70
  npc-sdk wardrobe 17 --lat 46.02 --lon 7.75 --temp -6 --snow 0.8 --biome alpine_snow --activity downhill_skiing
  npc-sdk dialogue 12 48 --activity surfing --biome beach --temp 28 --rounds 3
  npc-sdk activities --biome alpine_snow --temp -4 --snow 0.6`);
}

async function cloud(args) {
  const { values, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: {
      action: { type: "string", multiple: true },
      out: { type: "string", multiple: true },
    },
  });
  const [task, input] = positionals;
  if (task === "key" && args.length === 1) {
    console.log(newKey());
    return;
  }
  const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/;
  const action = values.action?.[0];
  const out = values.out?.[0];
  if (positionals.length !== 2 || !["create", "resume"].includes(task) ||
      (values.out && (values.out.length !== 1 || !out.trim())) ||
      (values.action && (task !== "create" || values.action.length !== 1 || !uuid.test(action))) ||
      (task === "resume" && !uuid.test(input)) ||
      (task === "create" && (!input.trim() || input.startsWith("-") ||
        input.length > 600 || /[\x00-\x1f\x7f]/.test(input)))) {
    throw new Error('Check the brief, job ID, and options with "npc-sdk help".');
  }

  // The standalone client owns trial persistence, action and job receipts,
  // bounded polling, verified downloads, and exclusive file creation.
  const command = [task, input];
  if (out) command.push(resolve(out));
  if (action) command.push("--action", action);
  try {
    await runCLI(command);
  } catch (error) {
    if (!(error instanceof NPCError)) throw error;
    console.error(JSON.stringify({
      error: error.code, message: error.message, retryAfter: error.retryAfter || undefined,
    }));
    process.exitCode = 1;
  }
}

async function main() {
  const [, , cmd = "help", ...rest] = process.argv;
  const f = flags(rest);

  if (cmd === "help" || cmd === "--help" || cmd === "-h" || f.help) {
    help();
    return;
  }

  if (cmd === "persona") {
    const seed = num(f._[0], 42);
    const { loc } = buildEnv(f);
    const cast = population(0, loc);
    const human = cast.human(seed, undefined, Boolean(f.adult));
    const p = persona(human.seed, {
      age: f.age !== undefined ? Number(f.age) : human.age,
      presentation: human.rig % 2 === 0 ? "feminine" : "masculine",
      location: loc,
      lang: typeof f.lang === "string" ? f.lang : undefined,
    });
    if (f.json) {
      console.log(JSON.stringify({ location: loc, human, persona: p }, null, 2));
      return;
    }
    console.log(`${p.name} (${p.age}, ${p.archetype})`);
    console.log(`Calling: ${p.calling} | Interests: ${p.interests.join(", ")}`);
    console.log(`Traits: warmth ${p.traits.warmth.toFixed(2)}, energy ${p.traits.energy.toFixed(2)}, curiosity ${p.traits.curiosity.toFixed(2)}, wit ${p.traits.wit.toFixed(2)}, poise ${p.traits.poise.toFixed(2)}, adventure ${p.traits.adventurousness.toFixed(2)}`);
    console.log(`Voice: ${p.voice.pitchHz.toFixed(0)} Hz, tempo ${p.voice.tempo.toFixed(2)}x, register ${p.voice.register} | Fitness: ${(human.fitness * 100).toFixed(0)}%`);
    return;
  }

  if (cmd === "population") {
    const seed = num(f.seed, 1);
    const count = Math.max(1, Math.min(200, num(f.count, 8)));
    const { loc, env } = buildEnv(f);
    const cast = population(seed, loc);
    const rows = Array.from({ length: count }, (_, i) => cast.resident(i, { adult: Boolean(f.adult), env }));
    if (f.json) {
      console.log(JSON.stringify({ location: loc, source: cast.source, residents: rows }, null, 2));
      return;
    }
    console.log(`Location: ${loc?.country ?? "global"} (${cast.source}) | ${count} residents`);
    for (const [i, r] of rows.entries()) {
      console.log(
        `[${i}] ${r.persona.name}, ${r.persona.age} (${r.persona.archetype}, ${r.persona.calling}) - ${r.outfit.summary}`,
      );
    }
    return;
  }

  if (cmd === "wardrobe") {
    const seed = num(f._[0], 42);
    const { loc, env } = buildEnv(f);
    const cast = population(0, loc);
    const human = cast.human(seed, undefined, Boolean(f.adult), env);
    const p = personaOf(human, loc);
    const plan = composeOutfit(p, env, { glasses: human.glasses });
    if (f.json) {
      console.log(JSON.stringify({ persona: p.name, age: p.age, env, outfit: plan }, null, 2));
      return;
    }
    console.log(`${p.name} (${p.age}) | Tier: ${plan.crowd.tier} | ${plan.summary}`);
    console.log(`Studio garments (${plan.wears.length}): ${plan.wears.map((g) => g.style ?? g.kind).join(", ")}`);
    console.log(`Accessories: headwear=${plan.crowd.headwear}, sunglasses=${plan.crowd.sunglasses}, goggles=${plan.crowd.goggles}, umbrella=${plan.crowd.umbrella}`);
    return;
  }

  if (cmd === "dialogue") {
    const seedA = num(f._[0], 11);
    const seedB = f._[1] !== undefined ? num(f._[1], 29) : undefined;
    const rounds = Math.max(1, Math.min(20, num(f.rounds, 3)));
    const { loc, env } = buildEnv(f);
    const cast = population(0, loc);
    const lang = typeof f.lang === "string" ? f.lang : "en";
    const pA = personaOf(cast.human(seedA, undefined, true, env), loc, lang);
    const pB = seedB !== undefined ? personaOf(cast.human(seedB, undefined, true, env), loc, lang) : undefined;
    const mem = new DialogueMemory();
    const ctx = {
      temperatureC: env.temperatureC,
      rain: env.rain,
      snow: env.snow,
      windMps: env.windMps,
      biome: env.biome,
      activity: env.activity,
      hour: env.hour,
      language: lang,
      city: typeof f.city === "string" ? f.city : undefined,
      district: typeof f.district === "string" ? f.district : undefined,
    };
    const results = [];
    for (let r = 0; r < rounds; r++) {
      if (pB) {
        results.push(speakExchange(pA, pB, r, ctx, mem));
      } else {
        results.push({ speaker: pA.name, line: speakSolo(pA, r, ctx, mem) });
      }
    }
    if (f.json) {
      console.log(JSON.stringify(results, null, 2));
      return;
    }
    for (const [i, item] of results.entries()) {
      console.log(`--- Round ${i + 1} ---`);
      if ("lines" in item) {
        for (const [lineA, lineB] of item.lines) {
          if (lineA) console.log(`${item.speaker}: ${lineA}`);
          if (lineB) console.log(`${item.partner ?? "Partner"}: ${lineB}`);
        }
      } else {
        console.log(`${item.speaker}: ${item.line}`);
      }
    }
    return;
  }

  if (cmd === "activities") {
    const list =
      f.biome || f.temp !== undefined || f.snow !== undefined || f.rain !== undefined || f.wind !== undefined || f.domain || f.water
        ? eligibleActivities({
            biome: typeof f.biome === "string" ? f.biome : undefined,
            temperatureC: f.temp !== undefined ? Number(f.temp) : undefined,
            snow: f.snow !== undefined ? Number(f.snow) : undefined,
            rain: f.rain !== undefined ? Number(f.rain) : undefined,
            windMps: f.wind !== undefined ? Number(f.wind) : undefined,
            hasWater: f.water ? true : undefined,
            domain: typeof f.domain === "string" ? f.domain : undefined,
          })
        : activities;
    if (f.json) {
      console.log(JSON.stringify({ domains: activityDomains, count: list.length, activities: list }, null, 2));
      return;
    }
    console.log(`${list.length} activities across ${Object.keys(activityDomains).length} MECE domains:`);
    for (const a of list) {
      console.log(`- ${a.id} (${a.domain}): ${a.label} [${a.biomes.join(", ")}]`);
    }
    return;
  }

  if (cmd === "spec") {
    const seed = num(f._[0], 42);
    const { loc, env } = buildEnv(f);
    const cast = population(0, loc);
    const human = cast.human(seed, undefined, true, env);
    const bundle = streetPortraitBundle(human, env);
    const payload = {
      schema: "npc.ing/character-spec/v1",
      seed,
      location: loc,
      environment: env,
      walkMetersPerSecond: Number(human.pace.toFixed(3)),
      human,
      persona: bundle.persona,
      outfit: bundle.outfit,
      accessories: bundle.accessories,
      studioLink: bundle.link,
    };
    const serialized = JSON.stringify(payload, null, 2) + "\n";
    if (typeof f.out === "string") {
      await writeFile(resolve(f.out), serialized);
      console.log(`Wrote ${f.out} (${bundle.persona.name}, ${bundle.outfit.summary})`);
    } else {
      process.stdout.write(serialized);
    }
    return;
  }

  if (cmd === "generate") {
    const seed = num(f._[0], 42);
    const repoGenerator = resolve(here, "../../../scripts/generate-character.mjs");
    const hasGenerator = await stat(repoGenerator).then(() => true, () => false);
    if (!hasGenerator) {
      console.error(
        "Local Studio GLB compilation requires the Studio mesh assets checkout (scripts/generate-character.mjs).\n" +
        "Use `npc-sdk spec` for JSON character specs, `npc-sdk sample` for the verified sample.glb, or `npc-sdk cloud create` for hosted Studio GLBs.",
      );
      process.exitCode = 1;
      return;
    }
    const args = ["--import", "tsx", repoGenerator, "--seed", String(seed), ...rest.slice(f._[0] ? 1 : 0)];
    const run = spawnSync(process.execPath, args, { stdio: "inherit" });
    process.exitCode = run.status ?? 1;
    return;
  }

  if (cmd === "sample") {
    const outPath = resolve(f._[0] || "sample.glb");
    if (!f.force) {
      const exists = await stat(outPath).then(() => true, () => false);
      if (exists) throw new Error(`Refusing to overwrite existing file ${outPath}; pass --force to replace it.`);
    }
    const res = await fetch("https://npc.ing/sdk/sample.glb", { redirect: "error", signal: AbortSignal.timeout(60000) });
    if (!res.ok) throw new Error(`Sample download failed with HTTP ${res.status}`);
    const bytes = new Uint8Array(await res.arrayBuffer());
    const sha256 = createHash("sha256").update(bytes).digest("hex");
    if (sha256 !== SAMPLE_SHA256) {
      throw new Error(`Sample SHA-256 mismatch: expected ${SAMPLE_SHA256}, got ${sha256}`);
    }
    await writeFile(outPath, bytes);
    console.log(JSON.stringify({ output: outPath, bytes: bytes.byteLength, sha256, clips: ["Idle", "Walk"], walkMetersPerSecond: 1.27 }));
    return;
  }

  if (cmd === "cloud") {
    return cloud(rest);
  }

  console.error(`Unknown command: ${cmd}. Run "npc-sdk help" for usage.`);
  process.exitCode = 1;
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exitCode = 1;
});
