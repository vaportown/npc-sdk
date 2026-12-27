// src/sdk/prop-shapes.ts
import * as T2 from "three";

// src/sdk/headwear.ts
import * as T from "three";
function buildHeadAccessories(spec) {
  const hasAny = spec.headwear !== "none" || spec.sunglasses || spec.goggles || spec.scarf !== void 0;
  if (!hasAny) return void 0;
  const group = new T.Group();
  group.name = "Avatar accessories";
  const mainMat = spec.headwear !== "none" ? new T.MeshStandardMaterial({
    color: spec.headwearColor,
    roughness: spec.headwear === "ski_helmet" || spec.headwear === "bike_helmet" || spec.headwear === "hard_hat" ? 0.28 : 0.82,
    metalness: spec.headwear === "ski_helmet" ? 0.12 : 0
  }) : void 0;
  if (spec.headwear === "beanie" && mainMat) {
    const dome = new T.Mesh(
      new T.SphereGeometry(0.112, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56),
      mainMat
    );
    dome.position.set(0, 0.045, -6e-3);
    dome.scale.set(0.95, 1.05, 1.08);
    const cuff = new T.Mesh(
      new T.TorusGeometry(0.104, 0.022, 8, 20),
      mainMat
    );
    cuff.rotation.x = Math.PI / 2;
    cuff.position.set(0, 0.055, -6e-3);
    cuff.scale.set(0.96, 1.08, 1);
    const pom = new T.Mesh(new T.SphereGeometry(0.026, 10, 8), mainMat);
    pom.position.set(0, 0.168, -0.015);
    group.add(dome, cuff, pom);
  } else if (spec.headwear === "cap" && mainMat) {
    const crown = new T.Mesh(
      new T.SphereGeometry(0.11, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.52),
      mainMat
    );
    crown.position.set(0, 0.048, -6e-3);
    crown.scale.set(0.95, 0.92, 1.07);
    const brim = new T.Mesh(
      new T.CylinderGeometry(0.105, 0.115, 0.012, 16, 1, false, -Math.PI * 0.42, Math.PI * 0.84),
      mainMat
    );
    brim.position.set(0, 0.052, 0.068);
    brim.rotation.x = 0.14;
    brim.scale.set(0.94, 1, 1.25);
    group.add(crown, brim);
  } else if (spec.headwear === "sun_hat" && mainMat) {
    const crown = new T.Mesh(
      new T.CylinderGeometry(0.092, 0.106, 0.095, 18),
      mainMat
    );
    crown.position.set(0, 0.102, -6e-3);
    const brim = new T.Mesh(
      new T.CylinderGeometry(0.245, 0.255, 0.012, 24),
      mainMat
    );
    brim.position.set(0, 0.058, -4e-3);
    const bandMat = new T.MeshStandardMaterial({ color: 2369067, roughness: 0.7 });
    const band = new T.Mesh(
      new T.CylinderGeometry(0.105, 0.108, 0.022, 18),
      bandMat
    );
    band.position.set(0, 0.068, -6e-3);
    group.add(crown, brim, band);
  } else if ((spec.headwear === "ski_helmet" || spec.headwear === "bike_helmet") && mainMat) {
    const shell = new T.Mesh(
      new T.SphereGeometry(0.122, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.62),
      mainMat
    );
    shell.position.set(0, 0.044, -0.01);
    shell.scale.set(0.98, 1.02, 1.12);
    group.add(shell);
  } else if (spec.headwear === "hard_hat" && mainMat) {
    const shell = new T.Mesh(
      new T.SphereGeometry(0.12, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.52),
      mainMat
    );
    shell.position.set(0, 0.055, -6e-3);
    shell.scale.set(0.98, 0.96, 1.08);
    const brim = new T.Mesh(new T.CylinderGeometry(0.135, 0.14, 0.014, 18), mainMat);
    brim.position.set(0, 0.054, 5e-3);
    group.add(shell, brim);
  }
  if (spec.goggles) {
    const frameMat = new T.MeshStandardMaterial({ color: 1711138, roughness: 0.45 });
    const visorMat = new T.MeshPhysicalMaterial({
      color: 15105570,
      metalness: 0.78,
      roughness: 0.14,
      clearcoat: 1
    });
    const visor = new T.Mesh(new T.BoxGeometry(0.155, 0.058, 0.036), visorMat);
    visor.position.set(0, 0.016, 0.105);
    const rim = new T.Mesh(new T.BoxGeometry(0.166, 0.068, 0.028), frameMat);
    rim.position.set(0, 0.016, 0.095);
    const strap = new T.Mesh(new T.TorusGeometry(0.108, 0.013, 6, 20), frameMat);
    strap.rotation.x = Math.PI / 2;
    strap.position.set(0, 0.016, -6e-3);
    strap.scale.set(0.98, 1.1, 1);
    group.add(rim, visor, strap);
  } else if (spec.sunglasses) {
    const frameMat = new T.MeshStandardMaterial({ color: 1513500, roughness: 0.25 });
    const lensMat = new T.MeshPhysicalMaterial({
      color: 1119517,
      metalness: 0.35,
      roughness: 0.1,
      transparent: true,
      opacity: 0.86
    });
    for (const side of [-1, 1]) {
      const lens = new T.Mesh(new T.BoxGeometry(0.052, 0.034, 8e-3), lensMat);
      lens.position.set(side * 0.035, 0.012, 0.104);
      const arm = new T.Mesh(new T.BoxGeometry(6e-3, 7e-3, 0.115), frameMat);
      arm.position.set(side * 0.066, 0.016, 0.048);
      group.add(lens, arm);
    }
    const bridge = new T.Mesh(new T.BoxGeometry(0.024, 6e-3, 8e-3), frameMat);
    bridge.position.set(0, 0.018, 0.104);
    group.add(bridge);
  }
  if (spec.scarf !== void 0) {
    const scarfMat = new T.MeshStandardMaterial({ color: spec.scarf, roughness: 0.9 });
    const loop = new T.Mesh(new T.TorusGeometry(0.088, 0.03, 8, 18), scarfMat);
    loop.rotation.x = Math.PI / 2;
    loop.position.set(0, -0.105, -8e-3);
    const tail = new T.Mesh(new T.BoxGeometry(0.055, 0.17, 0.025), scarfMat);
    tail.position.set(0.042, -0.19, 0.068);
    tail.rotation.z = -0.08;
    group.add(loop, tail);
  }
  return group;
}
function drawCrowdWearables(part, lean, crest, side, dress, close) {
  const hw = dress.headwear;
  const col = dress.headwearColor;
  if (hw === "beanie") {
    part(lean + 0.015, crest + 0.305, side, 0.228, 0.125, 0.215, col);
    if (close) part(lean + 5e-3, crest + 0.378, side, 0.058, 0.056, 0.058, col);
  } else if (hw === "cap") {
    part(lean + 0.018, crest + 0.305, side, 0.225, 0.105, 0.21, col);
    part(lean + 0.135, crest + 0.268, side, 0.13, 0.022, 0.185, col, 0.14);
  } else if (hw === "sun_hat") {
    part(lean + 0.012, crest + 0.312, side, 0.21, 0.105, 0.205, col);
    part(lean + 0.016, crest + 0.274, side, 0.45, 0.022, 0.45, col);
    if (close) part(lean + 0.012, crest + 0.288, side, 0.22, 0.028, 0.215, 2369067);
  } else if (hw === "ski_helmet" || hw === "bike_helmet") {
    part(lean + 0.01, crest + 0.295, side, 0.255, 0.165, 0.242, col);
  } else if (hw === "hard_hat") {
    part(lean + 0.062, crest + 0.289, side, 0.298, 0.025, 0.25, 15114530);
    part(lean + 0.031, crest + 0.329, side, 0.243, 0.092, 0.234, 16762422);
  }
  if (dress.scarf !== void 0) {
    part(lean + 0.012, crest + 0.048, side, 0.21, 0.088, 0.21, dress.scarf);
    if (close) part(lean + 0.102, crest - 0.085, side + 0.048, 0.038, 0.22, 0.078, dress.scarf, 0.08);
  }
  if (close && dress.goggles) {
    part(lean + 0.118, crest + 0.228, side, 0.052, 0.068, 0.185, 15235874);
  } else if (close && dress.sunglasses) {
    part(lean + 0.116, crest + 0.226, side, 0.024, 0.042, 0.158, 1382173);
  }
}
function disposeHeadAccessories(group) {
  const materials = /* @__PURE__ */ new Set();
  group.traverse((obj) => {
    if (obj instanceof T.Mesh) {
      obj.geometry.dispose();
      if (Array.isArray(obj.material)) {
        for (const m of obj.material) materials.add(m);
      } else if (obj.material) {
        materials.add(obj.material);
      }
    }
  });
  for (const m of materials) m.dispose();
  group.removeFromParent();
}

// src/sdk/prop-shapes.ts
var white = 16777215;
var enamel = 12457765;
var nickel = 12370371;
var rubber = 2435630;
var Parts = class {
  vertices = [];
  normals = [];
  colors = [];
  pigment = [];
  faces = [];
  add(g, ink, dye = false) {
    const c = new T2.Color(ink);
    const base = this.vertices.length / 3;
    const p = g.getAttribute("position"), n = g.getAttribute("normal");
    for (let i = 0; i < p.count; i++) {
      this.vertices.push(p.getX(i), p.getY(i), p.getZ(i));
      this.normals.push(n.getX(i), n.getY(i), n.getZ(i));
      this.colors.push(c.r, c.g, c.b);
      this.pigment.push(+dye);
    }
    if (g.index) for (let i = 0; i < g.index.count; i++) this.faces.push(base + g.index.getX(i));
    else for (let i = 0; i < p.count; i++) this.faces.push(base + i);
    g.dispose();
  }
  rod(a, b, radius, ink, sides = 6, open = false) {
    const from = new T2.Vector3(...a), to = new T2.Vector3(...b);
    const dir = to.clone().sub(from), mid = from.lerp(to, 0.5);
    const stem = new T2.CylinderGeometry(radius, radius, dir.length(), sides, 1, open);
    stem.applyQuaternion(new T2.Quaternion().setFromUnitVectors(new T2.Vector3(0, 1, 0), dir.normalize()));
    this.add(stem.translate(mid.x, mid.y, mid.z), ink);
  }
  bake(name) {
    const g = new T2.BufferGeometry();
    g.setAttribute("position", new T2.Float32BufferAttribute(this.vertices, 3));
    g.setAttribute("normal", new T2.Float32BufferAttribute(this.normals, 3));
    g.setAttribute("color", new T2.Float32BufferAttribute(this.colors, 3));
    g.setAttribute("pigment", new T2.Float32BufferAttribute(this.pigment, 1));
    g.setIndex(this.faces);
    g.name = name;
    g.computeBoundingSphere();
    return g;
  }
};
function stopText() {
  const loop = (d) => {
    const vertices = [];
    for (let i = 0; i < d.length; i += 2) vertices.push(new T2.Vector2(d[i], d[i + 1]));
    return vertices;
  };
  const s = new T2.Shape(loop([0, 3, 3, 0, 9, 0, 12, 3, 12, 9, 9, 12, 4, 12, 3, 13, 3, 16, 4, 17, 8, 17, 9, 16, 9, 14, 12, 14, 12, 17, 9, 20, 3, 20, 0, 17, 0, 11, 3, 9, 8, 9, 9, 8, 9, 4, 8, 3, 4, 3, 3, 4, 3, 6, 0, 6]));
  const t = new T2.Shape(loop([0, 20, 12, 20, 12, 17, 7.6, 17, 7.6, 0, 4.4, 0, 4.4, 17, 0, 17]));
  const o = new T2.Shape(loop([0, 3, 3, 0, 9, 0, 12, 3, 12, 17, 9, 20, 3, 20, 0, 17]));
  o.holes.push(new T2.Path(loop([3, 4, 3, 16, 4, 17, 8, 17, 9, 16, 9, 4, 8, 3, 4, 3])));
  const p = new T2.Shape(loop([0, 0, 3, 0, 3, 8, 9, 8, 12, 11, 12, 17, 9, 20, 0, 20]));
  p.holes.push(new T2.Path(loop([3, 11, 3, 17, 8, 17, 9, 16, 9, 12, 8, 11])));
  return [s, t, o, p];
}
function paddle(parts) {
  const height = 0.556;
  parts.rod([0, -0.14, 0], [0, 0.346, 0], 0.0125, nickel, 10);
  parts.rod([0, -0.123, 0], [0, 0.102, 0], 0.017, rubber, 10);
  for (const y of [-0.13, 0.1, 0.283, 0.304]) parts.rod([0, y, 0], [0, y + 9e-3, 0], 0.0185, y < 0 ? rubber : 15383109, 10);
  const plate = (flat, depth, color) => {
    const r = flat / (2 * Math.cos(Math.PI / 8));
    parts.add(new T2.CylinderGeometry(r, r, depth, 8, 1, false, Math.PI / 8).rotateZ(-Math.PI / 2).translate(0, height, 0), color);
  };
  plate(0.466, 0.013, 5792625);
  plate(0.461, 0.016, enamel);
  plate(0.447, 0.02, white);
  plate(0.418, 0.024, enamel);
  const type = stopText();
  for (const side of [-1, 1]) {
    for (let i = 0; i < type.length; i++) {
      const glyph = new T2.ShapeGeometry(type[i]).translate(14.6 * i - 27.9, -10, 0).scale(65e-4, 65e-4, 1);
      parts.add(glyph.rotateY(side * Math.PI / 2).translate(side * 0.015, height, 0), white);
    }
    for (const y of [height - 0.169, height + 0.169]) {
      parts.add(new T2.SphereGeometry(5e-3, 8, 5).scale(0.46, 1, 1).translate(side * 0.013, y, 0), nickel);
    }
  }
}
var swatches = [10569525, 5401226, 15918549, 9514823, 2124904, 14854978, 3420997, 8231329, 14057617, 7840620, 5857398, 16172694];
function umbrellaStyle(seed) {
  const unit = (v) => v - Math.floor(v);
  const n = unit(seed * 0.754877666 + Math.sin(seed * 537.1) * 13.29);
  return { color: swatches[Math.floor(n * swatches.length)], width: 0.91 + 0.17 * unit(seed * 83.23) };
}
function umbrella(parts, fine) {
  const point = (i, u, r) => {
    const a = (i + u) * Math.PI / 4;
    const fold = Math.sin(u * Math.PI);
    const radius = 0.57 * r * (1 - 0.077 * fold * r * r);
    const top = 0.86 - 0.255 * r * (0.18 + 0.82 * r) + 0.021 * r * r * fold;
    return [Math.cos(a) * radius, top, Math.sin(a) * radius];
  };
  const rows = fine ? [0, 0.33, 0.62, 0.83, 0.978, 1] : [0, 0.62, 1], cols = fine ? 4 : 2;
  for (let i = 0; i < 8; i++) {
    const vertices = [], indices = [];
    for (let j = 0; j < rows.length; j++) for (let k = 0; k <= cols; k++) {
      vertices.push(...point(i, k / cols, rows[j]));
      const end = vertices.length / 3 - 1;
      if (!j || !k) continue;
      indices.push(end - cols - 2, end, end - 1);
      if (j > 1) indices.push(end - cols - 2, end - cols - 1, end);
    }
    const panel = new T2.BufferGeometry();
    panel.setAttribute("position", new T2.Float32BufferAttribute(vertices, 3));
    panel.setIndex(indices);
    panel.computeVertexNormals();
    parts.add(panel, i % 2 === 0 ? white : 15855081, true);
    if (!fine) continue;
    const ribs = rows.map((r) => point(i, 0, r)).map(([x, y, z]) => new T2.Vector3(x, y - 4e-3, z));
    parts.add(new T2.TubeGeometry(new T2.CatmullRomCurve3(ribs), 4, 32e-4, 3, false), rubber);
    parts.rod([0, 0.5, 0], ribs[2].toArray(), 3e-3, nickel, 3, true);
  }
  parts.rod([0, fine ? 0.04 : -0.07, 0], [0, 0.87, 0], 85e-4, nickel, fine ? 8 : 4, true);
  parts.rod([0, 0.855, 0], [0, 0.896, 0], 0.013, rubber, fine ? 6 : 3, !fine);
  if (fine) {
    parts.rod([0, 0.482, 0], [0, 0.527, 0], 0.016, rubber);
    parts.rod([0, -0.071, 0], [0, 0.071, 0], 0.017, rubber, 8);
    parts.rod([0, 0.056, 0], [0, 0.082, 0], 0.018, nickel);
    const bend = new T2.CatmullRomCurve3([[0, -0.06], [0, -0.103], [0.019, -0.137], [0.054, -0.136], [0.074, -0.094]].map(([x, y]) => new T2.Vector3(x, y, 0)));
    parts.add(new T2.TubeGeometry(bend, 10, 0.014, 6, false), rubber);
  }
}
function coffee(parts) {
  const paper = 16379612, lid = 3156012;
  function ring(path, color, dye = false) {
    parts.add(new T2.LatheGeometry(path.map(([r, y]) => new T2.Vector2(r, y)), 24), color, dye);
  }
  ring([[4e-4, -0.048], [0.027, -0.048], [0.027, -0.055], [0.029, -0.055], [0.039, 0.052], [0.037, 0.053]], paper);
  ring([[0.031, -0.03], [0.033, -0.03], [0.038, 0.026], [0.035, 0.026]], 12419147, true);
  ring([
    [0.037, 0.05],
    [0.042, 0.05],
    [0.042, 0.058],
    [0.037, 0.059],
    [0.036, 0.069],
    [0.032, 0.069],
    [0.028, 0.065],
    [0.026, 0.066],
    [4e-4, 0.066]
  ], lid);
  parts.add(new T2.SphereGeometry(4e-3, 8, 4).scale(0.7, 0.22, 1.7).translate(0.033, 0.069, 0), 788745);
}
var phoneScreen = { width: 0.069, height: 0.139, offset: 75e-4 };
function phone(parts) {
  const edge = new T2.Shape();
  edge.moveTo(-0.03, -0.075);
  edge.lineTo(0.03, -0.075);
  edge.quadraticCurveTo(0.038, -0.075, 0.038, -0.067);
  edge.lineTo(0.038, 0.067);
  edge.quadraticCurveTo(0.038, 0.075, 0.03, 0.075);
  edge.lineTo(-0.03, 0.075);
  edge.quadraticCurveTo(-0.038, 0.075, -0.038, 0.067);
  edge.lineTo(-0.038, -0.067);
  edge.quadraticCurveTo(-0.038, -0.075, -0.03, -0.075);
  parts.add(new T2.ExtrudeGeometry(edge, { bevelEnabled: false, depth: 0.011, curveSegments: 3 }).translate(0, 0, -55e-4).rotateY(Math.PI / 2), 1646122);
  parts.add(new T2.BoxGeometry(2e-3, phoneScreen.height, phoneScreen.width).translate(1e-3 - phoneScreen.offset, 0, 0), 4548232);
  for (const h of [0.046, 0.062]) parts.add(new T2.CylinderGeometry(7e-3, 7e-3, 3e-3, 8).rotateZ(Math.PI / 2).translate(6e-3, h, 0.024), 527632);
}
function buildPropGeometry(kind, fine = true) {
  const parts = new Parts();
  if (kind === "umbrella") umbrella(parts, fine);
  else if (kind === "stop_paddle") paddle(parts);
  else if (kind === "phone") phone(parts);
  else if (kind === "coffee_cup") coffee(parts);
  else {
    const scarf = kind === "scarf", shades = kind === "sunglasses", goggles = kind === "goggles";
    const source = buildHeadAccessories({
      headwear: scarf || shades || goggles ? "none" : kind,
      headwearColor: white,
      scarf: scarf ? white : void 0,
      sunglasses: shades,
      goggles
    });
    source.updateMatrixWorld(true);
    source.traverse((o) => {
      if (o instanceof T2.Mesh) {
        const ink = o.material.color.getHex();
        parts.add(o.geometry.clone().applyMatrix4(o.matrixWorld).rotateY(Math.PI / 2), ink, ink === white);
      }
    });
    disposeHeadAccessories(source);
  }
  return parts.bake(kind);
}
function propMaterial() {
  const paint2 = new T2.MeshPhongMaterial({ vertexColors: true, side: T2.DoubleSide, shininess: 24, specular: 2631978 });
  paint2.onBeforeCompile = (shader) => {
    shader.vertexShader = "attribute float pigment;\n" + shader.vertexShader.replace(
      "#include <color_vertex>",
      "#include <color_vertex>\n#ifdef USE_INSTANCING_COLOR\nvColor.rgb=mix(color.rgb,vColor.rgb,pigment);\n#endif"
    );
  };
  return paint2;
}

// src/sdk/hand-props.ts
var bagDrop = 0.318;
var bagHeight = 0.43;
function setDownBag(palm, amount) {
  const weight = Math.min(1, Math.max(0, amount));
  return {
    x: palm.x + (0.45 - palm.x) * weight,
    y: palm.y + (bagDrop + bagHeight / 2 - palm.y) * weight,
    z: palm.z + (0.31 - palm.z) * weight
  };
}
function drawHandProp(item, paint2, palm, other, tilt = 0) {
  const { x, y, z } = palm;
  const wood2 = 9789757, black = 2631987, steel2 = 6779258;
  const ax = other ? other.x - x : 0.12, ay = other ? other.y - y : 0.14, az = other ? other.z - z : -0.12;
  function layer(h, diameter, thickness, color) {
    paint2.part(x + h * Math.sin(tilt), y + h * Math.cos(tilt), z, diameter, thickness, diameter, color, tilt);
  }
  switch (item) {
    case "cup":
      layer(0, 0.069, 0.122, 16379612);
      layer(0.059, 0.082, 0.014, 3616294);
      layer(-5e-3, 0.073, 0.056, 12153154);
      break;
    case "bag":
      paint2.part(x, y - bagDrop, z + 0.04, 0.36, bagHeight, 0.173, 14658930);
      for (const side of [-1, 1]) paint2.link(x, y, z, x + side * 0.115, y - 0.17, z + 0.04, 0.023, 5651490);
      break;
    case "meal":
      paint2.part(x, y, z, 0.157, 0.065, 0.164, 13795657);
      paint2.part(x, y + 8e-3, z, 0.161, 0.019, 0.166, 7904320);
      break;
    case "hammer":
      paint2.part(x, y + 0.045, z, 0.044, 0.33, 0.042, wood2);
      paint2.part(x, y + 0.19, z, 0.19, 0.068, 0.063, steel2);
      break;
    case "racket":
      paint2.link(x, y, z, x + 0.27, y + 0.13, z, 0.048, black);
      paint2.part(x + 0.39, y + 0.19, z, 0.32, 0.43, 0.05, 14636599, -0.4);
      paint2.part(x + 0.39, y + 0.19, z, 0.272, 0.377, 0.058, 15329499, -0.4);
      break;
    case "ski_poles":
    case "trekking_poles":
      paint2.link(x, y + 0.08, z, x - 0.24, 0.03, z + 0.05, 0.024, item === "ski_poles" ? 14103609 : steel2);
      paint2.part(x - 0.22, 0.08, z + 0.04, 0.09, 0.02, 0.09, black);
      break;
    case "bat":
    case "golf_club": {
      const iron = item === "golf_club";
      const far = (iron ? -0.85 : 0.66) / Math.max(1e-3, Math.hypot(ax, ay, az));
      const near = iron ? 1.55 : -0.67;
      paint2.link(x + ax * near, y + ay * near, z + az * near, x + ax * far, y + ay * far, z + az * far, iron ? 0.024 : 0.055, iron ? steel2 : 12554324);
      if (iron) paint2.part(x + ax * far, y + ay * far, z + az * far, 0.13, 0.055, 0.065, black);
      break;
    }
    case "fishing_rod": {
      const tip = [x + 7.5 * ax, y + 7.5 * ay, z + 7.5 * az];
      paint2.link(x, y, z, ...tip, 0.022, 3163216);
      paint2.link(...tip, tip[0] + 0.1, -0.2, tip[2], 0.01, 14213350);
      break;
    }
    case "guitar":
      paint2.part(x - 0.027, y - 0.018, z, 0.107, 0.307, 0.331, 12218165, 0.13);
      paint2.part(x + 0.031, y, z, 0.01, 0.089, 0.089, 3745049);
      paint2.link(x - 0.013, y + 0.018, z - 0.086, x - 0.013, y + 0.166, z - 0.626, 0.055, wood2);
      break;
    case "paintbrush":
      paint2.link(x, y, z, x + 0.26, y + 0.08, z, 0.018, wood2);
      paint2.part(x + 0.28, y + 0.09, z, 0.05, 0.028, 0.028, 13517604);
      break;
    case "binoculars":
      for (const a of [-0.038, 0.038]) paint2.part(x + 0.016, y, z + a, 0.138, 0.068, 0.068, black);
      paint2.part(x, y, z, 0.065, 0.034, 0.062, 3619139);
      break;
    case "camera":
      paint2.part(x, y, z, 0.074, 0.093, 0.151, black);
      paint2.part(x + 0.047, y, z, 0.072, 0.064, 0.064, steel2);
      break;
    case "shovel": {
      const extension = Math.min(5, (y - 0.096) / Math.max(0.1, -ay));
      paint2.link(x, y, z, x + ax * extension, 0.1, z + az * extension, 0.032, wood2);
      paint2.part(x + ax * extension, 0.117, z + az * extension, 0.18, 0.218, 0.046, steel2, 0.2);
      break;
    }
    case "paddle":
      paint2.link(x + ax, y + ay, z + az, x - 2.6 * ax, y - 0.86, z - 2.6 * az, 0.03, steel2);
      paint2.part(x - 2.6 * ax, y - 0.86, z - 2.6 * az, 0.14, 0.38, 0.035, 14964271);
      break;
  }
}

// src/sdk/walking-props.ts
var groceries = {
  orange: { diameter: 0.16, color: 15764516 },
  apple: { diameter: 0.17, color: 13711404 }
};
var deliveryParcel = {
  meal: 15245618,
  package: 12286288,
  drone: { length: 0.37, height: 0.3, width: 0.34 },
  android: { length: 0.343, height: 0.285, width: 0.378 }
};
function drawFoldedMap(part, tilt = 0) {
  for (const side of [-1, 1]) {
    const angle = tilt - side * 0.28, x = side * 0.095 * Math.cos(angle), y = -side * 0.095 * Math.sin(angle);
    part(x, y, 0, 0.19, 4e-3, 0.26, side < 0 ? 16117977 : 13952692, angle);
    part(x, y + 3e-3, 0.027, 0.19, 2e-3, 0.019, 5021633, angle);
  }
}
var crossingGuard = {
  shirt: 14871608,
  headwear: "cap",
  headwearColor: 15329346,
  signal: "stop_paddle"
};
function walkingProp(start) {
  if (start.talking || start.speed > 1.85) return "none";
  if (start.rain > 0.03 && (start.umbrella ?? start.umbrellaRoll < Math.min(0.82, 0.38 + start.rain)))
    return "umbrella";
  return start.phoneRoll < 0.19 ? "phone" : "none";
}
function drawLeash(paint2, palm, collar) {
  paint2.link(palm.x, palm.y, palm.z, collar.x, collar.y, collar.z, 0.021, 7745322);
}

// src/sdk/rider-helmet.ts
function drawRiderHelmet(paint2, [x, y, z], detail = "near") {
  if (detail === "shadow") {
    paint2.shell([x + 0.03, y + 0.16, z], [0.125, 0.14, 0.11]);
    return;
  }
  paint2.shell([x + 0.03, y + 0.17, z], [0.135, 0.13, 0.118]);
  paint2.visor([x + 0.085, y + 0.14, z], [0.085, 0.07, 0.092]);
  if (detail === "near") for (const sign of [-1, 1]) {
    paint2.trim([
      [x + 0.165, y + 0.175, z],
      [x + 0.139, y + 0.187, z + sign * 0.069],
      [x + 0.061, y + 0.18, z + sign * 0.115]
    ], [5e-3, 7e-3, 7e-3], [6e-3, 6e-3, 8e-3]);
  }
}

// src/sdk/park-gear.ts
var ball = (diameter, color) => Object.freeze({ diameter, color });
var parkBalls = Object.freeze({
  fetch: ball(0.119, 13692217),
  soccer: ball(0.22, 16247247),
  tennis: ball(0.107, 15269189),
  basketball: ball(0.125, 14706216),
  volleyball: ball(0.115, 16316140),
  cricket: ball(0.065, 11871268),
  baseball: ball(0.065, 16381938),
  golf: ball(0.05, 16777215)
});
var mats = [7167144, 3048826, 13200220, 4027302, 5934178];
var kites = [15027516, 15970861, 2593704, 9392040, 4170587];
var paint = (colors2, seed) => colors2[Math.floor((seed - Math.floor(seed)) * colors2.length)];
function drawExerciseMat(part, seed = 0, pose = "yoga") {
  const thickness = 0.02, prone = pose === "pushup";
  part(prone ? -0.12 : 0, thickness / 2, 0, 1.96, thickness, 0.75, prone ? 3622740 : paint(mats, seed));
  return thickness;
}
function drawFlyingDisc(part) {
  part(0, 0, 0, 0.28, 0.035, 0.28, 15879733);
}
function drawKite(part, seed = 0, spread = 0, flutter) {
  part(0, 0, 0, 0.62, 0.62, 0.04, paint(kites, seed), -0.45, spread);
  for (let k = 1; k <= 3; k++) part(-k * 0.28, -k * 0.48, flutter?.(k) ?? 0, 0.08, 0.36, 0.04, 16315624);
}
function drawEasel(part, forward = 0.72, painted = true) {
  part(forward + 0.06, 0.72, 0, 0.08, 1.45, 0.08, 9068859, -0.12);
  part(forward, 1.16, 0, 0.05, 0.62, 0.78, 16183264, -0.12);
  if (painted) part(forward - 0.03, 1.16, 0, 0.02, 0.48, 0.62, 5015464, -0.12);
}
function drawGuitarCase(part, forward = 0.55) {
  part(forward, 0.08, 0.18, 0.68, 0.12, 0.32, 4008480);
}
function drawTackleBox(part) {
  part(-0.5, 0.18, 0.55, 0.44, 0.34, 0.28, 2975869);
}
function drawHarvestCrate(part) {
  part(0, 0.22, 0.9, 0.68, 0.44, 0.48, 11040323);
}

// src/sdk/skate-gear.ts
var grip = 2499879;
var truck = 10593704;
var urethane = 16312254;
var skateboardHeight = 0.11;
function drawSkateboard(part, paint2, tilt = 0) {
  const c = Math.cos(tilt), s = Math.sin(tilt);
  function place(x, y, z, length, height, width, color, kick = 0) {
    const offset = y - skateboardHeight;
    part(c * x + s * offset, skateboardHeight + c * offset - s * x, z, length, height, width, color, tilt + kick);
  }
  place(0, 0.094, 0, 0.706, 0.024, 0.229, paint2);
  place(0, 0.106, 0, 0.695, 8e-3, 0.223, grip);
  for (const end of [-1, 1]) {
    place(0.368 * end, 0.114, 0, 0.138, 0.024, 0.218, paint2, -0.33 * end);
    place(0.245 * end, 0.055, 0, 0.045, 0.056, 0.202, truck);
    for (const side of [-1, 1]) place(0.245 * end, 0.036, 0.09 * side, 0.072, 0.072, 0.046, urethane);
  }
}
function drawInlineSkate(part, paint2, sole, near = true) {
  const { x, y, z } = sole;
  part(x, y - 0.019, z, 0.283, 0.038, 0.054, grip);
  if (near) {
    for (let i = -1; i <= 1; i++) part(x + i * 0.094, y - 0.061, z, 0.082, 0.082, 0.037, paint2);
  } else part(x, y - 0.061, z, 0.27, 0.082, 0.037, paint2);
}

// src/sdk/winter-gear.ts
var colors = [14040112, 1989288, 15904302, 1740684, 8076149, 15232047, 2500912];
var sledColors = [13123122, 2778780, 10184763, 2915669];
var rubber2 = 1908516;
var steel = 9477029;
var frame = 3883597;
var stance = [{ x: 0.034, y: 0.072, z: -0.156 }, { x: 0.034, y: 0.072, z: 0.156 }];
function drawWinterGear(kind, part, seed, night = 0, boots = stance) {
  const palette = kind === "sled" ? sledColors : colors;
  const paint2 = palette[Math.floor((seed - Math.floor(seed)) * palette.length)];
  if (kind === "snowmobile") return snowmobile(part, paint2, night);
  if (kind === "sled") {
    for (let i = -1; i <= 1; i++) part(0.05, 0.12, i * 0.16, 1.15, 0.052, 0.15, paint2);
    for (const side of [-1, 1]) {
      part(0.05, 0.023, side * 0.21, 1.13, 0.035, 0.04, steel);
      part(0.666, 0.072, side * 0.21, 0.166, 0.035, 0.04, steel, -0.68);
      part(0.05 + side * 0.36, 0.067, 0, 0.07, 0.061, 0.456, frame);
    }
    part(0.716, 0.13, 0, 0.056, 0.043, 0.51, paint2);
    return;
  }
  if (kind === "snowboard") {
    part(0.02, 0.019, 0, 1.36, 0.032, 0.29, paint2);
    for (const end of [-1, 1]) {
      part(0.02 + end * 0.726, 0.041, 0, 0.111, 0.031, 0.263, paint2, -0.39 * end);
      part(0.23 * end, 0.048, 0.044 * end, 0.145, 0.029, 0.21, rubber2);
    }
    return;
  }
  for (const { x, y, z } of boots) {
    const lift = Math.max(0, y - 0.072);
    if (kind === "ice_skates") {
      part(x + 0.04, lift + 0.012, z, 0.303, 0.021, 0.01, steel);
      part(x + 0.04, lift + 0.03, z, 0.245, 0.022, 0.048, frame);
    } else if (kind === "snowshoes_poles") {
      part(x - 0.034, lift + 0.016, z, 0.515, 0.022, 0.218, frame);
      part(x + 0.286, lift + 0.034, z, 0.14, 0.024, 0.183, frame, -0.26);
      for (const side of [-1, 1]) part(x - 0.035, lift + 0.023, z + side * 0.108, 0.55, 0.034, 0.021, steel);
      part(x + 0.05, lift + 0.044, z, 0.139, 0.039, 0.148, rubber2);
    } else {
      const nordic = kind === "nordic_skis";
      const length = nordic ? 1.76 : 1.6, width = nordic ? 0.075 : 0.11;
      part(x, lift + 0.015, z, length, 0.025, width, paint2);
      part(x + length / 2 + 0.056, lift + 0.042, z, 0.134, 0.025, width * 0.92, paint2, -0.43);
      part(x + 0.036, lift + 0.039, z, 0.232, 0.029, width, rubber2);
    }
  }
}
function snowmobile(part, paint2, night) {
  part(-0.491, 0.138, 0, 1.122, 0.218, 0.397, rubber2);
  for (let i = 0; i < 6; i++) part(-0.966 + 0.19 * i, 0.025, 0, 0.067, 0.044, 0.42, frame);
  part(-0.472, 0.324, 0, 1.22, 0.142, 0.467, frame, -0.075);
  part(-1.062, 0.212, 0, 0.035, 0.296, 0.453, rubber2, 0.29);
  part(-1.085, 0.389, 0, 0.045, 0.058, 0.248, 12332065);
  part(-0.255, 0.475, 0, 0.809, 0.207, 0.32, paint2);
  part(-0.223, 0.589, 0, 0.756, 0.116, 0.321, 2698032, 0.083);
  part(0.261, 0.463, 0, 0.284, 0.46, 0.274, paint2, 0.197);
  part(0.723, 0.397, 0, 0.736, 0.315, 0.57, frame);
  part(0.756, 0.622, 0, 0.8, 0.292, 0.596, paint2, 0.212);
  part(1.111, 0.495, 0, 0.247, 0.196, 0.463, paint2, 0.273);
  part(0.625, 0.92, 0, 0.038, 0.356, 0.483, 3162963, -0.459);
  part(0.431, 0.9, 0, 0.048, 0.402, 0.056, steel, -0.209);
  part(0.39, 1.09, 0, 0.027, 0.027, 0.51, steel);
  for (const side of [-1, 1]) {
    part(0.39, 1.09, side * 0.229, 0.043, 0.044, 0.135, rubber2);
    part(0.064, 0.187, side * 0.233, 0.681, 0.034, 0.175, frame);
    part(0.776, 0.624, side * 0.299, 0.317, 0.115, 0.016, rubber2, 0.212);
    part(0.798, 0.624, side * 0.31, 0.24, 0.017, 0.012, steel, 0.212);
    part(1.19, 0.593, side * 0.156, 0.056, 0.08, 0.138, night > 0.25 ? 16774084 : 10925758, -0.223);
    part(0.776, 0.232, side * 0.364, 0.055, 0.368, 0.051, steel, -0.212, -side * 0.497);
    part(0.806, 0.09, side * 0.444, 0.351, 0.066, 0.055, paint2);
    part(0.849, 0.037, side * 0.444, 0.926, 0.047, 0.143, rubber2);
    part(1.369, 0.075, side * 0.444, 0.162, 0.045, 0.129, rubber2, -0.526);
  }
}

// src/sdk/water-gear.ts
var carbon = 2108727;
var navy = 2441557;
var wood = 13013087;
var metal = 7570825;
var red = 13325120;
function drawWaterGear(kind, paint2, origin = [0, 0, 0]) {
  const [x, y, z] = origin;
  const point = (a, b, c = 0) => [x + a, y + b, z + c];
  if (kind === "kite_bar") {
    paint2.bar(point(-0.24, 0), point(0.24, 0), 0.019, carbon);
  } else if (kind === "sculling_oars") {
    for (const sign of [-1, 1]) {
      paint2.bar(point(0.16 * sign, 0), point(2.25 * sign, -0.38, 0.82), 0.016, wood);
      paint2.bar(point(0.15 * sign, 2e-3, -4e-3), point(0.41 * sign, -0.046, 0.1), 0.024, carbon);
      paint2.box(x + 2.32 * sign, y - 0.41, z + 0.84, 0.42, 0.025, 0.12, red);
    }
  } else if (kind === "fishing_rod") {
    const grip2 = (d) => point(-d, d * 1.67 / 2.05);
    const tip = point(-2.91, 1.9);
    paint2.bar(grip2(-0.045), grip2(0.228), 0.014, wood);
    paint2.bar(grip2(0.228), grip2(0.262), 0.016, metal);
    paint2.bar(grip2(0.262), grip2(2.05), 0.01, navy);
    paint2.bar(grip2(2.05), tip, 6e-3, navy);
    paint2.bar(tip, point(-4.6, -1.22), 2e-3, 16774364);
    paint2.bar(grip2(0.244), point(-0.251, 0.107), 9e-3, carbon);
    const rim = (i, offset) => point(0.048 * Math.sin(i * Math.PI / 6) - 0.251, 0.048 * Math.cos(i * Math.PI / 6) + 0.107, offset);
    for (let i = 0; i < 12; i++) {
      paint2.quad(rim(i, 0.032), rim(i + 1, 0.032), rim(i + 1, -0.032), rim(i, -0.032), metal);
      paint2.triangle(rim(i, -0.032), rim(i + 1, -0.032), point(-0.251, 0.107, -0.041), carbon);
      paint2.triangle(rim(i + 1, 0.032), rim(i, 0.032), point(-0.251, 0.107, 0.041), carbon);
    }
    paint2.box(x - 4.6, y - 1.33, z, 0.12, 0.27, 0.12, red);
  } else if (kind === "kayak_paddle") {
    paint2.sweep(origin, [[-0.843, 0, 0.016, 0.016], [0.843, 0, 0.016, 0.016]], () => carbon, 10);
    for (const sign of [-1, 1]) {
      const section = (along, width, height, camber = 0) => [sign * along, camber, width, height];
      paint2.sweep(origin, [section(0.257, 0.018, 0.018), section(0.464, 0.018, 0.018)], () => navy, 10);
      paint2.sweep(origin, [section(0.674, 0.019, 0.019), section(0.686, 0.04, 0.04), section(0.696, 0.02, 0.02)], () => carbon, 10);
      paint2.sweep(origin, [
        section(0.727, 0.017, 0.017),
        section(0.81, 0.032, 0.017),
        section(0.91, 0.067, 0.013),
        section(1.045, 0.087, 9e-3, 8e-3),
        section(1.141, 0.086, 8e-3, 0.014),
        section(1.19, 0.047, 6e-3, 0.022)
      ], (side, i) => i === 5 ? 14703396 : side === 0 ? 16766825 : 15969844, 10);
    }
  }
}
export {
  buildHeadAccessories,
  buildPropGeometry,
  crossingGuard,
  deliveryParcel,
  disposeHeadAccessories,
  drawCrowdWearables,
  drawEasel,
  drawExerciseMat,
  drawFlyingDisc,
  drawFoldedMap,
  drawGuitarCase,
  drawHandProp,
  drawHarvestCrate,
  drawInlineSkate,
  drawKite,
  drawLeash,
  drawRiderHelmet,
  drawSkateboard,
  drawTackleBox,
  drawWaterGear,
  drawWinterGear,
  groceries,
  parkBalls,
  phoneScreen,
  propMaterial,
  setDownBag,
  skateboardHeight,
  umbrellaStyle,
  walkingProp
};
