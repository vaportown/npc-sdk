// Copyright 2026 XTE Industries LLC
// SPDX-License-Identifier: MIT

export type WaterGear = "kayak_paddle" | "fishing_rod" | "kite_bar" | "sculling_oars";
export type WaterGearPoint = [number, number, number];
export type WaterGearSection = readonly [z: number, y: number, halfWidth: number, halfHeight: number];

/** Coordinates are in metres, +Y up. Colors are sRGB integers. Boxes start
 * at the centre of their bottom face. Sweep ellipses in order along Z,
 * capping both ends. The color callback receives the folded angular index
 * (0 on either side of the top seam) and the ending section of each strip. */
export interface WaterGearPainter {
  bar(from: WaterGearPoint, to: WaterGearPoint, radius: number, color: number): void;
  box(x: number, y: number, z: number, width: number, height: number, depth: number, color: number): void;
  quad(a: WaterGearPoint, b: WaterGearPoint, c: WaterGearPoint, d: WaterGearPoint, color: number): void;
  triangle(a: WaterGearPoint, b: WaterGearPoint, c: WaterGearPoint, color: number): void;
  sweep(origin: WaterGearPoint, sections: WaterGearSection[], color: (side: number, section: number) => number, sides: number): void;
}

const carbon = 0x202d37, navy = 0x254155, wood = 0xc6905f, metal = 0x738589, red = 0xcb5340;

/** Draw in the prop frame. Place the kayak grips at Z ±0.36, the kite
 * bar across X, and the rod butt at the origin pointing toward -X.
 * Sculling blades extend to either side of the centre between the handles. */
export function drawWaterGear(kind: WaterGear, paint: WaterGearPainter, origin: WaterGearPoint = [0, 0, 0]) {
  const [x, y, z] = origin;
  const point = (a: number, b: number, c = 0): WaterGearPoint => [x+a, y+b, z+c];
  if (kind === "kite_bar") {
    paint.bar(point(-.24,0), point(.24,0), .019, carbon);
  } else if (kind === "sculling_oars") {
    for (const sign of [-1, 1]) {
      paint.bar(point(.16*sign,0), point(2.25*sign,-.38,.82), .016, wood);
      paint.bar(point(.15*sign,.002,-.004), point(.41*sign,-.046,.10), .024, carbon);
      paint.box(x+2.32*sign, y-.41, z+.84, .42, .025, .12, red);
    }
  } else if (kind === "fishing_rod") {
    const grip = (d: number) => point(-d, d*1.67/2.05);
    const tip = point(-2.91,1.9);
    paint.bar(grip(-.045), grip(.228), .014, wood);
    paint.bar(grip(.228), grip(.262), .016, metal);
    paint.bar(grip(.262), grip(2.05), .01, navy);
    paint.bar(grip(2.05), tip, .006, navy);
    paint.bar(tip, point(-4.6,-1.22), .002, 0xfff4dc);
    // The spool turns across the shaft below the reel seat.
    paint.bar(grip(.244), point(-.251,.107), .009, carbon);
    const rim = (i: number, offset: number) =>
      point(.048*Math.sin(i*Math.PI/6)-.251, .048*Math.cos(i*Math.PI/6)+.107, offset);
    for (let i=0; i<12; i++) {
      paint.quad(rim(i,.032),rim(i+1,.032),rim(i+1,-.032),rim(i,-.032),metal);
      // The rim advances clockwise as seen from +Z.
      paint.triangle(rim(i,-.032),rim(i+1,-.032),point(-.251,.107,-.041),carbon);
      paint.triangle(rim(i+1,.032),rim(i,.032),point(-.251,.107,.041),carbon);
    }
    paint.box(x-4.6,y-1.33,z,.12,.27,.12,red);
  } else if (kind === "kayak_paddle") {
    paint.sweep(origin,[[-.843,0,.016,.016],[.843,0,.016,.016]],()=>carbon,10);
    for (const sign of [-1,1]) {
      const section = (along: number, width: number, height: number, camber = 0): WaterGearSection =>
        [sign*along,camber,width,height];
      paint.sweep(origin,[section(.257,.018,.018),section(.464,.018,.018)],()=>navy,10);
      paint.sweep(origin,[section(.674,.019,.019),section(.686,.04,.04),section(.696,.02,.02)],()=>carbon,10);
      paint.sweep(origin,[
        section(.727,.017,.017),section(.81,.032,.017),section(.91,.067,.013),
        section(1.045,.087,.009,.008),section(1.141,.086,.008,.014),section(1.19,.047,.006,.022),
      ], (side,i)=>i===5 ? 0xe05b24 : side===0 ? 0xffd769 : 0xf3ae34, 10);
    }
  }
}
