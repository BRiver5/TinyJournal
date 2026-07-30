import { test } from "node:test";
import assert from "node:assert/strict";
import { computeStreaks } from "./streak.ts";

test("no entries -> zero streaks", () => {
  assert.deepEqual(computeStreaks([], "2026-07-30"), { current: 0, longest: 0 });
});

test("single entry today -> current 1, longest 1", () => {
  assert.deepEqual(computeStreaks(["2026-07-30"], "2026-07-30"), { current: 1, longest: 1 });
});

test("consecutive days ending today", () => {
  const dates = ["2026-07-28", "2026-07-29", "2026-07-30"];
  assert.deepEqual(computeStreaks(dates, "2026-07-30"), { current: 3, longest: 3 });
});

test("today missing but yesterday continues streak", () => {
  const dates = ["2026-07-28", "2026-07-29"];
  assert.deepEqual(computeStreaks(dates, "2026-07-30"), { current: 2, longest: 2 });
});

test("gap of more than a day breaks current streak", () => {
  const dates = ["2026-07-20", "2026-07-28"];
  assert.deepEqual(computeStreaks(dates, "2026-07-30"), { current: 0, longest: 1 });
});

test("longest streak can be in the past while current is smaller", () => {
  const dates = ["2026-07-01", "2026-07-02", "2026-07-03", "2026-07-04", "2026-07-29", "2026-07-30"];
  assert.deepEqual(computeStreaks(dates, "2026-07-30"), { current: 2, longest: 4 });
});

test("duplicate dates do not inflate streak", () => {
  const dates = ["2026-07-30", "2026-07-30", "2026-07-29"];
  assert.deepEqual(computeStreaks(dates, "2026-07-30"), { current: 2, longest: 2 });
});
