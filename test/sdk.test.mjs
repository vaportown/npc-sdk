// Copyright 2026 XTE Industries LLC
// SPDX-License-Identifier: MIT

import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdir, symlink, mkdtemp, readFile, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { test } from "node:test";
import { checkSnowFilters } from "./activity-snow.mjs";
import {
  activities,
  activityById,
  activityDomains,
  composeOutfit,
  DialogueMemory,
  eligibleActivities,
  locate,
  looks,
  persona,
  population,
  speakExchange,
  speakSolo,
  streetPortraitBundle,
} from "../dist/index.mjs";

const root = resolve(".");
const cli = resolve(root, "bin/cli.mjs");

test("domain and biome filters respect explicit snow in the SDK and CLI", () => {
  checkSnowFilters(eligibleActivities);
  const args = ["activities", "--domain", "alpine_winter", "--biome", "mountain", "--temp", "-4", "--snow", "0", "--json"];
  const json = execFileSync(process.execPath, [cli, ...args], { encoding: "utf8" });
  assert.deepEqual(JSON.parse(json).activities, []);
});

test("package metadata, licenses, notices, and browser-pure bundle are complete", async () => {
  const pkg = JSON.parse(await readFile(resolve(root, "package.json"), "utf8"));
  assert.equal(pkg.name, "@npc.ing/sdk");
  assert.equal(pkg.license, "MIT");
  assert.equal(pkg.sideEffects, false);
  assert.ok(pkg.exports["."]?.import);
  assert.ok(pkg.exports["./wearables"]?.import);
  assert.ok(pkg.exports["./client"]?.import);

  const license = await readFile(resolve(root, "LICENSE.md"), "utf8");
  assert.match(license, /MIT License/);

  const notice = await readFile(resolve(root, "NOTICE.md"), "utf8");
  for (const required of [
    "Google GNM",
    "Meta MHR",
    "Salvador Medina",
    "Blender Studio",
    "Schreiber",
    "Fukuchi",
    "ACCAD",
    "10.6084/m9.figshare.7734767",
    "10.6084/m9.figshare.4543435",
    "World Bank World Development Indicators",
    "Apache License",
    "Version 2.0, January 2004",
  ]) {
    assert.ok(notice.includes(required), `NOTICE.md missing ${required}`);
  }

  const readme = await readFile(resolve(root, "README.md"), "utf8");
  assert.ok(!readme.includes("\u2014"), "README.md must contain zero em dashes");

  const bundle = await readFile(resolve(root, "dist/index.mjs"), "utf8");
  assert.ok(!/["']node:/.test(bundle), "dist/index.mjs must have zero node:* imports");

  const dts = await readFile(resolve(root, "dist/index.d.ts"), "utf8");
  assert.equal(typeof looks, "number");
  for (const act of activities) {
    assert.ok(dts.includes(`"${act.equipment}"`), `dist/index.d.ts missing equipment "${act.equipment}"`);
    assert.ok(dts.includes(`"${act.wardrobe}"`), `dist/index.d.ts missing wardrobe "${act.wardrobe}"`);
  }
});

test("persona, wardrobe, youth safety, activities, and dialogue invariants hold", () => {
  const zermatt = locate({ lat: 46.0207, lon: 7.7491 });
  const waikiki = locate({ lat: 21.2766, lon: -157.8278 });
  const mumbai = locate({ lat: 19.076, lon: 72.8777 });
  const tokyo = locate({ lat: 35.6895, lon: 139.6917 });
  assert.ok(zermatt && waikiki && mumbai && tokyo);

  const p = persona(42, { location: zermatt });
  assert.equal(p.name, persona(42, { location: zermatt }).name);
  assert.equal(p.interests.length, 3);

  const ski = composeOutfit(p, {
    temperatureC: -6,
    snow: 0.85,
    biome: "alpine_snow",
    activity: "downhill_skiing",
    location: zermatt,
  });
  assert.equal(ski.crowd.tier, "snow");
  assert.equal(ski.crowd.headwear, "ski_helmet");
  assert.equal(ski.crowd.goggles, true);

  // Youth (< 18) never receive adult swimwear or cropped cuts across climates and locales.
  const forbidden = new Set([
    "bikini top",
    "bikini bottoms",
    "swim trunks",
    "slip dress",
    "crop top",
    "choli",
    "miniskirt",
    "sports bra",
    "camisole",
  ]);
  const youthEnvs = [
    { loc: waikiki, env: { temperatureC: 32, sun: 1, biome: "beach", activity: "beach_lounging", location: waikiki } },
    { loc: waikiki, env: { temperatureC: 14, sun: 0.6, biome: "beach", activity: "surfing", location: waikiki } },
    { loc: mumbai, env: { temperatureC: 33, sun: 0.95, biome: "urban", location: mumbai } },
  ];
  for (const yc of youthEnvs) {
    for (let s = 0; s < 30; s++) {
      const kid = persona(s * 31 + 7, {
        age: 8 + (s % 9),
        presentation: s % 2 === 0 ? "feminine" : "masculine",
        location: yc.loc,
      });
      const o = composeOutfit(kid, yc.env);
      for (const g of o.wears) {
        assert.ok(g.kind !== "bra" && g.kind !== "briefs", `youth got ${g.kind}`);
        assert.ok(!g.style || !forbidden.has(g.style), `youth got ${g.style}`);
      }
    }
  }

  assert.equal(activities.length, 57);
  assert.equal(Object.keys(activityDomains).length, 8);
  assert.ok(eligibleActivities({ domain: "alpine_winter", temperatureC: -5, snow: 0.8 }).length >= 6);
  assert.ok(eligibleActivities({ hasWater: true, temperatureC: 24 }).some((a) => a.id === "surfing"));

  const mem = new DialogueMemory();
  const a = persona(10, { location: zermatt });
  const b = persona(20, { location: zermatt });
  const chat = speakExchange(a, b, 0, { city: "Zermatt", temperatureC: -5, snow: 0.8, biome: "alpine_snow", activity: "downhill_skiing" }, mem);
  assert.ok(chat.lines.length >= 1);
  for (const [l1, l2] of chat.lines) {
    assert.ok(!/\$[abpftvdchj]/.test(l1) && !/\$[abpftvdchj]/.test(l2));
    assert.ok(!l1.includes("\u2014") && !l2.includes("\u2014"));
  }
  const jpSolo = speakSolo(persona(7, { location: tokyo }), 0, { city: "Tokyo", temperatureC: 22, biome: "urban" }, mem);
  assert.ok(jpSolo.length > 0 && /[\u3040-\u30ff\u4e00-\u9fff]/.test(jpSolo));

  const cast = population(1, zermatt);
  const res = cast.resident(0, { adult: true });
  const bundle = streetPortraitBundle(res.human);
  assert.ok(bundle.link && bundle.persona.name);
});

test("CLI commands and Node examples execute cleanly offline", () => {
  const run = (args) =>
    execFileSync(process.execPath, [cli, ...args], { encoding: "utf8", timeout: 15000 });

  assert.ok(JSON.parse(run(["persona", "42", "--lat", "46.02", "--lon", "7.75", "--json"])).persona.name);
  assert.equal(JSON.parse(run(["population", "--count", "4", "--lat", "21.28", "--lon", "-157.83", "--json"])).residents.length, 4);
  assert.equal(JSON.parse(run(["wardrobe", "17", "--temp", "-6", "--snow", "0.85", "--biome", "alpine_snow", "--activity", "downhill_skiing", "--json"])).outfit.crowd.headwear, "ski_helmet");
  assert.equal(JSON.parse(run(["dialogue", "12", "48", "--activity", "surfing", "--biome", "beach", "--temp", "28", "--rounds", "2", "--json"])).length, 2);
  assert.ok(JSON.parse(run(["activities", "--domain", "alpine_winter", "--temp", "-5", "--snow", "0.8", "--json"])).count >= 6);
  assert.ok(JSON.parse(run(["activities", "--water", "--temp", "24", "--json"])).activities.some((a) => a.id === "surfing"));
  assert.equal(JSON.parse(run(["spec", "77", "--lat", "35.69", "--lon", "139.70", "--temp", "12", "--rain", "0.8", "--biome", "urban"])).schema, "npc.ing/character-spec/v1");

  for (const ex of ["examples/world-crowd.mjs", "examples/organic-dialogue.mjs", "examples/weather-wardrobe.mjs"]) {
    const out = execFileSync(process.execPath, [resolve(root, ex)], { encoding: "utf8", timeout: 15000 });
    assert.ok(out.trim().length > 20, `${ex} produced empty output`);
  }
});

test("wearables dispose cleanly and TypeScript declarations typecheck strictly", async () => {
  const { buildHeadAccessories, disposeHeadAccessories } = await import("../dist/wearables.mjs");
  assert.equal(buildHeadAccessories({ headwear: "none", headwearColor: 0 }), undefined);
  const gear = buildHeadAccessories({ headwear: "ski_helmet", headwearColor: 0x1e5aa8, goggles: true, scarf: 0xd63c30 });
  assert.ok(gear);
  disposeHeadAccessories(gear);

  const tscBin = resolve(root, "node_modules/.bin/tsc");
  const hasTsc = await stat(tscBin).then(() => true, () => false);
  assert.ok(hasTsc, "expected devDependency typescript to be installed");

  const dir = await mkdtemp(join(tmpdir(), "npc-sdk-dts-"));
  try {
    // Use the files and export map a package consumer actually receives.
    const folder = join(dir, "node_modules/@npc.ing/sdk");
    await mkdir(folder, {recursive:true});
    const archive = execFileSync("npm", ["pack", "--cache", join(dir, "cache"), "--silent", "--offline", "--ignore-scripts", "--pack-destination", dir], {
      cwd: root, encoding:"utf8",
    }).trim();
    execFileSync("tar", ["-xzf", join(dir, archive), "--strip-components=1", "-C", folder]);
    await symlink(resolve("node_modules/three"),join(dir,"node_modules/three"),"dir");
    await symlink(resolve("node_modules/@types"),join(dir,"node_modules/@types"),"dir");
    const file = join(dir, "consumer.mts");
    await writeFile(
      file,
      `
      import {
        activities, activityById, activityDomains, composeOutfit, DialogueMemory,
        eligibleActivities, locate, looks, persona, population, speakExchange,
        speakSolo, streetPortraitBundle, type Archetype, type FashionStyle, type Character,
      } from "@npc.ing/sdk";
      import { buildHeadAccessories, disposeHeadAccessories } from "@npc.ing/sdk/wearables";
      import { client, newKey } from "@npc.ing/sdk/client";

      import { pack, unpack, character, type PackedCharacter } from "@npc.ing/sdk";
      const model = character(population(42).human(7));
      const saved: PackedCharacter = pack(model);
      // @ts-expect-error The packed representation is numeric.
      const bad: string = pack(model);
      if (!Array.isArray(saved) || !saved.every(Number.isFinite)) throw Error("pack");
      if (saved.length !== 10) throw Error("unexpected portrait length");
      for (const version of [saved.slice(0, 8), saved, [...saved, 1]]) {
        if (JSON.stringify(pack(unpack(version))) !== JSON.stringify(version)) throw Error("round trip");
      }
      const loc = locate({ lat: 46.02, lon: 7.75 });
      const p = persona(42, { location: loc });
      const a: Archetype = p.archetype;
      const f: FashionStyle = p.behavior.fashion;
      const n: number = looks;
      const mem = new DialogueMemory();
      const s: number = mem.seen("hi", "m");
      mem.record("hi", "m");
      const ex = speakExchange(p, undefined, 0, { biome: "alpine_snow" }, mem);
      const solo: string = speakSolo(p, 1, { biome: "alpine_snow" }, mem);
      const acts = eligibleActivities({ domain: "alpine_winter", temperatureC: -5, snow: 0.8 });
      const res = population(1, loc).resident(0, { adult: true });
      const bundle = streetPortraitBundle(res.human);
      const summary: string | undefined = bundle.outfit?.summary;
      const gear = buildHeadAccessories({ headwear: "beanie", headwearColor: 0x223344 });
      if (gear) disposeHeadAccessories(gear);
      const api = client(newKey());
      const job = api.job("11111111-1111-4111-8111-111111111111");
      const resume = async () => (await job.wait()).sha256.toUpperCase();
      void resume;
      let c: Character | undefined;
      void [activities, activityById, activityDomains, composeOutfit, a, f, n, s, ex, solo, acts, summary, api, c];
      `,
    );
    execFileSync(
      tscBin,
      ["--strict", "--target", "ES2022", "--module", "NodeNext", "--types", "three", file],
      { cwd: dir, encoding: "utf8", timeout: 90000 },
    );
    execFileSync(process.execPath, [join(dir, "consumer.mjs")], {cwd: dir, timeout: 15000});
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test("wardrobe uses the environment location without moving a resident's identity", () => {
  const singapore = locate({ lat: 1.35, lon: 103.82 });
  const tromso = locate({ lat: 69.65, lon: 18.96 });
  assert.ok(singapore && tromso);
  for (const place of [undefined, singapore]) {
    const cast = population(42, place);
    const home = cast.resident(0);
    assert.deepEqual(home.human, cast.human(0));
    if (!place) assert.deepEqual([home.human.seed, home.human.age, home.human.rig], [1612446537, 50, 2]);
    assert.deepEqual(home.outfit, composeOutfit(home.persona, { location: place }, { glasses: home.human.glasses }));
    for (const env of [{ location: singapore }, { location: tromso }, { location: tromso, temperatureC: 31 }, {}]) {
      const expected = composeOutfit(home.persona, { location: place, ...env }, { glasses: home.human.glasses });
      const visitor = cast.resident(0, { env });
      assert.deepEqual(visitor.persona, home.persona);
      assert.deepEqual(visitor.human, cast.human(0, undefined, false, env));
      assert.equal(visitor.human.rig, expected.crowd.rig);
      assert.deepEqual(visitor.outfit, expected);

      const pinned = cast.resident(1, { rig: 3, adult: true, env });
      assert.deepEqual(pinned.human, cast.human(1, 3, true));
      assert.deepEqual(pinned.outfit, composeOutfit(pinned.persona, { location: place, ...env }, { glasses: pinned.human.glasses }));
    }
  }
});
