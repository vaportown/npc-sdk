import type * as T from "three";
import type { CrowdDress, HeadwearProp } from "./index.js";
/**
 * Build a lightweight 3D accessory group in head-local metres (origin near skull center,
 * +Y up, +Z forward) for mounting on a Studio skeleton's head/neck bones or Three.js avatar.
 */
export declare function buildHeadAccessories(spec: WearableSpec): T.Group | undefined;
/**
 * Draw fast batched headwear, scarf, sunglasses, or ski goggles onto an instanced
 * Earth crowd pedestrian using People's local-space part emitter.
 */
export declare function drawCrowdWearables(part: (forward: number, up: number, right: number, length: number, height: number, width: number, ink: number, tilt?: number, spread?: number) => void, lean: number, crest: number, side: number, dress: Pick<CrowdDress, "headwear" | "headwearColor" | "scarf" | "sunglasses" | "goggles">, close: boolean): void;
/** Dispose every geometry and material created by `buildHeadAccessories`. */
export declare function disposeHeadAccessories(group: T.Object3D): void;
export interface WearableSpec {
    readonly headwear: HeadwearProp;
    readonly headwearColor: number;
    readonly scarf?: number;
    readonly sunglasses?: boolean;
    readonly goggles?: boolean;
}
