import type * as T from "three";
import type { CrowdDress, HeadwearProp } from "./index.js";
/** A single indexed mesh in meters with the grip or skull at the origin.
 * +X is forward. Use one geometry per shape and share it across instances. */
export declare function buildPropGeometry(kind: PropShape, fine?: boolean): T.BufferGeometry;
/** The screen faces -X. Place a live display at this offset from the grip. */
export declare const phoneScreen: {
    readonly width: 0.069;
    readonly height: 0.139;
    readonly offset: 0.0075;
};
/** Apply the instance color to cloth only. Keep the base material white. */
export declare function propMaterial(): T.MeshPhongMaterial;
/** Stable fabric and size for a resident across poses and detail levels. */
export declare function umbrellaStyle(seed: number): {
    color: number;
    width: number;
};
export type PropShape = "coffee_cup" | "stop_paddle" | "umbrella" | "phone" | "scarf" | "sunglasses" | "goggles" | Exclude<HeadwearProp, "none">;
/** Submit one tool to a crowd renderer. Both palms and the ground are in the
 * same +X forward frame in meters. Tool tips follow the second palm when held. */
export declare function drawHandProp(item: HandProp, paint: PropPainter, palm: PropPoint, other?: PropPoint, tilt?: number): void;
export type HandProp = "cup" | "meal" | "bag" | "hammer" | "racket" | "ski_poles" | "trekking_poles" | "bat" | "golf_club" | "fishing_rod" | "guitar" | "paintbrush" | "binoculars" | "camera" | "shovel" | "paddle";
export interface PropPoint {
    readonly x: number;
    readonly y: number;
    readonly z: number;
}
export interface PropPainter {
    part(x: number, y: number, z: number, length: number, height: number, width: number, color: number, tilt?: number): void;
    link(x: number, y: number, z: number, endX: number, endY: number, endZ: number, diameter: number, color: number): void;
}
/** A traffic-facing hand signal with a high-visibility uniform. */
export declare const crossingGuard: {
    readonly shirt: 14871608;
    readonly headwear: "cap";
    readonly headwearColor: 15329346;
    readonly signal: "stop_paddle";
};
/** The palm and collar are expressed in the same frame, in metres. */
export declare function drawLeash(paint: PropPainter, palm: PropPoint, collar: PropPoint): void;
/** Choose once on entering view, including the empty-handed case. A scripted
 * hand contact takes precedence until the hand is available again. */
export declare function walkingProp(start: WalkStart): WalkingProp;
export type WalkingProp = "phone" | "umbrella" | "none";
export interface WalkStart {
    readonly speed: number;
    readonly talking: boolean;
    readonly rain: number;
    readonly umbrella?: boolean;
    /** Stable, independent uniform samples in [0, 1) for a person. */
    readonly umbrellaRoll: number;
    readonly phoneRoll: number;
}
/** Draw a full-face helmet in metres relative to the rider's neck.
 * +X is forward and +Y is up. Trim follows the visor to each hinge. */
export declare function drawRiderHelmet(paint: RiderHelmetPainter, [x, y, z]: HelmetPoint, detail?: "near" | "far" | "shadow"): void;
export type HelmetPoint = readonly [
    number,
    number,
    number
];
export interface RiderHelmetPainter {
    shell(center: HelmetPoint, radii: HelmetPoint): void;
    visor(center: HelmetPoint, radii: HelmetPoint): void;
    trim(path: readonly HelmetPoint[], halfWidths: readonly number[], halfHeights: readonly number[]): void;
}
/** Draw in the prop frame. Place the kayak grips at Z ±0.36, the kite
 * bar across X, and the rod butt at the origin pointing toward -X.
 * Sculling blades extend to either side of the centre between the handles. */
export declare function drawWaterGear(kind: WaterGear, paint: WaterGearPainter, origin?: WaterGearPoint): void;
export type WaterGear = "kayak_paddle" | "fishing_rod" | "kite_bar" | "sculling_oars";
export type WaterGearPoint = [
    number,
    number,
    number
];
export type WaterGearSection = readonly [
    z: number,
    y: number,
    halfWidth: number,
    halfHeight: number
];
/** Coordinates are in metres, +Y up. Colors are sRGB integers. Boxes start
 * at the centre of their bottom face. Sweep ellipses in order along Z,
 * capping both ends. The color callback receives the folded angular index
 * (0 on either side of the top seam) and the ending section of each strip. */
export interface WaterGearPainter {
    bar(from: WaterGearPoint, to: WaterGearPoint, radius: number, color: number): void;
    box(x: number, y: number, z: number, width: number, height: number, depth: number, color: number): void;
    quad(a: WaterGearPoint, b: WaterGearPoint, c: WaterGearPoint, d: WaterGearPoint, color: number): void;
    triangle(a: WaterGearPoint, b: WaterGearPoint, c: WaterGearPoint, color: number): void;
    sweep(origin: WaterGearPoint, sections: WaterGearSection[], color: (side: number, section: number) => number, sides: number): void;
}
/**
 * Build a lightweight 3D accessory group in head-local metres (origin near skull center,
 * +Y up, +Z forward) for mounting on a Studio skeleton's head/neck bones or Three.js avatar.
 */
export declare function buildHeadAccessories(spec: WearableSpec): T.Group | undefined;
/**
 * Draw fast batched headwear, scarf, sunglasses, or ski goggles onto an instanced
 * Earth crowd pedestrian using People's local-space part emitter.
 */
export declare function drawCrowdWearables(part: (forward: number, up: number, right: number, length: number, height: number, width: number, ink: number, tilt?: number, spread?: number) => void, lean: number, crest: number, side: number, dress: WearableSpec, close: boolean): void;
/** Dispose every geometry and material created by `buildHeadAccessories`. */
export declare function disposeHeadAccessories(group: T.Object3D): void;
export interface WearableSpec {
    readonly headwear: HeadwearProp;
    readonly headwearColor: number;
    readonly scarf?: number;
    readonly sunglasses?: boolean;
    readonly goggles?: boolean;
}
