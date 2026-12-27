// Copyright 2026 XTE Industries LLC
// SPDX-License-Identifier: MIT
import type { ActivityPart } from "./activity-parts";
import type { PropPainter, PropPoint } from "./hand-props";

export const groceries = {
  orange: {diameter: .16, color: 0xf08c24},
  apple: {diameter: .17, color: 0xd1382c},
} as const;

export const deliveryParcel = {
  meal: 0xe8a132,
  package: 0xbb7950,
  drone: {length: .37, height: .3, width: .34},
  android: {length: .343, height: .285, width: .378},
} as const;

/** The two pages and the river crossing them pivot about a shared crease. */
export function drawFoldedMap(part: ActivityPart, tilt = 0) {
  for (const side of [-1,1]) {
    const angle = tilt-side*.28, x = side*.095*Math.cos(angle), y = -side*.095*Math.sin(angle);
    part(x,y,0,.19,.004,.26,side<0 ? 0xf5f0d9 : 0xd4e6b4,angle);
    part(x,y+.003,.027,.19,.002,.019,0x4c9fc1,angle);
  }
}

/** A traffic-facing hand signal with a high-visibility uniform. */
export const crossingGuard = {
  shirt: 0xe2ec38,
  headwear: "cap",
  headwearColor: 0xe9e842,
  signal: "stop_paddle",
} as const;

export type WalkingProp = "phone" | "umbrella" | "none";
export interface WalkStart {
  readonly speed: number;
  readonly talking: boolean;
  readonly rain: number;
  readonly umbrella?: boolean;
  /** Stable, independent uniform samples in [0, 1) for a person. */
  readonly umbrellaRoll: number;
  readonly phoneRoll: number;
}

/** Choose once on entering view, including the empty-handed case. A scripted
 * hand contact takes precedence until the hand is available again. */
export function walkingProp(start: WalkStart): WalkingProp {
  if (start.talking || start.speed > 1.85) return "none";
  if (start.rain > .03 && (start.umbrella ?? start.umbrellaRoll < Math.min(.82, .38 + start.rain)))
    return "umbrella";
  return start.phoneRoll < .19 ? "phone" : "none";
}

/** The palm and collar are expressed in the same frame, in metres. */
export function drawLeash(paint: PropPainter, palm: PropPoint, collar: PropPoint) {
  paint.link(palm.x, palm.y, palm.z, collar.x, collar.y, collar.z, .021, 0x762f2a);
}
