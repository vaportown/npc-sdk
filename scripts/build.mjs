#!/usr/bin/env node
// Copyright 2026 XTE Industries LLC
// SPDX-License-Identifier: MIT
// Builds the standalone publish-ready @npc.ing/sdk package in dist/.

import { build } from "esbuild";
import { declarations } from "./declarations.mjs";
import { copyFile, mkdir, writeFile } from "node:fs/promises";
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
    js: "// @npc.ing/sdk - Open-source procedural character, persona, dialogue, wardrobe, and activity engine.\n// License: MIT (see LICENSE.md and NOTICE.md).",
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

// The core must typecheck without Three.js or Studio installed.
const {core, wearables} = await declarations();
await writeFile(resolve(dist, "index.d.ts"), core);
await writeFile(resolve(dist, "wearables.d.ts"), wearables);
await copyFile(resolve("scripts/types/client.d.ts"), resolve(dist, "client.d.ts"));

console.log("Built @npc.ing/sdk into dist/");
