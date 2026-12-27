// The public portrait and garment shapes omit Studio internals.
export interface Position {
  lat: number;
  lon: number;
}
export interface Character {
  readonly size: number;
  readonly shape: Record<string, number>;
  readonly colors: Record<string, number>;
  readonly clothes: Record<string, number>;
  readonly detail?: Record<string, unknown>;
}
export interface Garment {
  readonly kind: string;
  readonly style?: string;
  readonly open?: number;
  readonly lens?: string;
  readonly colors?: Readonly<Record<string, string>>;
}
export type PackedCharacter = Readonly<ReturnType<typeof pack>>;
export declare function unpack(code: PackedCharacter): Character;
export declare const explorerSeed: number;
export declare const explorer: Human;
export declare function streetPortrait(human: Human, env?: EnvironmentContext): Record<string, unknown>;
export declare function streetPortraitBundle(
  human: Human,
  env?: EnvironmentContext,
): {
  link: Record<string, unknown>;
  persona: Persona;
  outfit?: OutfitPlan;
  wearables?: {
    headwear: HeadwearProp;
    headwearColor: number;
    sunglasses: boolean;
    goggles: boolean;
    scarf?: number;
  };
  accessories?: {
    headwear: HeadwearProp;
    headwearColor: number;
    sunglasses: boolean;
    goggles: boolean;
    scarf?: number;
  };
};
