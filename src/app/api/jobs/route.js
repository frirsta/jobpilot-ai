import { searchJobs } from "@/lib/jobsearch.mjs";

export async function GET(request) {
  const { status, body } = await searchJobs(new URL(request.url).searchParams, { apiKey: process.env.JOBTECH_API_KEY });
  return Response.json(body, { status });
}
