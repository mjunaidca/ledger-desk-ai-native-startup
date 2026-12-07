# What I say before every conversation

Drafted by Claude on 6 December 2026 (03:05 UTC) from step 11's README and `docs/privacy-and-evidence.md`; reviewed by Claude at 13:05 UTC (written replies, the recording rule's source, and how to ask for deletion were added). I read the first draft at 12:24 UTC ("all look ok except for outreach"); Changed by Claude on 7 December 2026 (05:22 UTC) after the Codex review: the script and the written line now say that the no-name notes are public and read by a reviewer and an AI, and the deletion promise says what can't be removed from history. Confirmed by me in the chat on 7 December 2026 at 05:50 UTC, after reading it: "consent is ok, I read".

## On a call: the script

Said at the start of every conversation, before the first question, whatever the channel.

> Thanks for making the time. Before we start, four quick things.
>
> 1. **Who I am:** I'm [my first name], an independent founder with accounting training, based in Pakistan. *(Changed 7 December 2026, step 12, my decision: the Ledger Desk name waits until step 14.)*
> 2. **Why I'm asking:** I'm learning how [owners like you / practices like yours] handle books, cash and month-end today. I'm not selling anything on this call.
> 3. **How notes are kept:** I'll take notes. What I keep for my work has no names: you and your company are a code, and I keep only your role, trade, state and a size band. Those no-name notes go into a project folder that is public, and a course reviewer and an AI assistant read them. My raw notes stay private, where only I can open them.
> 4. **You're in control:** you can skip any question or stop at any time. If you later want your notes deleted, reply to my email. I'll delete my raw notes and take the no-name note out of the project, and tell you when it's done. An older copy of that no-name note can stay in the project's history, which is one reason it never has your name in it.
>
> Is it OK if I take notes? ... And would it be OK to record the call, only so I don't miss anything? It's fine to say no.

## In writing: one line in every message

A person who answers by reply never hears the script, so every outreach message carries this line before they answer: "I keep answers without your name or your company's name, in notes that are part of a public course project." If they answer, the reply itself stays in my mailbox, and only an anonymized note goes in the repo. Consent for a written answer is recorded as `consent_notes = yes` only if I later talk to them and ask; a written answer on its own leaves both consent columns empty.

*Added 7 December 2026 (step 14), drafted by Claude, my "yes" at 12:26 UTC:* an emailed prototype session counts only if the person pressed "I agree, open Monday's note" under the page's consent line, so their summary shows `consent: yes`. A summary without it is not used.

## Rules

- **Ask everyone on the call, every time, before recording.** If anyone says no, or doesn't answer clearly, don't record. Florida, one of my two states, makes recording lawful "when all of the parties to the communication have given prior consent" ([Florida Statutes 934.03(2)(d)](https://www.flsenate.gov/Laws/Statutes/2026/934.03), opened 6 December 2026). Other states' rules were not checked; asking everyone, every time, is the strictest version, so it is the one I follow everywhere.
- **Record the answers in the tracker** as `yes` or `no` in `consent_notes` and `consent_recording`. Never the person's name. The tracker's check refuses a `held` row with no consent answer.
- **If they say no to notes,** talk only if they still want to; write nothing afterwards that could identify them, and mark the row `consent_notes = no`. That conversation's details don't go in Git.
- **Recordings and raw notes** live in the same private place as the list of firms, never in the repo folder.
- **Deletion:** when someone asks, I delete their recording, raw notes, sheet row details and any video I made for them, keep only the ID with status `opted_out`, and tell them it's done. An anonymized note that is already committed is removed from the current files; it stays in Git history, and I tell the person so.
- **Pasting into an AI:** only anonymized notes (step 12), never a recording, a reply or raw notes.

## Unverified

- Recording rules in states other than Florida, and any rule in Pakistan on recording a call or storing a person's details: not checked. The practice above (ask everyone, keep names out, delete on request) doesn't depend on the answer, but `docs/privacy-and-evidence.md` asks me to follow the law where I live and where they live, so an official source or a local adviser confirms it before interviews go past the first few.
