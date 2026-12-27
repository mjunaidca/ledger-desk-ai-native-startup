// Checks the package against the limits OpenAI writes down for a submission, read on 27 December 2026:
// https://developers.openai.com/plugins/deploy/submission. Only OpenAI's own upload can accept or refuse the ZIP.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, normalize } from "node:path";

const text = (v) => typeof v === "string" && v.trim() !== "";
const https = (v, max) => {
  if (!text(v) || v.length > max) return false;
  try { const u = new URL(v); return u.protocol === "https:" && !u.username && !u.password && !u.hash; } catch { return false; }
};
/** Every file in the folder, as paths from its root. */
export const filesIn = (dir, at = "") => readdirSync(join(dir, at)).flatMap((n) => {
  const p = join(at, n);
  return statSync(join(dir, p)).isDirectory() ? filesIn(dir, p) : [p];
}).sort();

/** Reads a built package. `wrong` has to be repaired; `owed` is needed before Submit and isn't in the package yet. */
export function check(dir) {
  const wrong = [], owed = [];
  const say = (ok, what) => { if (!ok) wrong.push(what); };
  const json = (f) => { try { return JSON.parse(readFileSync(join(dir, f), "utf8")); } catch { wrong.push(`${f} is missing or isn't JSON`); return {}; } };
  const p = json("plugin.json"), m = json("mcp.json");
  const ours = p.extensions?.["com.openai"] ?? {}, face = ours.interface ?? {}, review = ours.review ?? {};

  say(p.$schema === "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json", "plugin.json: $schema");
  say(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.name ?? "") && p.name.length <= 64, "name: lowercase letters, numbers and single hyphens, 64 at most");
  say(/^\d+\.\d+\.\d+$/.test(p.version ?? ""), "version: like 1.0.0");
  say(text(p.description) && p.description.length <= 4000, "description: 4000 characters at most");
  say(text(p.author?.name) && p.author.name.length <= 120, "author.name: 120 characters at most");
  say((p.keywords ?? []).length <= 25, "keywords: 25 at most");
  for (const [k, max] of [["displayName", 30], ["shortDescription", 30], ["longDescription", 4000], ["developerName", 80], ["category", 120]]) say(text(face[k]) && face[k].length <= max, `${k}: needed, ${max} characters at most`);
  for (const k of ["websiteURL", "supportURL", "privacyPolicyURL", "termsOfServiceURL"]) say(https(face[k], 1024), `${k}: an https address`);
  say((face.capabilities ?? []).length <= 20 && (face.capabilities ?? []).every((c) => text(c) && c.length <= 120), "capabilities: 20 at most, 120 characters each");
  const starts = [face.defaultPrompt ?? []].flat();
  say(starts.length <= 3 && new Set(starts).size === starts.length && starts.every((s) => text(s) && s.length <= 128 && !s.includes("@")), "defaultPrompt: 3 different ones at most, 128 characters each, no @");

  const inside = (path) => text(path) && path.startsWith("./") && !normalize(path).startsWith("..") && existsSync(join(dir, path));
  for (const k of ["logo", "composerIcon"]) {
    if (!inside(face[k])) { wrong.push(`${k}: the file isn't in the package`); continue; }
    const b = readFileSync(join(dir, face[k]));
    const png = b.subarray(0, 8).toString("hex") === "89504e470d0a1a0a", w = png ? b.readUInt32BE(16) : 0, h = png ? b.readUInt32BE(20) : 0;
    say(png && w === h && w >= 48 && w <= 4096 && b.length <= 5 * 1024 * 1024, `${k}: a square PNG of 48 to 4096 pixels, 5 MB at most`);
  }
  say(ours.onboardingSkill === undefined || inside(ours.onboardingSkill), "onboardingSkill: the file isn't in the package");
  const files = filesIn(dir), skills = files.filter((f) => /^skills\/[^/]+\/SKILL\.md$/.test(f));
  say(skills.length > 0, "skills: none in the package");
  for (const f of skills) {
    const head = /^---\n([\s\S]*?)\n---\n/.exec(readFileSync(join(dir, f), "utf8"))?.[1] ?? "";
    say(new RegExp(`^name: ${f.split("/")[1]}$`, "m").test(head) && /^description: \S/m.test(head), `${f}: name (the same as its folder) and description`);
  }

  const servers = Object.values(m.mcpServers ?? {});
  say(servers.length === 1, "mcp.json: exactly one server");
  for (const s of servers) {
    const auth = s.extensions?.["com.openai"]?.auth ?? {};
    say(https(s.url, 2048), "the server's address: https");
    say(s.headers === undefined, "the server: no headers");
    say(auth.type === "oauth" && https(auth.authorizationUrl, 2048) && https(auth.tokenUrl, 2048), "sign-in: oauth with both addresses");
    say(JSON.stringify(auth.client) === '{"mode":"cimd"}', "sign-in: client holds only mode cimd");
  }

  const { positive = [], negative = [] } = review.test_cases ?? {};
  say(positive.length === 5 && positive.every((c) => text(c.description) && text(c.prompt) && text(c.tools_triggered) && text(c.expected_behavior)), "five tests that should work, each with its tools and result");
  say(negative.length === 3 && negative.every((c) => text(c.description) && text(c.prompt)), "three tests that should be refused");
  say(text(ours.publication?.release_notes), "release notes");
  if (!https(review.demo_recording_url, 1024)) owed.push("review.demo_recording_url: the address of the video");
  if (ours.publication?.countries === undefined) owed.push("publication.countries: where it may be used, or [] for everywhere");

  // OpenAI refuses these fields in a package. A reviewer's password goes only into OpenAI's own form.
  const all = JSON.stringify([p, m]);
  for (const k of ["test_credentials", "reviewer_instructions", "clientSecret", "password", "apps", "hooks"]) say(!all.includes(`"${k}"`), `${k} may not be in the package`);
  say(!files.some((f) => /(^|\/)(\.env|\.app\.json|\.dev\.vars|hooks)/.test(f)), "a file that may not be in the package");
  return { wrong, owed };
}

// Assumed by Claude:
// - A plain version like 1.0.0 is enough: we don't use pre-release versions here.
// - The category has no written limit; 120 characters is ours.
