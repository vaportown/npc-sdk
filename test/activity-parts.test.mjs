// Copyright 2026 XTE Industries LLC
// SPDX-License-Identifier: MIT
import test from "node:test";
import assert from "node:assert/strict";
import {
  drawWinterGear, drawSkateboard, drawInlineSkate, skateboardHeight,
  drawFlyingDisc, drawKite, drawExerciseMat, drawGuitarCase, drawEasel,
  drawTackleBox, drawHarvestCrate, parkBalls, drawFoldedMap, drawHandProp,
  setDownBag, groceries, deliveryParcel,
} from "@npc.ing/sdk/wearables";

function record(draw) {
  const parts = [];
  draw((...part) => {
    assert.ok(part.length >= 7 && part.length <= 9);
    assert.ok(part.every(Number.isFinite));
    assert.ok(part.slice(3,6).every(size => size > 0));
    assert.ok(Number.isInteger(part[6]) && part[6] >= 0 && part[6] <= 0xffffff);
    parts.push(part);
  });
  assert.ok(parts.length);
  return parts;
}

test("the same board supports the skater on the street and in the park", () => {
  const board = record(part => drawSkateboard(part, 0xef6436));
  assert.equal(board.length, 10);
  assert.equal(board[1][1]+board[1][4]/2, skateboardHeight);
  const sole = {x: .38, y: .102, z: -.11};
  for (const near of [false, true]) {
    const skate = record(part => drawInlineSkate(part, 0x55aacc, sole, near));
    assert.ok(Math.abs(Math.min(...skate.map(p => p[1]-p[4]/2))) < 1e-6);
  }
});

test("winter and park equipment work without a scene or a renderer", () => {
  for (const gear of ["skis_poles","snowboard","nordic_skis","snowshoes_poles","ice_skates","sled","snowmobile"]) {
    const draw = part => drawWinterGear(gear,part,.63,.4);
    assert.deepEqual(record(draw),record(draw));
  }
  for (const draw of [drawExerciseMat,drawFlyingDisc,drawGuitarCase,drawEasel,drawTackleBox,drawHarvestCrate]) record(draw);
  assert.equal(record(part => drawKite(part,.6,.09,i => i*.01)).length,4);
  assert.ok(parkBalls.soccer.diameter > parkBalls.baseball.diameter);
});

test("a folded map keeps its spine and a grocery bag touches down without resizing", () => {
  for (const tilt of [-.3,0,.2]) {
    const pages = record(part => drawFoldedMap(part,tilt));
    assert.equal(pages.length,4);
    for (const [i,dir] of [[0,-1],[2,1]]) {
      const [x,y,,length,,,,angle] = pages[i];
      assert.ok(Math.abs(x-dir*length/2*Math.cos(angle)) < 1e-6);
      assert.ok(Math.abs(y+dir*length/2*Math.sin(angle)) < 1e-6);
    }
  }
  const hand = {x: .19, y: .88, z: .35};
  assert.deepEqual(setDownBag(hand,0),hand);
  const draw = weight => record(part => drawHandProp("bag",{part,link(){}},setDownBag(hand,weight)))[0];
  const placed = draw(1);
  assert.ok(Math.abs(placed[1]-placed[4]/2) < 1e-6);
  assert.deepEqual(placed.slice(3),draw(0).slice(3));
  assert.ok(draw(.5)[1] > placed[1] && draw(.5)[1] < draw(0)[1]);
  assert.ok(groceries.orange.diameter < deliveryParcel.android.width);
});
