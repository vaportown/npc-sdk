// Copyright 2026 XTE Industries LLC
// SPDX-License-Identifier: MIT

/** Emit a box in metres relative to the wearer or the ground under them.
 * +X is forward, +Y is up and +Z is right. Tilt leans the top forward,
 * spread leans it right. Both angles are in radians. */
export type ActivityPart = (x: number, y: number, z: number, length: number,
  height: number, width: number, color: number, tilt?: number, spread?: number) => void;
