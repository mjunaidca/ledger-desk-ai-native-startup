export function fromLock(lock: { build_id: string; as_of: string; dirty: boolean; ksor_version: string; documents: Array<{ path: string; sha256: string; status: string; admitted?: string[] }> }): string;
export function allRules(lock: unknown, read: (path: string) => string): string;
