// The one request this service answers: text in, labelled spans out. Both sides are checked with Zod.
import { z } from "zod";

export const LABELS = ["account_number", "private_address", "private_date", "private_email", "private_person", "private_phone", "private_url", "secret"] as const;
export const MAX_CHARS = 20_000;

export const DetectRequest = z.strictObject({
  text: z.string().max(MAX_CHARS),
  /** 0 is the model's own setting. Higher marks more (fewer misses, more false marks); lower marks less. */
  strictness: z.number().min(-10).max(10).default(0),
});
export const Span = z.object({
  label: z.enum(LABELS),
  /** Positions in the text as JavaScript counts them: text.slice(start, end) is the marked piece. */
  start: z.number().int().min(0),
  end: z.number().int().min(1),
  /** The model's own confidence for the piece, from 0 to 1. Not a measured chance of being right. */
  score: z.number().min(0).max(1),
});
export const DetectResponse = z.strictObject({ spans: z.array(Span) });
export type DetectRequest = z.infer<typeof DetectRequest>;
export type DetectResponse = z.infer<typeof DetectResponse>;
export type Span = z.infer<typeof Span>;
export type Label = (typeof LABELS)[number];
