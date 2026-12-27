// src/earth/wearables.ts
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
export {
  buildHeadAccessories,
  disposeHeadAccessories,
  drawCrowdWearables
};
