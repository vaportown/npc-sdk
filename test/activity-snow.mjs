// Copyright 2026 XTE Industries LLC
// SPDX-License-Identifier: MIT

import assert from "node:assert/strict";

// Shared across the standalone and Studio builds of @npc.ing/sdk.
export function checkSnowFilters(eligibleActivities) {
  const domain = "alpine_winter";
  const winter = { domain, temperatureC: -4 };
  const skis = (list) => list.some((a) => a.id === "downhill_skiing");
  for (const biome of ["mountain", "alpine_snow"]) {
    for (const [snow, enough] of [[0, false], [0.079, false], [0.08, true], [0.8, true]]) {
      const query = { biome, snow, temperatureC: -4 };
      const available = eligibleActivities(query);
      const filtered = eligibleActivities({ ...query, domain });
      assert.deepEqual(filtered, available.filter((a) => a.domain === domain), JSON.stringify(query));
      assert.equal(skis(filtered), enough);
      if (!enough) assert.ok(filtered.every((a) => !a.requiresSnow));
      if (biome === "alpine_snow") assert.ok(filtered.some((a) => a.id === "ice_skating"));
    }
  }
  // Without a measurement, a winter domain or snowy biome suggests snow.
  assert.ok(skis(eligibleActivities({ ...winter, biome: "mountain" })));
  assert.ok(skis(eligibleActivities({ biome: "alpine_snow", temperatureC: -4 })));
  assert.equal(skis(eligibleActivities({ biome: "mountain", temperatureC: -4 })), false);
}
