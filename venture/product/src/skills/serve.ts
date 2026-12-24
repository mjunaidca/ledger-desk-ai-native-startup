// Step 39: which skills this person's AI app is given, through the standard Skills extension (io.modelcontextprotocol/skills).
// The reader has filtered already, in the database, behind the firm's wall. Every rule is checked again here, so a fault
// in the reader does not reach another firm.
import { type Skill, SkillsExtension, skillEntry } from "@modelcontextprotocol/server/ext/skills";
import { may } from "../auth/roles";
import type { Caller } from "../dsor/types";
import type { SkillReader, SkillVersion } from "./contract";

const uriOf = (name: string) => `skill://${name}/`;

/** The newest approved version of each skill this person may have. `mine` is the clients they are assigned to, read for this request. */
export function forPerson(person: Caller, mine: readonly string[], all: readonly SkillVersion[]): SkillVersion[] {
  if (person.kind !== "human" || !may(person.roles, "load_skills")) return [];
  const best = new Map<string, SkillVersion>();
  for (const v of all) {
    if (!v.approved || v.approved.fingerprint !== v.fingerprint) continue;
    if (v.for.scope !== "shared" && v.for.firmId !== person.firmId) continue;
    if (v.for.scope === "client" && !mine.includes(v.for.clientId)) continue;
    const had = best.get(v.name);
    // Two skills can't share an address. Ours wins over a firm's.
    if (had && had.for.scope === "shared" && v.for.scope !== "shared") continue;
    if (had && (had.for.scope === "shared") === (v.for.scope === "shared") && had.version >= v.version) continue;
    best.set(v.name, v);
  }
  return [...best.values()].sort((a, b) => (a.name < b.name ? -1 : 1));
}

export function skillsExtension(p: { person: Caller; mine: readonly string[]; reader: SkillReader; log(line: Record<string, string | number>): void }): SkillsExtension {
  const line = (event: string, v: SkillVersion) => p.log({ event, firm: p.person.firmId, skill: v.name, version: v.version });
  const served = async () => forPerson(p.person, p.mine, await p.reader.versions(p.person));
  /** One bad skill is left out and told to us; it doesn't take the others with it. */
  const entry = async (v: SkillVersion): Promise<Skill | undefined> => {
    try {
      return await skillEntry(v.name, v.files);
    } catch {
      line("skill_unreadable", v);
      return undefined;
    }
  };
  const at = async (uri: string) => (await served()).find((v) => uri.startsWith(uriOf(v.name)));
  return new SkillsExtension({
    // Every answer depends on who asks, so no shared cache may keep one, and an app asks again each time.
    cacheHint: { ttlMs: 0, cacheScope: "private" },
    source: {
      list: async () => ({ skills: (await Promise.all((await served()).map(entry))).filter((e) => e !== undefined) }),
      get: async (uri) => {
        const v = await at(uri);
        return v && uri === `${uriOf(v.name)}SKILL.md` ? entry(v) : undefined;
      },
      read: async (uri) => {
        const v = await at(uri);
        const path = v ? uri.slice(uriOf(v.name).length) : "";
        if (!v || !Object.hasOwn(v.files, path)) return undefined;
        // How we notice an AI app that never opens the method: the skill's name and version, never its words.
        line("skill_read", v);
        return { text: v.files[path]!, mimeType: "text/markdown" };
      },
    },
  });
}

// Assumed by Claude:
// - The client's own contact is given no skill: a firm's method and its notes on a client are for the firm's staff.
// - Every file of a skill is text. Nothing that runs is served.
