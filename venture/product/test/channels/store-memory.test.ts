// The channel store's rules, over the in-memory stand-in (stage 8). Postgres runs the same suite in test/native/channels-postgres.node.ts.
import { memoryChannelStore } from "../../src/channels/links";
import { channelStoreSuite } from "./store-contract";

channelStoreSuite("in memory", async () => memoryChannelStore());
