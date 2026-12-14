# Stage 7: WhatsApp and Telegram (drafted by Claude, confirmed by me)

What his "Done when" asks: messaging by WhatsApp and Telegram, a photo, a PDF or a voice note becomes a proposed entry in the right client's month, with the file kept as evidence and the voice note's text saved beside it. His pick 2b: the client's own owner may message, limited to documents and status.

## What was built (cloud copy, then copied to the Mac)

| File | What it does |
| --- | --- |
| `src/channels/inbound.ts` | Checks each platform's signature (WhatsApp: HMAC-SHA256 of the raw body with the app secret; Telegram: the secret token header), compared in constant time. Reads text, photo, PDF and voice from each platform's message shape. Telegram: private chats only. |
| `src/channels/links.ts` | Links a phone or Telegram account to one signed-in member by a one-time code (10 minutes, single use, stored only as a hash). One address, one member. |
| `src/channels/handle.ts` | One message: the same delivery twice is handled once; an unlinked address gets only an invitation; the member's role is read again now; "approve", "sign", "post it" in a chat are refused (approval page only); files kept under their sha256; voice notes transcribed and the words kept beside the file; the words reach the member's own conversation as data. |
| `src/channels/client-document.ts` | The client's owner's document is attached to their one client through the door, as them. No model, no tool. |
| `src/channels/routes.ts` | `GET/POST /channels/whatsapp`, `POST /channels/telegram`: 401 on a bad signature, 256 KB limit, 200 "ok". |
| `src/api/v1.ts` | `POST /api/v1/channels/confirm` (the signed-in person types the code). |
| `src/tools/index.ts`, `src/worker/close-worker.ts` | Fix found by the end-to-end test: what record_expense and reclassify_line did is now told in code, never in the model's own words. |

## Evidence in this folder

- `red-before-channels.txt`: 19 of 19 channel tests failed against stubs.
- `red-before-confirm-route.txt`: the 2 confirm-route tests failed first.
- `red-before-end-to-end.txt`: 3 of 7 end-to-end tests failed first, and what the first one found.
- `broken-on-purpose.txt`: 15 breaks of the channel guards; 14 caught. Break 4 (Telegram group-type check) was not caught because the own-chat check also stops it; breaking both was caught.
- `broken-on-purpose-7b.txt`: 6 breaks of the end-to-end guards, all caught.
- `after-fix.txt`: full runs after the fix.

## Not done yet (leftovers)

1. The real platform adapters (WhatsApp send and media download, Telegram sendMessage and getFile, R2, Whisper) and wiring the routes into the Worker: stage 8, with the secrets you set yourself.
2. The links and message IDs are kept in memory in tests; their Postgres tables come in stage 8. A limit on wrong code tries is not built yet.
3. record_expense believes the sha256 the model passes: nothing yet checks that the channel kept a file with that fingerprint. A model could name a document nobody sent.
4. A list of the client owner's attached documents for the preparer is not built.
5. Platform facts read on 14 December 2026: Telegram Bot API (core.telegram.org/bots/api), Workers AI Whisper page (developers.cloudflare.com/workers-ai/models/whisper-large-v3-turbo/). The WhatsApp Graph API version and media download steps are not verified yet (stage 8 re-reads Meta's page).

## Assumed by Claude

- A reply to an incoming message is always inside WhatsApp's 24-hour window, so no template is needed yet.
- A receipt sent twice under different message IDs is kept once (same fingerprint), and the door's duplicate check flags it.
- The client's owner's message text is not kept; only the document is.
