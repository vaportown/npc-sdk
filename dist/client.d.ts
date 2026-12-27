export declare function newKey(): string;
export declare class NPCError extends Error {
  code: string;
  status: number;
  retryAfter: number;
  constructor(code: string, message: string, status?: number, delay?: number);
}
export declare function client(key: string): {
  register(): Promise<{ expires: number; credits?: number }>;
  create(brief: string, action: string): Promise<{ id: string; state: string }>;
  status(id: string): Promise<Record<string, unknown>>;
  wait(
    id: string,
    opts?: { onState?: (row: Record<string, unknown>) => void; signal?: AbortSignal; timeout?: number },
  ): Promise<Record<string, unknown>>;
  download(asset: Record<string, unknown>): Promise<ArrayBuffer>;
};
