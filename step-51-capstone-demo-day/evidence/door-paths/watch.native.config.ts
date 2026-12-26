import { mergeConfig } from "vitest/config";
import base from "./vitest.native.config";
import { watchTheBooks } from "../../step-51-capstone-demo-day/evidence/door-paths/watch-the-books.mjs";
export default mergeConfig(base, { plugins: [watchTheBooks()], test: { testTimeout: 60_000 } });
