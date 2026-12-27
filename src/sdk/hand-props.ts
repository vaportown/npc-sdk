// Copyright 2026 XTE Industries LLC
// SPDX-License-Identifier: MIT

export type HandProp = "cup" | "meal" | "bag" | "hammer" | "racket" | "ski_poles" | "trekking_poles"
  | "bat" | "golf_club" | "fishing_rod" | "guitar" | "paintbrush" | "binoculars" | "camera" | "shovel" | "paddle";
export interface PropPoint { readonly x: number; readonly y: number; readonly z: number }
export interface PropPainter {
  part(x: number, y: number, z: number, length: number, height: number, width: number, color: number, tilt?: number): void;
  link(x: number, y: number, z: number, endX: number, endY: number, endZ: number, diameter: number, color: number): void;
}

const bagDrop = .318, bagHeight = .43;

/** Move a bag continuously from a palm to the ground in the same frame.
 * A value of one sets the bottom flush with the pavement. */
export function setDownBag(palm: PropPoint, amount: number): PropPoint {
  const weight = Math.min(1, Math.max(0, amount));
  return {
    x: palm.x + (.45-palm.x)*weight,
    y: palm.y + (bagDrop+bagHeight/2-palm.y)*weight,
    z: palm.z + (.31-palm.z)*weight,
  };
}

/** Submit one tool to a crowd renderer. Both palms and the ground are in the
 * same +X forward frame in meters. Tool tips follow the second palm when held. */
export function drawHandProp(item: HandProp, paint: PropPainter, palm: PropPoint, other?: PropPoint, tilt = 0) {
  const { x, y, z } = palm;
  const wood = 0x95613d, black = 0x282933, steel = 0x67717a;
  const ax = other ? other.x-x : .12, ay = other ? other.y-y : .14, az = other ? other.z-z : -.12;
  function layer(h: number, diameter: number, thickness: number, color: number) {
    paint.part(x+h*Math.sin(tilt),y+h*Math.cos(tilt),z,diameter,thickness,diameter,color,tilt);
  }
  switch (item) {
    case "cup":
      layer(0,.069,.122,0xf9eedc);
      layer(.059,.082,.014,0x372e26);
      layer(-.005,.073,.056,0xb97142);
      break;
    case "bag":
      paint.part(x,y-bagDrop,z+.04,.36,bagHeight,.173,0xdfad72);
      for (const side of [-1,1]) paint.link(x,y,z,x+side*.115,y-.17,z+.04,.023,0x563c22);
      break;
    case "meal":
      paint.part(x,y,z,.157,.065,.164,0xd28149);
      paint.part(x,y+.008,z,.161,.019,.166,0x789c40);
      break;
    case "hammer":
      paint.part(x,y+.045,z,.044,.33,.042,wood);
      paint.part(x,y+.19,z,.19,.068,.063,steel);
      break;
    case "racket":
      paint.link(x,y,z,x+.27,y+.13,z,.048,black);
      paint.part(x+.39,y+.19,z,.32,.43,.05,0xdf5637,-.4);
      paint.part(x+.39,y+.19,z,.272,.377,.058,0xe9e8db,-.4);
      break;
    case "ski_poles":
    case "trekking_poles":
      paint.link(x,y+.08,z,x-.24,.03,z+.05,.024,item==="ski_poles"?0xd73439:steel);
      paint.part(x-.22,.08,z+.04,.09,.02,.09,black);
      break;
    case "bat":
    case "golf_club": {
      const iron = item==="golf_club";
      const far = (iron?-.85:.66)/Math.max(.001,Math.hypot(ax,ay,az));
      const near = iron?1.55:-.67;
      paint.link(x+ax*near,y+ay*near,z+az*near,x+ax*far,y+ay*far,z+az*far,iron?.024:.055,iron?steel:0xbf9054);
      if(iron)paint.part(x+ax*far,y+ay*far,z+az*far,.13,.055,.065,black);
      break;
    }
    case "fishing_rod": {
      const tip = [x+7.5*ax,y+7.5*ay,z+7.5*az] as const;
      paint.link(x,y,z,...tip,.022,0x304450);
      paint.link(...tip,tip[0]+.1,-.2,tip[2],.01,0xd8e0e6);
      break;
    }
    case "guitar":
      paint.part(x-.027,y-.018,z,.107,.307,.331,0xba6f35,.13);
      paint.part(x+.031,y,z,.01,.089,.089,0x392519);
      paint.link(x-.013,y+.018,z-.086,x-.013,y+.166,z-.626,.055,wood);
      break;
    case "paintbrush":
      paint.link(x,y,z,x+.26,y+.08,z,.018,wood);
      paint.part(x+.28,y+.09,z,.05,.028,.028,0xce4324);
      break;
    case "binoculars":
      for (const a of [-.038,.038]) paint.part(x+.016,y,z+a,.138,.068,.068,black);
      paint.part(x,y,z,.065,.034,.062,0x373943);
      break;
    case "camera":
      paint.part(x,y,z,.074,.093,.151,black);
      paint.part(x+.047,y,z,.072,.064,.064,steel);
      break;
    case "shovel": {
      const extension = Math.min(5,(y-.096)/Math.max(.1,-ay));
      paint.link(x,y,z,x+ax*extension,.1,z+az*extension,.032,wood);
      paint.part(x+ax*extension,.117,z+az*extension,.18,.218,.046,steel,.2);
      break;
    }
    case "paddle":
      paint.link(x+ax,y+ay,z+az,x-2.6*ax,y-.86,z-2.6*az,.03,steel);
      paint.part(x-2.6*ax,y-.86,z-2.6*az,.14,.38,.035,0xe4562f);
      break;
  }
}
