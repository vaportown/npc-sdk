// Copyright 2026 XTE Industries LLC
// SPDX-License-Identifier: MIT

import type { ActivityPart } from "./activity-parts";

/** Diameter in metres and color as an sRGB integer. */
export interface ParkBall {
  readonly diameter: number;
  readonly color: number;
}

const ball = (diameter: number, color: number): ParkBall => Object.freeze({ diameter, color });

/** Render a single ball at the centre of its flight or bounce. */
export const parkBalls = Object.freeze({
  fetch: ball(.119, 0xd0ed39),
  soccer: ball(.22, 0xf7e9cf),
  tennis: ball(.107, 0xe8fd45),
  basketball: ball(.125, 0xe06628),
  volleyball: ball(.115, 0xf8f6ec),
  cricket: ball(.065, 0xb52424),
  baseball: ball(.065, 0xf9f7f2),
  golf: ball(.05, 0xffffff),
});

const mats = [0x6d5ca8, 0x2e857a, 0xc96b5c, 0x3d73a6, 0x5a8c62];
const kites = [0xe54d3c, 0xf3b22d, 0x2793a8, 0x8f4fa8, 0x3fa35b];
const paint = (colors: number[], seed: number) => colors[Math.floor((seed - Math.floor(seed)) * colors.length)]!;

/** Draw under the feet and return the height to add to the person's root.
 * A push-up needs more room behind the hips to support the toes. */
export function drawExerciseMat(part: ActivityPart, seed = 0, pose: "yoga" | "pushup" = "yoga") {
  const thickness = .02, prone = pose === "pushup";
  part(prone ? -.12 : 0, thickness / 2, 0, 1.96, thickness, .75, prone ? 0x374754 : paint(mats, seed));
  return thickness;
}

/** The origin follows the centre of the disc in flight. */
export function drawFlyingDisc(part: ActivityPart) {
  part(0, 0, 0, .28, .035, .28, 0xf24e35);
}

/** Place the origin at the kite's centre. Supply spread in radians and the
 * sideways flutter in metres of tail sections 1 through 3, nearest first. */
export function drawKite(part: ActivityPart, seed = 0, spread = 0, flutter?: (section: number) => number) {
  part(0, 0, 0, .62, .62, .04, paint(kites, seed), -.45, spread);
  for (let k = 1; k <= 3; k++) part(-k * .28, -k * .48, flutter?.(k) ?? 0, .08, .36, .04, 0xf8f4e8);
}

/** Place the easel ahead of the artist, with the canvas facing back. */
export function drawEasel(part: ActivityPart, forward = .72, painted = true) {
  part(forward + .06, .72, 0, .08, 1.45, .08, 0x8a613b, -.12);
  part(forward, 1.16, 0, .05, .62, .78, 0xf6efe0, -.12);
  if (painted) part(forward - .03, 1.16, 0, .02, .48, .62, 0x4c87a8, -.12);
}

/** Place the open case just ahead of the musician's right foot. */
export function drawGuitarCase(part: ActivityPart, forward = .55) {
  part(forward, .08, .18, .68, .12, .32, 0x3d2a20);
}

/** Place beside the angler, behind the casting hand. */
export function drawTackleBox(part: ActivityPart) {
  part(-.5, .18, .55, .44, .34, .28, 0x2d687d);
}

/** Place to the right of the workers' shared picking position. */
export function drawHarvestCrate(part: ActivityPart) {
  part(0, .22, .9, .68, .44, .48, 0xa87643);
}
