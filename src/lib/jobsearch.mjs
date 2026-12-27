import { buildParams, dedupe, isExpired, normalizeJob, PAGE_SIZE } from "./jobs.mjs";

// Returns { status, body }. Never substitutes sample data when the source fails.
export async function searchJobs(input, { fetchImpl = fetch, apiKey } = {}) {
  const params = buildParams(input);
  try {
    const response = await fetchImpl(`https://jobsearch.api.jobtechdev.se/search?${params}`, {
      headers: { accept: "application/json", ...(apiKey && { "api-key": apiKey }) },
      signal: AbortSignal.timeout(10000),
      next: { revalidate: 300 },
    });
    if (response.status === 429) return { status: 429, body: { error: "The job source is busy. Try again in a minute." } };
    if (!response.ok) throw new Error(`JobSearch ${response.status}`);
    const data = await response.json();
    if (!Array.isArray(data.hits)) throw new Error("Unexpected response");
    const jobs = dedupe(data.hits.map((ad) => normalizeJob(ad)).filter((job) => job && !isExpired(job)));
    const total = data.total?.value ?? jobs.length;
    const nextOffset = Number(params.get("offset")) + PAGE_SIZE;
    return { status: 200, body: { jobs, total, nextOffset: nextOffset < total && nextOffset <= 2000 ? nextOffset : null } };
  } catch (error) {
    console.error("Job search failed:", error.message);
    return { status: 502, body: { error: "Could not reach Platsbanken. Please try again." } };
  }
}
