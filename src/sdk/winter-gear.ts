// Copyright 2026 XTE Industries LLC
// SPDX-License-Identifier: MIT

import type { ActivityPart } from "./activity-parts";
import type { PropPoint } from "./hand-props";

export type WinterGear = "skis_poles" | "nordic_skis" | "snowboard" | "snowshoes_poles" | "ice_skates" | "sled" | "snowmobile";
/** Ankle joints in the rider's local pose, before applying the ground offset. */
export type WinterBoots = readonly [left: PropPoint, right: PropPoint];

const colors = [0xd63c30, 0x1e5aa8, 0xf2ae2e, 0x1a8f8c, 0x7b3b75, 0xe86c2f, 0x262930];
const sledColors = [0xc83e32, 0x2a669c, 0x9b683b, 0x2c7d55];
const rubber = 0x1d1f24, steel = 0x909ba5, frame = 0x3b424d;
const stance: WinterBoots = [{ x: .034, y: .072, z: -.156 }, { x: .034, y: .072, z: .156 }];

/** Draw at ground level in the rider's heading. Poles follow the hands separately.
 * Pass both ankles to follow a stride. The default stance is a downhill tuck. */
export function drawWinterGear(kind: WinterGear, part: ActivityPart, seed: number, night = 0, boots: WinterBoots = stance) {
  const palette = kind === "sled" ? sledColors : colors;
  const paint = palette[Math.floor((seed - Math.floor(seed)) * palette.length)]!;
  if (kind === "snowmobile") return snowmobile(part, paint, night);
  if (kind === "sled") {
    for (let i = -1; i <= 1; i++) part(.05, .12, i*.16, 1.15, .052, .15, paint);
    for (const side of [-1, 1]) {
      part(.05, .023, side*.21, 1.13, .035, .04, steel);
      part(.666, .072, side*.21, .166, .035, .04, steel, -.68);
      part(.05+side*.36, .067, 0, .07, .061, .456, frame);
    }
    part(.716, .13, 0, .056, .043, .51, paint);
    return;
  }
  if (kind === "snowboard") {
    part(.02, .019, 0, 1.36, .032, .29, paint);
    for (const end of [-1, 1]) {
      part(.02 + end*.726, .041, 0, .111, .031, .263, paint, -.39*end);
      part(.23*end, .048, .044*end, .145, .029, .21, rubber);
    }
    return;
  }
  for (const { x, y, z } of boots) {
    const lift = Math.max(0, y - .072);
    if (kind === "ice_skates") {
      part(x+.04, lift+.012, z, .303, .021, .01, steel);
      part(x+.04, lift+.03, z, .245, .022, .048, frame);
    } else if (kind === "snowshoes_poles") {
      part(x-.034, lift+.016, z, .515, .022, .218, frame);
      part(x+.286, lift+.034, z, .14, .024, .183, frame, -.26);
      for (const side of [-1, 1]) part(x-.035, lift+.023, z+side*.108, .55, .034, .021, steel);
      part(x+.05, lift+.044, z, .139, .039, .148, rubber);
    } else {
      const nordic = kind === "nordic_skis";
      const length = nordic ? 1.76 : 1.6, width = nordic ? .075 : .11;
      part(x, lift+.015, z, length, .025, width, paint);
      part(x+length/2+.056, lift+.042, z, .134, .025, width*.92, paint, -.43);
      part(x+.036, lift+.039, z, .232, .029, width, rubber);
    }
  }
}

function snowmobile(part: ActivityPart, paint: number, night: number) {
  // Track, exposed lugs, tunnel, mud flap and tail light.
  part(-.491, .138, 0, 1.122, .218, .397, rubber);
  for (let i = 0; i < 6; i++) part(-.966+.19*i, .025, 0, .067, .044, .42, frame);
  part(-.472, .324, 0, 1.22, .142, .467, frame, -.075);
  part(-1.062, .212, 0, .035, .296, .453, rubber, .29);
  part(-1.085, .389, 0, .045, .058, .248, 0xbc2c21);
  // Saddle, fuel tank and a stepped, sloping cowl ahead of the rider's knees.
  part(-.255, .475, 0, .809, .207, .32, paint);
  part(-.223, .589, 0, .756, .116, .321, 0x292b30, .083);
  part(.261, .463, 0, .284, .46, .274, paint, .197);
  part(.723, .397, 0, .736, .315, .57, frame);
  part(.756, .622, 0, .8, .292, .596, paint, .212);
  part(1.111, .495, 0, .247, .196, .463, paint, .273);
  part(.625, .92, 0, .038, .356, .483, 0x304353, -.459);
  part(.431, .9, 0, .048, .402, .056, steel, -.209);
  part(.39, 1.09, 0, .027, .027, .51, steel);
  for (const side of [-1, 1]) {
    part(.39, 1.09, side*.229, .043, .044, .135, rubber);
    part(.064, .187, side*.233, .681, .034, .175, frame);
    part(.776, .624, side*.299, .317, .115, .016, rubber, .212);
    part(.798, .624, side*.31, .24, .017, .012, steel, .212);
    part(1.19, .593, side*.156, .056, .08, .138, night > .25 ? 0xfff3c4 : 0xa6b6be, -.223);
    // Inclined suspension struts meet the raised rib on each steering ski.
    part(.776, .232, side*.364, .055, .368, .051, steel, -.212, -side*.497);
    part(.806, .09, side*.444, .351, .066, .055, paint);
    part(.849, .037, side*.444, .926, .047, .143, rubber);
    part(1.369, .075, side*.444, .162, .045, .129, rubber, -.526);
  }
}
