// Copyright 2026 XTE Industries LLC
// SPDX-License-Identifier: MIT

import type { ActivityPart } from "./activity-parts";
import type { PropPoint } from "./hand-props";

const grip = 0x262527, truck = 0xa1a5a8, urethane = 0xf8e7be;

/** Height of the flat riding surface above the ground in metres. */
export const skateboardHeight = .11;

/** Ground at Y=0, grip tape at Y=0.11 m. Tilt the whole assembly about
 * the centre of the grip tape. Positive angles lower the front wheels. */
export function drawSkateboard(part: ActivityPart, paint: number, tilt = 0) {
  const c = Math.cos(tilt), s = Math.sin(tilt);
  function place(x: number, y: number, z: number, length: number, height: number, width: number,
    color: number, kick = 0) {
    const offset = y - skateboardHeight;
    part(c*x + s*offset, skateboardHeight + c*offset - s*x, z, length, height, width, color, tilt + kick);
  }
  place(0, .094, 0, .706, .024, .229, paint);
  place(0, .106, 0, .695, .008, .223, grip);
  for (const end of [-1, 1]) {
    place(.368*end, .114, 0, .138, .024, .218, paint, -.33*end);
    place(.245*end, .055, 0, .045, .056, .202, truck);
    for (const side of [-1, 1]) place(.245*end, .036, .09*side, .072, .072, .046, urethane);
  }
}

/** Fit one skate under the sole of a shoe, 0.102 m above wheel contact.
 * The distant wheel strip has the same footprint as the three wheels. */
export function drawInlineSkate(part: ActivityPart, paint: number, sole: PropPoint, near = true) {
  const { x, y, z } = sole;
  part(x, y-.019, z, .283, .038, .054, grip);
  if (near) {
    for (let i = -1; i <= 1; i++) part(x+i*.094, y-.061, z, .082, .082, .037, paint);
  } else part(x, y-.061, z, .27, .082, .037, paint);
}
