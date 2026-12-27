// Copyright 2026 XTE Industries LLC
// SPDX-License-Identifier: MIT
import { guest, shoeMask, sleeveMask, type Character } from "../cast/world";

export const baseHeight = 1.78;
// 8 calibrated crowd silhouettes (even = feminine frame, odd = masculine frame):
// 0, 6: feminine jacket/outerwear; 1, 3: masculine jacket/outerwear;
// 2, 5: tee + trousers; 4, 7: warm-weather / athletic top + shorts.
export const looks = 8;

export function outfit(i: number): Character {
  if (!Number.isInteger(i) || i < 0 || i >= looks) throw new RangeError("Unknown human rig");
  const model = guest(i).character;
  model.size = 100;
  model.clothes.pattern = 0;
  model.clothes.accessory = 0;
  // A single outfit travels from the instanced mesh to the close-up rig.
  model.clothes.top = [1, 6, 0, 2, 10, 0, 1, 10][i]!;
  model.clothes.bottom = [2, 0, 0, 0, 1, 2, 0, 1][i]!;
  const shoes = shoeMask(model.clothes.wear, [2, 3, 4, 2, 3, 2, 2, 4][i]!);
  model.clothes.wear = sleeveMask(shoes, [0, 2, 0, 0, 0, 0, 1, 0][i]!);
  return model;
}
