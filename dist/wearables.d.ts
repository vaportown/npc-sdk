import type * as T from "three";
import type { HeadwearProp } from "./index";

export interface WearableSpec {
  readonly headwear: HeadwearProp;
  readonly headwearColor: number;
  readonly sunglasses?: boolean;
  readonly goggles?: boolean;
  readonly scarf?: number;
}
export declare function buildHeadAccessories(spec: WearableSpec): T.Group | undefined;
export declare function disposeHeadAccessories(group: T.Object3D): void;
