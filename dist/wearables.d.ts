import type * as T from "three";
import type { CrowdDress, HeadwearProp } from "./index.js";
/** A single indexed mesh in meters with the grip or skull at the origin.
 * +X is forward. Use one geometry per shape and share it across instances. */
export declare function buildPropGeometry(kind: PropShape, fine?: boolean): T.BufferGeometry;
/** Apply the instance color to cloth only. Keep the base material white. */
export declare function propMaterial(): T.MeshPhongMaterial;
/** Stable fabric and size for a resident across poses and detail levels. */
export declare function umbrellaStyle(seed: number): {
    color: number;
    width: number;
};
export type PropShape = "stop_paddle" | "umbrella" | "phone" | "scarf" | "sunglasses" | "goggles" | Exclude<HeadwearProp, "none">;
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
