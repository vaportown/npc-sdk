// Copyright 2026 XTE Industries LLC
// SPDX-License-Identifier: FSL-1.1-MIT

import type { Swimwear } from "./swimming";
import { guest, pants, shirts } from "../cast/world";
import { character, looks, outfit, type Human } from "../sdk";
import { colors, tones } from "../vendor/world/look";

export type StreetStyle = {
  height: number;
  skin: number;
  coat: number;
  pants: number;
  top: number;
  print?: number;
  human?: Human;
};

export { looks, outfit };
export const look = (seed: number) =>
  Math.abs(Math.floor(seed * 65537) % 997) % looks;

// The street simulation uses RGB swatches. Resolve them to the same
// wardrobe as the close-up actor before either renderer picks a colour.
function swatches(
  palette: readonly (readonly [string, string, ...unknown[]])[],
) {
  const choices = palette.map(([, hex]) => parseInt(hex.slice(1), 16));
  const cache = new Map<number, number>();
  return (rgb: number) => {
    const known = cache.get(rgb);
    if (known !== undefined) return known;
    let best = Infinity,
      index = 0;
    for (let i = 0; i < choices.length; i++) {
      const ink = choices[i]!;
      const difference = (shift: number) =>
        ((rgb >> shift) & 255) - ((ink >> shift) & 255);
      const d = difference(0) ** 2 + difference(8) ** 2 + difference(16) ** 2;
      if (d < best) {
        best = d;
        index = i;
      }
    }
    if (cache.size < 256) cache.set(rgb, index);
    return index;
  };
}
export const tone = swatches(tones);
export const locks = swatches(colors);
export const shirt = swatches(shirts);
export const trouser = swatches(pants);

export function pedestrian(seed: number, style: StreetStyle) {
  const model = style.human ? character(style.human) : outfit(look(seed));
  // The actor applies the same height multiplier as the instanced body.
  model.size = 100;
  // Both street renderers print the garment in the same shader.
  model.clothes.pattern = 0;
  model.colors.tone = tone(style.skin);
  model.colors.hair = locks(style.top);
  model.clothes.shirt = shirt(style.coat);
  model.clothes.pants = trouser(style.pants);
  return model;
}

// Keep the shore wardrobe out of the street download. Even indices use
// Mira's bind pose, odd indices use Theo's, as in the street wardrobe.
export const suits = {
  "two-piece": 0,
  trunks: 1,
  "one-piece": 2,
  wetsuit: 3,
} as const satisfies Record<Swimwear, number>;

export function swimOutfit(i: number) {
  const model = guest(i).character;
  model.size = 100;
  model.shape.style = [4, 1, 4, 6][i]!;
  model.colors.beard = 0;
  model.clothes = {
    ...model.clothes,
    top: [9, 0, 0, 1][i]!,
    bottom: i === suits.wetsuit ? 0 : 1,
    wear: 1,
    pattern: 0,
    accessory: 0,
  };
  return model;
}
