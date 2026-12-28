# The package for OpenAI's directory

One upload serves ChatGPT and Codex. **Built and checked by us, not submitted.** OpenAI's own checks run only after an upload. How to submit: [how-to-submit.md](../docs/listing/chatgpt/how-to-submit.md).

| File | What it is |
| --- | --- |
| `plugin.json` | Listing texts, the five tests that should work, the three that should be refused, release notes |
| `mcp.json` | Our server's address and how a person signs in. It holds no secret |
| `build.mjs` | Copies the two skills and the icon from [the Claude plugin](../plugin/README.md), so both apps get the same ones, and writes `dist/ledger-desk-chatgpt.zip` |
| `check.mjs` | Checks the package against [OpenAI's written limits](https://developers.openai.com/plugins/deploy/submission), opened on 27 December 2026 |
| `check.test.mjs` | Breaks the package in 13 ways and expects each to be noticed |

```sh
node --test check.test.mjs
```

```sh
node build.mjs
```

## Still owed before anyone can press Submit

- The address of a video that shows the eight tests.
- The countries where it may be used.
- A reviewer's account ([steps](../docs/listing/chatgpt/reviewer-account.md)), tried in ChatGPT itself.
- The founder's identity checked by OpenAI.

## Assumed by Claude

- Category "Productivity": OpenAI names it as an example. Its form may offer one that fits better.
- The plugin's two slash commands stay out, because OpenAI's package has no folder for them.
- The version number is the same as the Claude plugin's.
