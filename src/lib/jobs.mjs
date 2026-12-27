export const PAGE_SIZE = 20;
// value -> [label, JobSearch parameter, parameter value]
export const locations = {
  stockholm: ["Stockholm", "municipality", "0180"],
  solna: ["Solna", "municipality", "0184"],
  sundbyberg: ["Sundbyberg", "municipality", "0183"],
  "stockholm-county": ["Stockholm County", "region", "01"],
  goteborg: ["Göteborg", "municipality", "1480"],
  malmo: ["Malmö", "municipality", "1280"],
  uppsala: ["Uppsala", "municipality", "0380"],
  sweden: ["All of Sweden"],
};
export const employmentTypes = { "Full-time": "6YE1_gAC_R2G", "Part-time": "947z_JGS_Uk2" };
export const categories = {
  "Data / IT": "apaJ_2ja_LuF",
  "Administration, finance & law": "X82t_awd_Qyc",
  "Sales & marketing": "RPTn_bxG_ExZ",
  "Healthcare": "NYW6_mP6_vwf",
  "Education": "MVqp_eS8_kDZ",
  "Culture, media & design": "9puE_nYg_crq",
};

export function buildParams(input) {
  const offset = Math.min(Math.max(Math.trunc(Number(input.get("offset"))) || 0, 0), 2000);
  const params = new URLSearchParams({ limit: String(PAGE_SIZE), offset: String(offset) });
  const q = (input.get("q") ?? "").trim().slice(0, 100);
  if (q) params.set("q", q);
  const [, key, value] = locations[input.get("location") || "stockholm"] ?? locations.stockholm;
  if (key) params.set(key, value);
  const type = employmentTypes[input.get("type")];
  if (type) params.set("worktime-extent", type);
  const category = categories[input.get("category")];
  if (category) params.set("occupation-field", category);
  if (input.get("remote") === "true") params.set("remote", "true");
  const sort = { oldest: "pubdate-asc", relevance: "relevance" }[input.get("sort")] ?? "pubdate-desc";
  params.set("sort", sort);
  return params;
}

const webUrl = (value) => (/^https?:\/\//i.test(value ?? "") ? value : "");

export function normalizeJob(ad, fetchedAt = new Date().toISOString()) {
  if (!ad?.id || !ad.headline || ad.removed) return null;
  const address = ad.workplace_address ?? {};
  const advert = webUrl(ad.webpage_url) || `https://arbetsformedlingen.se/platsbanken/annonser/${encodeURIComponent(ad.id)}`;
  return {
    id: `platsbanken:${ad.id}`,
    externalId: String(ad.id),
    source: "Platsbanken",
    title: ad.headline,
    company: ad.employer?.name || ad.employer?.workplace || "Employer not stated",
    location: [address.city || address.municipality, address.region].filter(Boolean).join(", "),
    municipality: address.municipality ?? "",
    description: ad.description?.text ?? "",
    employmentType: [ad.working_hours_type?.label, ad.employment_type?.label].filter(Boolean).join(" · "),
    workplaceType: ad.remote_work ? "Remote" : "",
    publishedAt: ad.publication_date ?? "",
    applicationDeadline: ad.application_deadline ?? "",
    applicationUrl: webUrl(ad.application_details?.url) || advert,
    advertUrl: advert,
    employerUrl: webUrl(ad.employer?.url),
    category: ad.occupation_field?.label ?? "",
    requirements: (ad.must_have?.skills ?? []).map((s) => s.label).filter(Boolean),
    fetchedAt,
  };
}

export const isExpired = (job, now = new Date()) => Boolean(job.applicationDeadline) && new Date(job.applicationDeadline) < now;
export const dedupe = (jobs) => [...new Map(jobs.map((job) => [job.id, job])).values()];
