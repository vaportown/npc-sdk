// Copyright 2026 XTE Industries LLC
// SPDX-License-Identifier: MIT
import type { PropPainter, PropPoint } from "./hand-props";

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
