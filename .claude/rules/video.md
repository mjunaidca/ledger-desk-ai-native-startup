# Making a demo video for a step

Learned on step 6 (4 December 2026). Worked example: `step-06-measure-an-ai-worker/evidence/video/` (`record.mjs`, `README.md`). Drafted by Claude; not yet confirmed by me.

## Honesty first

- A video Claude records is **footage, not a defence**. Label it on every frame, in the title card, the end card, the README, the YouTube title and description, and the feedback log: "Footage recorded by Claude; founder narration not done yet; not the founder's Defence N".
- Claude never scripts, voices or captions the founder's reasoning. Captions state only facts that a file in the repo shows (scores, costs, file names, line numbers), and name the file.
- The Defence line in `NOTES.md` stays "not done yet" until the founder records their own. Claude never fills it. A link to the footage goes on its own line, labelled as footage.
- Defences are recorded the same day. Footage does not replace that.

## Before recording

1. Wait until the step's reports are final. If another thread is still changing them, film only after it says it's done, and read its new paths. Never edit its files, and never run paid evals to make footage.
2. Read each number off the real file at record time, not from the brief. Step 6's brief said c08 used 111 output tokens, but that came from the first run; the re-run said 123. When they differ, show the current number and the old one, each with its source.
3. Plan the scenes (under 5 minutes): title card, tests running, the tool's own viewer (for example `npx promptfoo view -n -p 15577`), report tables, one cost worked out by hand, the failures and decision-log rows, the independent review, end card listing every source file.

## Recording (no screen permission, no paid calls)

- One Node script in the step's `evidence/video/` that builds each scene as an HTML page from the repo's files, opens it in headless Chromium with the global Playwright (`npm root -g`, `recordVideo` at 1600×900), adds a fixed label and caption bar, scrolls slowly, then encodes with `ffmpeg -c:v libx264 -crf 20 -pix_fmt yuv420p -movflags +faststart -an`.
- Terminal scenes replay real output captured just before (for example `npx vitest run --reporter=verbose`, run without an API key), with the capture time on screen.
- **Privacy:** replace the home folder with `~`, and shorten local file links (`/Users/...`) to their text. Never show `.env` files, keys, or real people's or customers' details.
- Check frames before sharing: `ffmpeg -ss <t> -i video.mp4 -frames:v 1 frame.png` at each scene. Look for misaligned tables, covered text and leaked paths.

## Files and sharing

- Add a `.gitignore` in the video folder for `*.mp4`, `*.webm`, `*.mov` and `build/`. Commit only the script and the README.
- Make a copy under 10 MB (`-crf 27 -preset slow`). The project folder takes up to 20 MB, and browser upload takes under 10 MB.
- The README lists each scene, its caption and source, and the YouTube text.
- YouTube is public and on my account: Claude asks first, then uploads through Studio in my Chrome as **Unlisted**, not made for kids, and records the link and time in the README.
- Log one row in the step's `bootcamp-feedback.md`, leaving "What I learned" to me.
