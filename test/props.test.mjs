// Copyright 2026 XTE Industries LLC
// SPDX-License-Identifier: MIT
import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { crossingGuard, buildPropGeometry, drawHandProp, propMaterial, umbrellaStyle, drawRiderHelmet, drawWaterGear, walkingProp, drawLeash, phoneScreen } from "@npc.ing/sdk/wearables";

test("the stop paddle has an octagonal rim and a legible legend on each side", () => {
  assert.equal(crossingGuard.signal,"stop_paddle");
  assert.equal(crossingGuard.headwear,"cap");
  const g = buildPropGeometry(crossingGuard.signal);
  const p = g.getAttribute("position"), ink = g.getAttribute("color");
  const rim = new Set(), faces = [[], []];
  for (let i = 0; i < p.count; ++i) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    if (Math.hypot(y-.556,z) > .251 && y > .318)
      rim.add([y,z].map(v => Math.round(v*1000)).join(","));
    if (Math.abs(y-.556) < .08 && Math.abs(x) > .014 && ink.getY(i) === 1)
      faces[+(x>0)].push([Math.round(z*Math.sign(x)*10000), Math.round(y*10000)]);
  }
  assert.equal(rim.size, 8);
  assert.ok(faces[0].length > 40);
  assert.deepEqual(faces[0],faces[1]);
  g.dispose();
});

test("the prop library returns one indexed mesh per kind in the wearer's frame", () => {
  for (const kind of ["coffee_cup","phone","umbrella","stop_paddle","goggles","sunglasses","scarf",
                      "cap","beanie","sun_hat","hard_hat","bike_helmet","ski_helmet"]) {
    const g = buildPropGeometry(kind);
    assert.ok(g.index.count > 0 && g.index.count%3 === 0);
    const n = g.getAttribute("position").count;
    assert.ok(g.index.array.every(i=>i<n));
    for (const channel of ["position","normal","color","pigment"]) {
      assert.equal(g.getAttribute(channel).count, n);
      assert.ok(g.getAttribute(channel).array.every(Number.isFinite));
    }
    assert.ok(g.boundingSphere.radius > .02 && g.boundingSphere.radius < 1);
    g.dispose();
  }
  const material = propMaterial();
  assert.ok(material.vertexColors);
  material.dispose();
});

test("both umbrella levels keep the grip, canopy, and owner's tint separate", () => {
  const style = umbrellaStyle(.44);
  assert.deepEqual(umbrellaStyle(.44), style);
  assert.ok(.9 < style.width && style.width < 1.09);
  for(const fine of [true,false]){
    const g = buildPropGeometry("umbrella",fine);
    const p = g.getAttribute("position"), dye = g.getAttribute("pigment");
    assert.ok(g.index.count/3 <= (fine?800:64));
    let top=0, low=1;
    for(let i=0; i<p.count; ++i){
      if(dye.getX(i)) {
        assert.ok(p.getY(i)>.58);
        top=Math.max(top,p.getY(i));
      } else low=Math.min(low,p.getY(i));
    }
    assert.ok(Math.abs(top-.86)<1e-5 && low<0);
    g.dispose();
  }
});

test("every hand tool reaches the supplied renderer with finite coordinates", () => {
  for(const tool of ["cup","meal","bag","hammer","racket","ski_poles","trekking_poles",
      "bat","golf_club","fishing_rod","guitar","paintbrush","binoculars","camera","shovel","paddle"]) {
    const parts=[];
    const record = (...v) => parts.push(v);
    drawHandProp(tool,{part:record,link:record},new T.Vector3(.3,1,.15),new T.Vector3(.4,1.2,-.15));
    assert.ok(parts.length>0 && parts.flat().every(Number.isFinite), tool);
  }
});

test("speed, talking and weather select a prop at the start of a walk", () => {
  const start = { speed: 1, talking: false, rain: 0, umbrellaRoll: .1, phoneRoll: .02 };
  assert.equal(walkingProp(start), "phone");
  assert.equal(walkingProp({...start, rain: 1}), "umbrella");
  assert.equal(walkingProp({...start, rain: 1, umbrella: false}), "phone");
  assert.equal(walkingProp({...start, talking:true}), "none");
  assert.equal(walkingProp({...start, speed:3}), "none");
  let points;
  drawLeash({ link(...v){ points = v; } }, new T.Vector3(1,2,3), new T.Vector3(4,5,6));
  assert.deepEqual(points.slice(0,6), [1,2,3,4,5,6]);
});

test("outdoor gear attaches to the rider, paddler, and fishing pole grip", () => {
  for (const [lod,n] of [["near",4],["far",2],["shadow",1]]) {
    const calls=[];
    const push = (...args)=>calls.push(args);
    drawRiderHelmet({ shell:push, visor:push, trim:push }, [1,2,3], lod);
    assert.equal(calls.length,n);
    assert.equal(calls[0][0][2],3);
  }
  for(const kind of ["fishing_rod","kite_bar","sculling_oars","kayak_paddle"]) {
    function draw(offset) {
      const points=[];
      drawWaterGear(kind,{
        bar(a,b){points.push(a,b);},
        quad(a,b,c,d){points.push(a,b,c,d);},
        triangle(a,b,c){points.push(a,b,c);},
        box(x,y,z){points.push([x,y,z]);},
        sweep(at){points.push(at);}
      },offset);
      return points;
    }
    const origin=draw([0,0,0]), other=draw([1,2,3]);
    assert.ok(origin.length>0);
    for(const [i,v] of origin.entries())for(let j=0;j<3;j++)
      assert.ok(Math.abs(other[i][j]-v[j]-j-1)<1e-9);
  }
});

test("a live viewfinder sits on the front of the phone", () => {
  const g=buildPropGeometry("phone");
  g.computeBoundingBox();
  assert.ok(Math.abs(g.boundingBox.min.x + phoneScreen.offset)<1e-6);
  assert.ok(phoneScreen.width<2*g.boundingBox.max.z && phoneScreen.height<2*g.boundingBox.max.y);
  g.dispose();
});

test("both fishing reel end caps face outward with single-sided materials", () => {
  let caps=0;
  drawWaterGear("fishing_rod", {
    bar(){}, quad(){}, box(){},
    triangle(a,b,c) {
      const nz=(b[0]-a[0])*(c[1]-a[1]) - (b[1]-a[1])*(c[0]-a[0]);
      assert.ok(nz*c[2]>0);
      caps++;
    },
  });
  assert.equal(caps,24);
});
