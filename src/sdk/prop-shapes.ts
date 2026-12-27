// Copyright 2026 XTE Industries LLC
// SPDX-License-Identifier: MIT
import * as T from "three";
import type { HeadwearProp } from "./wardrobe";
import { buildHeadAccessories, disposeHeadAccessories } from "./headwear";

export type PropShape = "coffee_cup" | "stop_paddle" | "umbrella" | "phone" | "scarf" | "sunglasses" | "goggles" | Exclude<HeadwearProp, "none">;
const white = 0xffffff, enamel = 0xbe1725, nickel = 0xbcc1c3, rubber = 0x252a2e;
type Point = [number, number, number];

// Bake the small parts together once. A tint mask keeps lettering, shafts and
// other hardware independent of the owner's fabric color in one instanced draw.
class Parts {
  private vertices: number[] = [];
  private normals: number[] = [];
  private colors: number[] = [];
  private pigment: number[] = [];
  private faces: number[] = [];
  add(g: T.BufferGeometry, ink: number, dye = false) {
    const c = new T.Color(ink);
    const base = this.vertices.length / 3;
    const p = g.getAttribute("position"), n = g.getAttribute("normal");
    for (let i = 0; i < p.count; i++) {
      this.vertices.push(p.getX(i), p.getY(i), p.getZ(i));
      this.normals.push(n.getX(i), n.getY(i), n.getZ(i));
      this.colors.push(c.r, c.g, c.b);
      this.pigment.push(+dye);
    }
    if (g.index) for (let i = 0; i < g.index.count; i++) this.faces.push(base + g.index.getX(i));
    else for (let i = 0; i < p.count; i++) this.faces.push(base+i);
    g.dispose();
  }
  rod(a: Point, b: Point, radius: number, ink: number, sides = 6, open = false) {
    const from = new T.Vector3(...a), to = new T.Vector3(...b);
    const dir = to.clone().sub(from), mid = from.lerp(to, .5);
    const stem = new T.CylinderGeometry(radius, radius, dir.length(), sides, 1, open);
    stem.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0), dir.normalize()));
    this.add(stem.translate(mid.x,mid.y,mid.z), ink);
  }
  bake(name: string) {
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(this.vertices,3));
    g.setAttribute("normal", new T.Float32BufferAttribute(this.normals,3));
    g.setAttribute("color", new T.Float32BufferAttribute(this.colors,3));
    g.setAttribute("pigment", new T.Float32BufferAttribute(this.pigment,1));
    g.setIndex(this.faces);
    g.name = name;
    g.computeBoundingSphere();
    return g;
  }
}

// Outline letters in a 12 by 20 unit grid. No fonts, text atlas or DOM. Each
// side has its own outward winding so the legend reads correctly in traffic.
function stopText() {
  const loop = (d: number[]) => {
    const vertices: T.Vector2[] = [];
    for (let i=0; i<d.length; i+=2) vertices.push(new T.Vector2(d[i]!,d[i+1]!));
    return vertices;
  };
  const s = new T.Shape(loop([0,3,3,0,9,0,12,3,12,9,9,12,4,12,3,13,3,16,4,17,8,17,9,16,9,14,12,14,12,17,9,20,3,20,0,17,0,11,3,9,8,9,9,8,9,4,8,3,4,3,3,4,3,6,0,6]));
  const t = new T.Shape(loop([0,20,12,20,12,17,7.6,17,7.6,0,4.4,0,4.4,17,0,17]));
  const o = new T.Shape(loop([0,3,3,0,9,0,12,3,12,17,9,20,3,20,0,17]));
  o.holes.push(new T.Path(loop([3,4,3,16,4,17,8,17,9,16,9,4,8,3,4,3])));
  const p = new T.Shape(loop([0,0,3,0,3,8,9,8,12,11,12,17,9,20,0,20]));
  p.holes.push(new T.Path(loop([3,11,3,17,8,17,9,16,9,12,8,11])));
  return [s,t,o,p];
}

function paddle(parts: Parts) {
  // The hand wraps the grip at the origin. Keep the reflective perimeter
  // inside the rolled outer lip. The faces have real thickness at grazing angles.
  const height = .556;
  parts.rod([0,-.14,0],[0,.346,0],.0125,nickel,10);
  parts.rod([0,-.123,0],[0,.102,0],.017,rubber,10);
  for(const y of [-.13,.1,.283,.304]) parts.rod([0,y,0],[0,y+.009,0],.0185,y<0?rubber:0xeaba45,10);
  const plate = (flat: number, depth: number, color: number) => {
    const r = flat / (2*Math.cos(Math.PI/8));
    parts.add(new T.CylinderGeometry(r,r,depth,8,1,false,Math.PI/8).rotateZ(-Math.PI/2).translate(0,height,0),color);
  };
  plate(.466,.013,0x586371);
  plate(.461,.016,enamel);
  plate(.447,.020,white);
  plate(.418,.024,enamel);
  const type = stopText();
  for(const side of [-1,1]) {
    for(let i=0;i<type.length;i++) {
      const glyph = new T.ShapeGeometry(type[i]!).translate(14.6*i-27.9,-10,0).scale(.0065,.0065,1);
      parts.add(glyph.rotateY(side*Math.PI/2).translate(side*.015,height,0),white);
    }
    for (const y of [height-.169,height+.169]) {
      parts.add(new T.SphereGeometry(.005,8,5).scale(.46,1,1).translate(side*.013,y,0), nickel);
    }
  }
}

const swatches = [0xa14735,0x526a8a,0xf2e5d5,0x912f47,0x206c68,0xe2ab42,0x343345,0x7d99a1,0xd68091,0x77a36c,0x596076,0xf6c696];
/** Stable fabric and size for a resident across poses and detail levels. */
export function umbrellaStyle(seed: number): { color: number; width: number } {
  const unit = (v:number) => v-Math.floor(v);
  const n = unit(seed*.754877666+Math.sin(seed*537.1)*13.29);
  return {color: swatches[Math.floor(n*swatches.length)]!, width:.91+.17*unit(seed*83.23)};
}

function umbrella(parts: Parts, fine: boolean) {
  const point = (i:number, u:number, r:number):Point => {
    const a = (i+u)*Math.PI/4;
    const fold = Math.sin(u*Math.PI);
    const radius = .57*r*(1-.077*fold*r*r);
    const top = .86-.255*r*(.18+.82*r)+.021*r*r*fold;
    return [Math.cos(a)*radius,top,Math.sin(a)*radius];
  };
  const rows = fine ? [0,.33,.62,.83,.978,1] : [0,.62,1], cols = fine ? 4 : 2;
  for(let i=0;i<8;i++){
    const vertices:number[]=[], indices:number[]=[];
    for(let j=0;j<rows.length;j++) for(let k=0;k<=cols;k++){
      vertices.push(...point(i,k/cols,rows[j]!));
      const end = vertices.length/3-1;
      if(!j || !k)continue;
      indices.push(end-cols-2,end,end-1);
      if(j>1)indices.push(end-cols-2,end-cols-1,end);
    }
    const panel=new T.BufferGeometry();
    panel.setAttribute("position", new T.Float32BufferAttribute(vertices,3));
    panel.setIndex(indices);
    panel.computeVertexNormals();
    parts.add(panel, i%2===0 ? white:0xf1ede9, true);
    if(!fine)continue;
    const ribs = rows.map(r=>point(i,0,r)).map(([x,y,z])=>new T.Vector3(x,y-.004,z));
    parts.add(new T.TubeGeometry(new T.CatmullRomCurve3(ribs),4,.0032,3,false),rubber);
    parts.rod([0,.5,0],ribs[2]!.toArray(),.003,nickel,3,true);
  }
  parts.rod([0,fine?.04:-.07,0],[0,.87,0],.0085,nickel,fine?8:4,true);
  parts.rod([0,.855,0],[0,.896,0],.013,rubber,fine?6:3,!fine);
  if(fine){
    parts.rod([0,.482,0],[0,.527,0],.016,rubber);
    parts.rod([0,-.071,0],[0,.071,0],.017,rubber,8);
    parts.rod([0,.056,0],[0,.082,0],.018,nickel);
    const bend=new T.CatmullRomCurve3([[0,-.06],[0,-.103],[.019,-.137],[.054,-.136],[.074,-.094]].map(([x,y])=>new T.Vector3(x,y,0)));
    parts.add(new T.TubeGeometry(bend,10,.014,6,false),rubber);
  }
}

function coffee(parts: Parts) {
  // The sleeve is the origin. Raised lid, sipping lip, seam, and rolled base.
  const paper=0xf9eedc, lid=0x30282c;
  function ring(path: [number,number][], color: number, dye=false) {
    parts.add(new T.LatheGeometry(path.map(([r,y])=>new T.Vector2(r,y)), 24),color,dye);
  }
  ring([[.0004,-.048],[.027,-.048],[.027,-.055],[.029,-.055],[.039,.052],[.037,.053]],paper);
  ring([[.031,-.03],[.033,-.03],[.038,.026],[.035,.026]],0xbd804b,true);
  ring([[.037,.05],[.042,.05],[.042,.058],[.037,.059],[.036,.069],[.032,.069],
    [.028,.065],[.026,.066],[.0004,.066]],lid);
  parts.add(new T.SphereGeometry(.004,8,4).scale(.7,.22,1.7).translate(.033,.069,0),0x0c0909);
}

/** The screen faces -X. Place a live display at this offset from the grip. */
export const phoneScreen = { width: .069, height: .139, offset: .0075 } as const;

function phone(parts: Parts) {
  const edge=new T.Shape();
  edge.moveTo(-.03,-.075);
  edge.lineTo(.03,-.075);edge.quadraticCurveTo(.038,-.075,.038,-.067);
  edge.lineTo(.038,.067);edge.quadraticCurveTo(.038,.075,.03,.075);
  edge.lineTo(-.03,.075);edge.quadraticCurveTo(-.038,.075,-.038,.067);
  edge.lineTo(-.038,-.067);edge.quadraticCurveTo(-.038,-.075,-.03,-.075);
  parts.add(new T.ExtrudeGeometry(edge,{bevelEnabled:false,depth:.011,curveSegments:3}).translate(0,0,-.0055).rotateY(Math.PI/2),0x191e2a);
  parts.add(new T.BoxGeometry(.002,phoneScreen.height,phoneScreen.width).translate(.001-phoneScreen.offset,0,0),0x456688);
  for(const h of [.046,.062])parts.add(new T.CylinderGeometry(.007,.007,.003,8).rotateZ(Math.PI/2).translate(.006,h,.024),0x080d10);
}

/** A single indexed mesh in meters with the grip or skull at the origin.
 * +X is forward. Use one geometry per shape and share it across instances. */
export function buildPropGeometry(kind: PropShape, fine = true): T.BufferGeometry {
  const parts = new Parts();
  if(kind==="umbrella") umbrella(parts, fine);
  else if(kind==="stop_paddle") paddle(parts);
  else if(kind==="phone") phone(parts);
  else if(kind==="coffee_cup") coffee(parts);
  else {
    const scarf = kind==="scarf", shades = kind==="sunglasses", goggles = kind==="goggles";
    const source = buildHeadAccessories({headwear:scarf||shades||goggles?"none":kind, headwearColor:white,
      scarf:scarf?white:undefined,sunglasses:shades,goggles})!;
    source.updateMatrixWorld(true);
    source.traverse(o=>{
      if(o instanceof T.Mesh){
        const ink=o.material.color.getHex();
        parts.add(o.geometry.clone().applyMatrix4(o.matrixWorld).rotateY(Math.PI/2),ink,ink===white);
      }
    });
    disposeHeadAccessories(source);
  }
  return parts.bake(kind);
}

/** Apply the instance color to cloth only. Keep the base material white. */
export function propMaterial(): T.MeshPhongMaterial {
  const paint = new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:24,specular:0x28292a});
  paint.onBeforeCompile=shader=>{
    shader.vertexShader="attribute float pigment;\n"+shader.vertexShader.replace("#include <color_vertex>",
      "#include <color_vertex>\n#ifdef USE_INSTANCING_COLOR\nvColor.rgb=mix(color.rgb,vColor.rgb,pigment);\n#endif");
  };
  return paint;
}
