// Copyright 2026 XTE Industries LLC
// SPDX-License-Identifier: MIT
import {
  colorKey,
  colorsOf,
  preset,
  shapeKey,
  shapeOf,
  type Shape,
  type Colors,
} from "../vendor/world/look";
import {
  figureWords,
  grooming as hairDetails,
  extra,
  portraitWords,
  portraitDetail,
  type Detail,
} from "./detail";
import { accessoryBase, optics } from "./optics";
import { validWear } from "../vendor/world/wardrobe";

// Local adapter for the World build we ship. No scene needs to know the controls it exposes.
export const world = "world-494cc2de.1";
export const shirts = [
  ["Guava", "#ec493a"],
  ["Clementine", "#f3802d"],
  ["Sunshine", "#ffbf30"],
  ["Lagoon", "#068e95"],
  ["Cornflower", "#3985e8"],
  ["Lilac", "#a68ae3"],
  ["Rose", "#e8588c"],
  ["Cream", "#fff2cc"],
  ["Midnight", "#282940"],
  ["Pine", "#13715b"],
  ["Graphite", "#53545c"],
  ["Onyx", "#19191e"],
  ["Ink", "#202836"],
  ["Navy", "#17233d"],
  ["Cobalt", "#1559c7"],
  ["Chalk", "#eae4d8"],
  ["Burgundy", "#902740"],
  ["Peacock", "#095367"],
  ["Saffron", "#da8722"],
  ["Mulberry", "#65395f"],
] as const;
export const pants = [
  ["Navy", "#253453"],
  ["Denim", "#486ca2"],
  ["Sand", "#c09059"],
  ["Ivory", "#ffedcb"],
  ["Espresso", "#593a38"],
  ["Charcoal", "#393849"],
  ["Sage", "#667d65"],
  ["Black", "#222229"],
  ["Light denim", "#a2bcd8"],
  ["Stone", "#ccc5b5"],
] as const;
export const tops = [
  "Tee",
  "Sweater",
  "Track jacket",
  "Suit and tie",
  "Leather jacket",
  "Open blazer",
  "Crewneck",
  "Cardigan",
  "Tonal blazer",
  "Cropped tank",
  "Relaxed tee",
  "Blazer and shirt",
] as const;
export const shoes = [
  "Barefoot",
  "Boots",
  "Trainers",
  "Dress shoes",
  "High-tops",
  "Slides",
] as const;
export const bags = ["None", "Shoulder bag", "Messenger bag"] as const;
export const chains = ["None", "Gold pendant", "Silver chain"] as const;
// The first five bits belong to World. Additional, independent studio
// layers travel in the same compact outfit record.
export const feet = (wear: number) => (wear & 8 ? 1 + ((wear >> 5) & 7) : 0);
export const bagOf = (wear: number) => (wear >> 8) & 3;
export const chainOf = (wear: number) => (wear >> 10) & 3;
export const shoeMask = (wear: number, style: number) =>
  (wear & ~232) |
  (style ? 8 + ((integer(style, 1, shoes.length - 1) - 1) << 5) : 0);
export const bagMask = (wear: number, style: number) =>
  (wear & ~768) | (integer(style, 0, bags.length - 1) << 8);
export const chainMask = (wear: number, style: number) =>
  (wear & ~3072) | (integer(style, 0, chains.length - 1) << 10);
export const rigWear = (wear: number) => wear & (feet(wear) === 5 ? 23 : 31);
export const sleeves = [
  "Wrist",
  "Forearm",
  "Below elbow",
  "At elbow",
  "Above elbow",
] as const;
export const longSleeve = (top: number) => top > 0 && top !== 9 && top !== 10;
export const sleeveOf = (wear: number) => (wear >> 12) & 7;
export const sleeveMask = (wear: number, position: number) =>
  (wear & ~28672) | (integer(position, 0, sleeves.length - 1) << 12);
// Axial distance from the rig elbow. Negative distances run up the bicep.
export function cuffPoint(v: Character) {
  return [v.clothes.wear & 16 ? 0.181 : 0.216, 0.132, 0.063, 0.003, -0.077][
    sleeveOf(v.clothes.wear)
  ]!;
}
export const outerwear = (top: number) =>
  (top >= 3 && top <= 5) || top === 8 || top === 11;
export const bottoms = ["Trousers", "Shorts", "Relaxed jeans"] as const;
export const patterns = [
  "Solid",
  "Stripes",
  "Sunset",
  "Island",
  "Nordic",
  "Earth",
  "Ripples",
  "Jasmine",
  "Herringbone",
  "Damask",
  "Tartan",
  "Pinstripe",
] as const;
export const accessories = [
  "None",
  "Glasses",
  "Sunglasses",
  "Flower",
  "Santa hat",
  "Party hat",
  "Crown",
  "Round glasses",
  "Half-rim glasses",
  "Sunglasses on head",
  "Mirror shades",
  "Cat-eye glasses",
] as const;
export type Character = {
  shape: Shape;
  detail?: Detail;
  colors: Colors;
  size: number;
  clothes: {
    wear: number;
    top: number;
    bottom: number;
    shirt: number;
    pants: number;
    pattern: number;
    accessory: number;
  };
};
export type Actor = {
  name: string;
  character: Character;
  /** The saved record on this device. No link, file, or page carries it. */
  id?: string;
};

export function make(body = 0, name = "You"): Actor {
  const p = preset(body);
  return {
    name,
    character: {
      shape: shapeOf(p.shape),
      colors: colorsOf(p.colors),
      size: 100,
      clothes: {
        wear: 17,
        top: 0,
        bottom: 0,
        shirt: body ? 3 : 0,
        pants: body ? 3 : 0,
        pattern: 0,
        accessory: 0,
      },
    },
  };
}
export function guest(index: number): Actor {
  const n = Math.abs(index % 997);
  const actor = make(
    n % 2,
    ["Mira", "Theo", "Luz", "Rio", "June", "Kai", "Sage", "Noa"][n % 8]!,
  );
  const v = actor.character;
  v.shape.style = [0, 2, 4, 5, 3, 1, 8, 6][n % 8]!;
  v.shape.face = [0, 2, 1, 3][n % 4]!;
  v.colors.tone = [2, 4, 6, 1, 5, 7, 3, 0][n % 8]!;
  v.colors.hair = [2, 1, 0, 3, 1, 2, 4, 5][n % 8]!;
  v.colors.beard = n % 8 === 3 ? 2 : 0;
  v.size = [99, 105, 94, 101, 103, 89, 99, 102][n % 8]!;
  v.clothes = {
    top: 0,
    bottom: 0,
    wear: [17, 5, 17, 13, 25, 9, 5, 17][n % 8]!,
    shirt: [0, 3, 2, 7, 6, 4, 9, 5][n % 8]!,
    pants: [3, 0, 1, 6, 2, 3, 5, 4][n % 8]!,
    pattern: [0, 3, 1, 2, 1][n % 5]!,
    accessory: [3, 0, 1, 2, 0, 0, 1, 2][n % 8]!,
  };
  return actor;
}

export function integer(input: unknown, low: number, high: number) {
  if (
    typeof input !== "number" ||
    !Number.isSafeInteger(input) ||
    input < low ||
    input > high
  )
    throw Error("Invalid option");
  return input;
}
export function tuple(input: unknown, length: number): unknown[] {
  if (!Array.isArray(input) || input.length !== length)
    throw Error("Invalid record");
  return input;
}

// Values through 255 are the original wire format. Extension bit 12
// distinguishes new cuts from corrupt legacy records. One canonical
// encoding per outfit keeps every published address stable.
function outfitFlags(wear: number, top: number, bottom: number) {
  return (
    (wear & 31) +
    32 * (top & 3) +
    128 * (bottom & 1) +
    256 * (top >> 2) +
    1024 * ((wear >> 5) & 3) +
    (top > 2 || wear > 31 || bottom > 1 ? 4096 : 0) +
    8192 * ((wear >> 7) & 31) +
    262144 * (bottom >> 1) +
    524288 * (wear >> 12)
  );
}
export function pack(v: Character) {
  const { wear, top, bottom, shirt, pants, pattern, accessory } = v.clothes;
  return [
    shapeKey(v.shape),
    colorKey(v.colors),
    v.size,
    outfitFlags(wear, top, bottom),
    shirt,
    pants,
    pattern,
    accessory,
    ...portraitWords(v.detail),
  ];
}
export function unpack(input: unknown): Character {
  const length =
    Array.isArray(input) && (input.length === 10 || input.length === 11)
      ? input.length
      : 8;
  const [
    shape,
    colors,
    size,
    wear,
    shirt,
    legs,
    pattern,
    accessory,
    face,
    hair,
    fine,
  ] = tuple(input, length);
  // The low five bits select parts of the base rig. Default cuts leave
  // every previously published outfit and character address unchanged.
  const flags = integer(wear, 1, 2621439);
  const top = integer(
    ((flags >> 5) & 3) + 4 * ((flags >> 8) & 3),
    0,
    tops.length - 1,
  );
  const bottom = integer(
    ((flags >> 7) & 1) + 2 * ((flags >> 18) & 1),
    0,
    bottoms.length - 1,
  );
  const mask =
    (flags & 31) |
    (((flags >> 10) & 3) << 5) |
    (((flags >> 13) & 31) << 7) |
    ((flags >> 19) << 12);
  if (sleeveOf(mask) >= sleeves.length || (!longSleeve(top) && sleeveOf(mask)))
    throw Error("Invalid sleeve position");
  const option = integer(accessory, 0, Number.MAX_SAFE_INTEGER);
  integer(accessoryBase(option), 0, accessories.length - 1);
  optics(option);
  if (
    !(mask & 1) ||
    !validWear(mask & 31) ||
    bagOf(mask) >= bags.length ||
    chainOf(mask) >= chains.length ||
    shoeMask(mask, feet(mask)) !== mask ||
    flags !== outfitFlags(mask, top, bottom)
  )
    throw Error("Invalid outfit");
  return {
    ...(length > 8
      ? {
          detail: portraitDetail(
            face,
            hair,
            length === 11
              ? integer(fine, 1, Number.MAX_SAFE_INTEGER)
              : undefined,
          ),
        }
      : {}),
    shape: shapeOf(integer(shape, 0, Number.MAX_SAFE_INTEGER)),
    colors: colorsOf(integer(colors, 0, Number.MAX_SAFE_INTEGER)),
    size: integer(size, 65, 120),
    clothes: {
      wear: mask,
      top,
      bottom,
      shirt: integer(shirt, 0, shirts.length - 1),
      pants: integer(legs, 0, pants.length - 1),
      pattern: integer(pattern, 0, patterns.length - 1),
      accessory: option,
    },
  };
}
export function layers(v: Character) {
  const { style, ...shape } = v.shape;
  const { tone, eyes, hair, beard } = v.colors;
  return {
    figure: [
      shapeKey({ ...shape, style: 0 }),
      tone,
      eyes,
      v.size,
      ...figureWords(v.detail),
    ],
    grooming: [style, hair, beard, ...extra(hairDetails, v.detail)],
    outfit: pack(v).slice(3, 8),
  };
}
export function fromLayers(
  figure: unknown,
  grooming: unknown,
  outfit: unknown,
): Character {
  const n =
    Array.isArray(figure) && (figure.length === 5 || figure.length === 6)
      ? figure.length
      : 4;
  const [shape, tone, eyes, size, f, fine] = tuple(figure, n);
  const [style, hair, beard, g] = tuple(
    grooming,
    Array.isArray(grooming) && grooming.length === 4 ? 4 : 3,
  );
  const base = shapeOf(integer(shape, 0, Number.MAX_SAFE_INTEGER));
  if (base.style !== 0)
    throw Error("A figure stores hair in its grooming layer");
  const colors = colorKey({
    tone: integer(tone, 0, 255),
    eyes: integer(eyes, 0, 255),
    hair: integer(hair, 0, 255),
    beard: integer(beard, 0, 255),
  });
  const form = shapeKey({ ...base, style: integer(style, 0, 255) });
  const extended = n > 4;
  const styled = Array.isArray(grooming) && grooming.length === 4;
  const detail =
    extended || styled
      ? [
          extended ? integer(f, n === 6 ? 0 : 1, Number.MAX_SAFE_INTEGER) : 0,
          styled ? integer(g, 1, Number.MAX_SAFE_INTEGER) : 0,
          ...(n === 6 ? [integer(fine, 1, Number.MAX_SAFE_INTEGER)] : []),
        ]
      : [];
  return unpack([form, colors, size, ...tuple(outfit, 5), ...detail]);
}
