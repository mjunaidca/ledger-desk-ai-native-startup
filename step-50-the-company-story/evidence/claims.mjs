// Compares what a page says with what the file it cites says. Used by check-story.mjs here and by step 51's check-capstone.mjs.
// A claim is { says, from, has, read }: `says` finds the sentence in the page, `has` finds the same fact in the source. Each
// has groups, and the groups must be equal, so a figure that is changed on one side only is a problem. `read`, when a claim
// has one, works out from the source's groups what the page should say, for a sum or a word.
// Assumed by Claude: a claim and the link to its source belong on one line of the page.
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join, normalize } from "node:path";

const plain = (value) => (value ?? "").replace(/[*$,]/g, "").trim().toLowerCase();
const all = (text, pattern) => [...text.matchAll(new RegExp(pattern.source, `${pattern.flags.replace(/[gm]/g, "")}gm`))];
const linksOf = (page, text) => [...text.matchAll(/\]\(([^)\s]+)\)/g)].map((m) => m[1]).filter((to) => !/^https?:/.test(to))
  .map((to) => ({ to, path: to.startsWith("#") ? page : normalize(join(dirname(page), to.split("#")[0])), heading: to.split("#")[1] }));
/** GitHub's name for a heading: small letters, no signs, a dash for each space. */
const anchors = (text) => all(text, /^#+ (.+)$/).map((m) => m[1].replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, "").trim().replace(/\s/g, "-"));

/** Every local link of a page opens, and so does the heading it points to. */
export function linkProblems(page, text) {
  return linksOf(page, text).flatMap(({ to, path, heading }) => {
    if (!existsSync(path)) return [`${page}: link does not open: ${to}`];
    if (heading && statSync(path).isFile() && path.endsWith(".md") && !anchors(readFileSync(path, "utf8")).includes(heading)) return [`${page}: no such heading: ${to}`];
    return [];
  });
}

/** What a person must not find in a public page. */
export function privacyProblems(page, text) {
  const shown = text.replace(/\]\([^)]*\)/g, "]");
  return [
    ...(/[\w.+-]+@[\w-]+\.[a-z]{2,}/i.test(shown) ? [`${page}: an email address`] : []),
    ...(/(\+\d[\d\s().-]{8,}\d|\(\d{3}\)\s?\d{3}[-.\s]\d{4}|\b\d{3}[-.]\d{3}[-.]\d{4}\b|\b0\d{3}[-\s]?\d{7}\b)/.test(shown) ? [`${page}: a phone number`] : []),
  ];
}

/** Each claim is in the page once, beside a link to its source, and says what the source says. */
export function claimProblems(page, text, claims) {
  return claims.flatMap(({ says, from, has, read = (groups) => groups }) => {
    const found = all(text, says);
    if (found.length !== 1) return [`${page}: found ${found.length} times, not once: ${says.source}`];
    const start = text.lastIndexOf("\n", found[0].index) + 1;
    const end = text.indexOf("\n", found[0].index + found[0][0].length);
    const line = text.slice(start, end === -1 ? undefined : end);
    if (!existsSync(from)) return [`${page}: ${from} does not exist, and "${found[0][0]}" rests on it`];
    if (!linksOf(page, line).some((l) => l.path === from)) return [`${page}: "${found[0][0]}" does not link to ${from}`];
    const sources = all(readFileSync(from, "utf8"), has);
    if (sources.length !== 1) return [`${from}: found ${sources.length} times, not once: ${has.source}`];
    const said = found[0].slice(1).map(plain), meant = read(sources[0].slice(1).map(plain)).map((v) => plain(String(v)));
    if (!said.length || said.length !== meant.length) return [`this check compares nothing: ${says.source}`];
    return said.flatMap((v, i) => (v === meant[i] ? [] : [`${page}: says "${v}", but ${from} says "${meant[i]}" (${says.source})`]));
  });
}

/** Dates, step and section numbers, and the numbers of a list or a heading: they say where or when, not how much. */
const PLACES = [/\b\d{1,2} (January|February|March|August|December)( \d{4})?/, /\b(steps?|section|parts?) \d+(( to |, | and )\d+)*/i, /^(#+ |\| |)\d+\. /];

/** Every number in the page that no claim covers. `known` are the phrases a person has read and that need no source. */
export function looseNumbers(page, text, claims, known) {
  const blank = (s) => s.replace(/[^\n]/g, " ");
  let left = text.replace(/\]\([^)]*\)/g, blank);
  for (const { says } of claims) for (const m of all(text, says)) left = left.slice(0, m.index) + blank(m[0]) + left.slice(m.index + m[0].length);
  for (const place of PLACES) for (const m of all(left, place)) left = left.slice(0, m.index) + blank(m[0]) + left.slice(m.index + m[0].length);
  for (const phrase of known) left = left.replaceAll(phrase, blank(phrase));
  return all(left, /\$?\d[\d,]*(\.\d+)?%?/).map((m) => `${page}: "${m[0]}" has no source in this check, near "${left.slice(Math.max(0, m.index - 40), m.index + 40).replace(/\s+/g, " ").trim()}"`);
}
