// Live check of the API and every filter ID. Run: npm run check:api
import { categories, employmentTypes, locations } from "../src/lib/jobs.mjs";
import { searchJobs } from "../src/lib/jobsearch.mjs";

const cases = [
  ...Object.keys(locations).map((location) => ({ location })),
  ...Object.keys(employmentTypes).map((type) => ({ type })),
  ...Object.keys(categories).map((category) => ({ category })),
];
for (const c of cases) {
  const { status, body } = await searchJobs(new URLSearchParams(c), { apiKey: process.env.JOBTECH_API_KEY });
  console.log(JSON.stringify(c), status, body.total ?? body.error, body.jobs?.[0]?.location ?? "", body.jobs?.[0]?.category ?? "");
  if (status !== 200 || !body.total) process.exitCode = 1;
}
