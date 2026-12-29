export declare function newKey(): string;
/** Runs the standalone Node client with arguments after the program name. */
export declare function runCLI(args: readonly string[]): Promise<void>;
export declare class NPCError extends Error {
  code: string;
  status: number;
  retryAfter: number;
  constructor(code: string, message: string, status?: number, delay?: number);
}
export type Ready = {
  id: string;
  state: "ready";
  asset: string;
  bytes: number;
  sha256: string;
  downloadUntil: number;
  walkMetersPerSecond: number;
  clips: ("Idle" | "Walk")[];
};
export type JobState = Ready | {
  id: string;
  state: "planning" | "queued" | "rendering" | "failed";
};
export interface WaitOptions {
  onState?: (row: JobState) => void;
  signal?: AbortSignal;
  timeout?: number;
}
export interface CharacterJob {
  readonly id: string;
  status(): Promise<JobState>;
  wait(options?: WaitOptions): Promise<Ready>;
  download(receipt: Ready): Promise<ArrayBuffer>;
}
export declare function client(key: string): {
  register(): Promise<{ expires: number; credits?: number }>;
  create(brief: string, action: string): Promise<JobState>;
  job(id: string): CharacterJob;
  status(id: string): Promise<JobState>;
  wait(id: string, options?: WaitOptions): Promise<Ready>;
  download(asset: Pick<Ready, "id" | "state" | "sha256" | "bytes">): Promise<ArrayBuffer>;
};
