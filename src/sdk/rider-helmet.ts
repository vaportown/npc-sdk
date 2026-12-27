// Copyright 2026 XTE Industries LLC
// SPDX-License-Identifier: MIT

export type HelmetPoint = readonly [number, number, number];

export interface RiderHelmetPainter {
  shell(center: HelmetPoint, radii: HelmetPoint): void;
  visor(center: HelmetPoint, radii: HelmetPoint): void;
  trim(path: readonly HelmetPoint[], halfWidths: readonly number[], halfHeights: readonly number[]): void;
}

/** Draw a full-face helmet in metres relative to the rider's neck.
 * +X is forward and +Y is up. Trim follows the visor to each hinge. */
export function drawRiderHelmet(
  paint: RiderHelmetPainter,
  [x, y, z]: HelmetPoint,
  detail: "near" | "far" | "shadow" = "near",
) {
  if (detail === "shadow") {
    paint.shell([x + .03, y + .16, z], [.125, .14, .11]);
    return;
  }
  paint.shell([x + .03, y + .17, z], [.135, .13, .118]);
  paint.visor([x + .085, y + .14, z], [.085, .07, .092]);
  if (detail === "near") for (const sign of [-1, 1]) {
    paint.trim([
      [x + .165, y + .175, z],
      [x + .139, y + .187, z + sign * .069],
      [x + .061, y + .18, z + sign * .115],
    ], [.005, .007, .007], [.006, .006, .008]);
  }
}
