export function fingerprintOf(files: Record<string, string>): string;
export function generated(): string;
export function sharedSkills(): Array<{ name: string; version: number; files: Record<string, string>; fingerprint: string; approved: { by: string; at: string; fingerprint: string } | null }>;
