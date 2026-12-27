// Copyright 2026 XTE Industries LLC
// SPDX-License-Identifier: MIT
// Eyewear lives entirely in the outfit. A zero override inherits the
// selected frame. The original accessory number stays in the low four bits.
export const opticalChoices = {
  frameShape: [
    "Preset",
    "Soft square",
    "Round",
    "Cat-eye",
    "Aviator",
    "Rectangle",
    "Oval",
    "Panto",
  ],
  frameFinish: [
    "Preset",
    "Tortoise",
    "Indigo",
    "Champagne crystal",
    "Graphite",
    "Gold wire",
    "Black",
    "Blush",
    "Silver wire",
  ],
  lensTint: [
    "Preset",
    "Clear",
    "Violet sheen",
    "Amber",
    "Smoke",
    "Forest",
    "Rose",
    "Ocean mirror",
    "Sunset gradient",
  ],
  templesFinish: ["Preset", "Matching", "Gold", "Silver", "Black"],
} as const;
export const opticalScales = {
  lensWidth: "Lens width",
  lensHeight: "Lens height",
  bridgeWidth: "Bridge width",
  rimWeight: "Rim thickness",
  wingLift: "Outer corner lift",
};
export const opticalNames = {
  frameShape: "Frame shape",
  frameFinish: "Frame finish",
  lensTint: "Lenses",
  templesFinish: "Arms",
  ...opticalScales,
};
export type Optical = keyof typeof opticalNames;
export type OpticalScale = keyof typeof opticalScales;
export const opticalKeys = Object.keys(opticalNames) as Optical[];
export const isOptical = (s: string): s is Optical =>
  Object.hasOwn(opticalNames, s);
export const opticalScale = (s: string): s is OpticalScale =>
  Object.hasOwn(opticalScales, s);
export const accessoryBase = (code: number) => code % 16;
export const hasGlasses = (code: number) =>
  [1, 2, 7, 8, 9, 10, 11].includes(accessoryBase(code));
const radix = (k: Optical) => (opticalScale(k) ? 7 : opticalChoices[k].length);
export function optics(code: number) {
  const result = {} as Record<Optical, number>;
  let word = Math.floor(code / 16);
  for (const key of opticalKeys) {
    const n = radix(key),
      digit = word % n;
    result[key] = opticalScale(key) && digit > 3 ? digit - 7 : digit;
    word = Math.floor(word / n);
  }
  if (
    word ||
    !Number.isSafeInteger(code) ||
    code < 0 ||
    (code >= 16 && !hasGlasses(code))
  )
    throw Error("Invalid eyewear settings");
  return result;
}
export function eyewear(
  base: number,
  settings: Partial<Record<Optical, number>>,
) {
  if (!Number.isSafeInteger(base) || base < 0 || base > 15)
    throw Error("Invalid frame");
  let result = base,
    multiplier = 16;
  for (const key of opticalKeys) {
    const n = radix(key),
      value = settings[key] ?? 0;
    if (
      !Number.isSafeInteger(value) ||
      (opticalScale(key) ? Math.abs(value) > 3 : value < 0 || value >= n)
    )
      throw Error("Invalid frame setting");
    result += ((value + n) % n) * multiplier;
    multiplier *= n;
  }
  if (result !== base && !hasGlasses(base))
    throw Error("Choose glasses before adjusting the frame");
  return result;
}
