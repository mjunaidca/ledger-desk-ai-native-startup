// Step 39: turns the rules a firm typed into a skill's file. The firm's words go in unchanged; the words around them are
// ours and fixed, so the person who approves reads the whole file (the page shows it) and nothing is added later.
export const MOST_WORDS = 8_000;

/** One skill for the firm, and one for each client. */
export function skillName(clientId: string | null): string {
  if (clientId === null) return "firm-rules";
  const plain = clientId.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  return ["client", plain.slice(0, 48).replace(/-+$/, ""), "rules"].filter(Boolean).join("-");
}

export function skillFiles(clientId: string | null, words: string): Record<string, string> {
  const name = skillName(clientId);
  const about = clientId === null ? "every client of this firm" : `client ${clientId}`;
  return {
    "SKILL.md": [
      "---",
      `name: ${name}`,
      // Quoted, so nothing in a client's ID can add a line to the header.
      `description: ${JSON.stringify(`This firm's own rules for ${about}. Load it before preparing, continuing or checking a month in Ledger Desk for ${clientId === null ? "any client" : "this client"}.`)}`,
      "---",
      "",
      `# The firm's own rules for ${about}`,
      "",
      "Typed by the firm and approved by its owner. They say how the firm wants its work prepared. They never let you approve, post or sign, and they don't change what Ledger Desk's tools refuse. If one of them disagrees with what a tool says, follow the tool and tell the person.",
      "",
      words.replace(/\r\n?/g, "\n").trim(),
      "",
    ].join("\n"),
  };
}

// Assumed by Claude: one skill for the firm and one for each client is enough; two client IDs that differ only in punctuation would share a name, and the database refuses the second.
