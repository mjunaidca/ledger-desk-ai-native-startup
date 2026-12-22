import assert from "node:assert/strict";
import { test } from "node:test";
import { bestPath, logSoftmax, offsets, pieces, readTags } from "../src/decode.ts";

const tags = readTags({ 0: "O", 1: "B-private_person", 2: "I-private_person", 3: "E-private_person", 4: "S-private_person" });
const row = (...p: number[]) => logSoftmax(p);

test("a name over two tokens is one piece, with no space at its edge", () => {
  const text = "Paid Ana Ruiz";
  const at = offsets(text, ["Paid", "ĠAna", "ĠRuiz"]);
  const lp = [row(9, 0, 0, 0, 0), row(0, 9, 0, 0, 0), row(0, 0, 0, 9, 0)];
  const [p, ...rest] = pieces(text, bestPath(lp, tags), tags, at, lp);
  assert.equal(rest.length, 0);
  assert.equal(text.slice(p!.start, p!.end), "Ana Ruiz");
});
test("an impossible order is never chosen: inside without a beginning", () => {
  const path = bestPath([row(1, 0, 9, 0, 0), row(9, 0, 0, 0, 0)], tags);
  assert.notEqual(path[0], 2);
});
test("higher strictness marks a doubtful name, and zero does not", () => {
  const lp = [row(2, 0, 0, 0, 1)];
  assert.deepEqual(bestPath(lp, tags, 0), [0]);
  assert.deepEqual(bestPath(lp, tags, 2), [4]);
});
test("scores that are not numbers are an error, never 'nothing found'", () => {
  assert.throws(() => bestPath([new Float32Array(5).fill(NaN)], tags));
});
test("positions are right after an accent and an emoji split over tokens", () => {
  const text = "José 👍 Li";
  // é is two bytes (Ã ©) and the thumb is four, here split over two tokens.
  const at = offsets(text, ["JosÃ©", "ĠðŁ", "ĳį", "ĠLi"]);
  assert.equal(text.slice(...at[0]!), "José");
  assert.equal(text.slice(...at[3]!), " Li");
});
test("tokens that leave out part of the text are refused", () => {
  assert.throws(() => offsets("Paid Ana", ["Paid"]));
  assert.throws(() => offsets("Paid Ana", ["Paid", "ĠAda"]));
});
