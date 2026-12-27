// Copyright 2026 XTE Industries LLC
// SPDX-License-Identifier: MIT
import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { buildPropGeometry, drawHandProp, propMaterial, umbrellaStyle } from "@npc.ing/sdk/wearables";

test("the stop paddle has an octagonal rim and a legible legend on each side", () => {
  const g = buildPropGeometry("stop_paddle");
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
  for (const kind of ["phone","umbrella","stop_paddle","goggles","sunglasses","scarf",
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
