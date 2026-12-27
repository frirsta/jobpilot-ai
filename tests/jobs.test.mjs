import assert from "node:assert/strict";
import { test } from "node:test";
import { buildParams, dedupe, isExpired, normalizeJob } from "../src/lib/jobs.mjs";
import { searchJobs } from "../src/lib/jobsearch.mjs";

const ad = { id: "1", headline: "Office Coordinator", employer: { name: "Acme" }, workplace_address: { municipality: "Stockholm" } };
const params = (o) => buildParams(new URLSearchParams(o));
const reply = (status, body) => async () => ({ status, ok: status < 300, json: async () => body });

test("normalizes and handles missing fields", () => {
  const job = normalizeJob(ad);
  assert.equal(job.id, "platsbanken:1");
  assert.equal(job.location, "Stockholm");
  assert.equal(job.applicationDeadline, "");
  assert.match(job.advertUrl, /annonser\/1$/);
  assert.equal(normalizeJob({ ...ad, employer: { url: "javascript:alert(1)" } }).employerUrl, "");
  for (const bad of [null, {}, { ...ad, removed: true }]) assert.equal(normalizeJob(bad), null);
});

test("duplicates and expiry", () => {
  assert.equal(dedupe([normalizeJob(ad), normalizeJob(ad)]).length, 1);
  const now = new Date("2026-12-27T12:00:00");
  assert.equal(isExpired({ applicationDeadline: "2026-12-26T23:59:59" }, now), true);
  assert.equal(isExpired({ applicationDeadline: "" }, now), false);
});

test("search, location, filters and sorting become API parameters", () => {
  assert.equal(params({}).get("municipality"), "0180");
  assert.equal(params({}).get("sort"), "pubdate-desc");
  assert.equal(params({ sort: "oldest" }).get("sort"), "pubdate-asc");
  assert.equal(params({ location: "sweden" }).has("municipality"), false);
  assert.equal(params({ location: "stockholm-county" }).get("region"), "01");
  const p = params({ q: " Office Coordinator ", type: "Part-time", category: "Data / IT", offset: "-5" });
  assert.deepEqual([p.get("q"), p.get("worktime-extent"), p.get("occupation-field"), p.get("offset")], ["Office Coordinator", "947z_JGS_Uk2", "apaJ_2ja_LuF", "0"]);
});

test("results, pagination and failures", async () => {
  const ok = await searchJobs(new URLSearchParams(), { fetchImpl: reply(200, { total: { value: 45 }, hits: [ad, ad, { ...ad, id: "2", application_deadline: "2000-01-01T00:00:00" }] }) });
  assert.deepEqual([ok.body.jobs.length, ok.body.nextOffset], [1, 20]);
  for (const [upstream, expected] of [[429, 429], [500, 502], [200, 502]]) {
    const out = await searchJobs(new URLSearchParams(), { fetchImpl: reply(upstream, {}) });
    assert.equal(out.status, expected);
    assert.equal(out.body.jobs, undefined);
  }
});
