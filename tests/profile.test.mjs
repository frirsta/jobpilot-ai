import assert from "node:assert/strict";
import { test } from "node:test";
import { dateError, entriesError, toProfile } from "../src/lib/profile.mjs";

const now = "2026-12-27";
const check = (startDate, endDate, current) => dateError({ startDate, endDate, current }, now);

test("valid dates", () => {
  assert.equal(check("2020-01-01", "2021-01-01"), "");
  assert.equal(check(now, now), "");
  assert.equal(check("2020-01-01", "", true), "");
});

test("invalid dates", () => {
  for (const args of [["", ""], ["2026-12-28", "", true], ["2020-01-01", "2026-12-28"], ["2020-01-02", "2020-01-01"], ["2020-01-01", ""]]) assert.ok(check(...args), args.join());
});

test("entries need names and valid dates", () => {
  const entry = { title: "Dev", company: "Acme", startDate: "2020-01-01", current: true };
  assert.equal(entriesError({ experience: [entry], education: [] }, now), "");
  assert.match(entriesError({ experience: [{ ...entry, company: " " }], education: [] }, now), /Work experience 1/);
});

test("missing document becomes empty state", () => {
  const state = toProfile(undefined, { email: "a@b.se" });
  assert.equal(state.email, "a@b.se");
  assert.deepEqual(state.experience, []);
});
