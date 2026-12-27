// Copyright 2026 XTE Industries LLC
// SPDX-License-Identifier: MIT

import assert from "node:assert/strict";
import { test } from "node:test";
import { composeOutfit, persona } from "../dist/index.mjs";

test("rain changes a mild outfit at 0.08 and snow takes priority at 0.12", () => {
  const resident = persona(42);
  const tier = (rain, snow, temperatureC = 20) =>
    composeOutfit(resident, { rain, snow, temperatureC, biome: "urban" }).crowd.tier;
  assert.equal(tier(0.079, 0.119), "mild");
  assert.equal(tier(0.08, 0.119), "rain");
  assert.equal(tier(0.08, 0.12), "snow");
  assert.equal(tier(0, 0.12), "snow");
  assert.equal(tier(0, 0, 1.5), "snow");
  assert.equal(tier(0, 0, 1.51), "cold");
});
