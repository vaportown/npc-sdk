// Copyright 2026 XTE Industries LLC
// SPDX-License-Identifier: MIT
// Append-only, head-local studio controls. Unedited drafts have no
// extension. Each group fits in a safe integer (7^18 - 1 for the face).
export const facial = [
  "temples",
  "cheeks",
  "chin",
  "eyelids",
  "slant",
  "bridge",
  "lips",
  "furrows",
  "browweight",
  "eyespan",
  "iris",
  "browtilt",
  "nostrils",
  "projection",
  "philtrum",
  "corners",
  "chinwidth",
  "hollow",
] as const;
// The first word already holds 18 base-seven digits. An optional second
// figure word leaves older files and their content addresses unchanged.
export const structure = [
  "faceLength",
  "browHeight",
  "lidFold",
  "noseRoot",
  "lipBalance",
] as const;
export const faceControls = [...facial, ...structure] as const;
export const grooming = [
  "hairline",
  "lift",
  "wave",
  "part",
  "hairLength",
  "combing",
  "highlights",
  "recession",
  "sideFade",
  "faceFraming",
  "beardLength",
  "mustacheWeight",
] as const;
export const refinements = [...faceControls, ...grooming];
export type Refinement = (typeof refinements)[number];
export type Detail = Partial<Record<Refinement, number>>;
export const detailTitle: Record<Refinement, string> = {
  faceLength: "Face length",
  browHeight: "Brow height",
  lidFold: "Lid crease",
  noseRoot: "Nasal root depth",
  lipBalance: "Upper lip share",
  temples: "Head width",
  cheeks: "Cheeks",
  chin: "Chin length",
  eyelids: "Eye opening",
  slant: "Eye angle",
  bridge: "Nose length",
  lips: "Lip fullness",
  furrows: "Fine lines",
  browweight: "Brow weight",
  eyespan: "Eye spacing",
  iris: "Iris size",
  browtilt: "Brow angle",
  nostrils: "Nose width",
  projection: "Nose depth",
  philtrum: "Upper lip length",
  corners: "Lip corners",
  chinwidth: "Chin width",
  hollow: "Cheek hollow",
  hairline: "Hairline",
  lift: "Volume",
  wave: "Texture",
  part: "Side part",
  hairLength: "Length",
  combing: "Combing",
  highlights: "Highlights",
  recession: "Temples",
  sideFade: "Side taper",
  faceFraming: "Over shoulders",
  beardLength: "Beard length",
  mustacheWeight: "Mustache",
};
export const isDetail = (key: string): key is Refinement =>
  Object.hasOwn(detailTitle, key);
const radix = 7;
function valid(value: unknown, limit: number) {
  if (
    typeof value !== "number" ||
    !Number.isSafeInteger(value) ||
    value < 0 ||
    value >= limit
  )
    throw Error("Invalid portrait detail");
  return value;
}
function digits(keys: readonly Refinement[], detail?: Detail) {
  let word = 0,
    magnitude = 1;
  for (const key of keys) {
    const value = detail?.[key] ?? 0;
    valid(value + 3, 7);
    word += ((value + radix) % radix) * magnitude;
    magnitude *= radix;
  }
  return word;
}
export function extra(keys: readonly Refinement[], detail?: Detail) {
  const word = digits(keys, detail);
  return word ? [word] : [];
}
export function figureWords(detail?: Detail) {
  const face = digits(facial, detail),
    fine = digits(structure, detail);
  return fine ? [face, fine] : face ? [face] : [];
}
export function portraitWords(detail?: Detail) {
  if (!detail) return [];
  const [face = 0, fine] = figureWords(detail),
    hair = digits(grooming, detail);
  if (fine) return [face, hair, fine];
  return face || hair ? [face, hair] : [];
}
export function portraitDetail(face: unknown, hair: unknown, fine?: unknown) {
  const detail: Detail = {};
  function decode(value: unknown, keys: readonly Refinement[]) {
    let word = valid(value, radix ** keys.length);
    for (const key of keys) {
      const digit = word % radix;
      if (digit) detail[key] = digit > 3 ? digit - 7 : digit;
      word = Math.floor(word / radix);
    }
  }
  decode(face, facial);
  decode(hair, grooming);
  if (fine !== undefined) decode(fine, structure);
  if (!Object.keys(detail).length) throw Error("Omit empty portrait details");
  return detail;
}
