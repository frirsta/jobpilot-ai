"use client";

import { useEffect, useState } from "react";
import {
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  MapPin,
  Search,
  SlidersHorizontal,
  ExternalLink,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { doc, getDoc } from "firebase/firestore";
import { useUser } from "@/components/auth/auth-provider";
import { db } from "@/lib/firebase";
import { categories, dedupe, employmentTypes, locations } from "@/lib/jobs.mjs";

const filters = [
  { key: "location", label: "Location", options: Object.entries(locations).map(([value, [label]]) => [value, label]) },
  { key: "type", label: "Employment type", all: "All employment types", options: Object.keys(employmentTypes).map((v) => [v, v]) },
  { key: "category", label: "Category", all: "All categories", options: Object.keys(categories).map((v) => [v, v]) },
  { key: "sort", label: "Sort by", options: [["newest", "Newest first"], ["oldest", "Oldest first"], ["relevance", "Relevance"]] },
];
const defaults = { q: "", location: "stockholm", type: "", category: "", sort: "newest", remote: "" };
const formatDate = (value) => (value ? new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "");

function SelectFilter({ filter, value, onChange }) {
  return (
    <label className="flex min-w-0 flex-col gap-1.5">
      <span className="text-xs font-medium text-slate-400">{filter.label}</span>
      <select
        aria-label={filter.label}
        className="h-9 w-full rounded-lg border border-slate-700 bg-slate-800 px-3 text-sm text-slate-300 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {filter.all ? <option value="">{filter.all}</option> : null}
        {filter.options.map(([option, label]) => (
          <option key={option} value={option}>
            {label}
          </option>
        ))}
      </select>
    </label>
  );
}

export default function JobsPage() {
  const user = useUser();
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState(null); // null until profile defaults are known
  const [skills, setSkills] = useState([]);
  const [offset, setOffset] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState({ jobs: [], total: 0, nextOffset: null, url: "" });
  const [failure, setFailure] = useState({ url: "", text: "" });

  useEffect(() => {
    let active = true;
    getDoc(doc(db, "users", user.uid))
      .then((snapshot) => snapshot.data() ?? {})
      .catch(() => ({}))
      .then((profile) => {
        if (!active) return;
        const wanted = profile.preferredLocation?.trim().toLowerCase();
        const match = Object.entries(locations).find(([key, [label]]) => key === wanted || label.toLowerCase() === wanted);
        setSkills((profile.skills ?? []).slice(0, 6));
        setSearch({
          ...defaults,
          location: match?.[0] ?? defaults.location,
          type: employmentTypes[profile.employmentType] ? profile.employmentType : "",
          remote: profile.workplace === "Remote" ? "true" : "",
        });
      });
    return () => { active = false; };
  }, [user]);

  const url = search ? `/api/jobs?${new URLSearchParams({ ...search, offset, attempt })}` : "";

  useEffect(() => {
    if (!url) return;
    const controller = new AbortController();
    fetch(url, { signal: controller.signal })
      .then(async (response) => {
        const body = await response.json();
        if (!response.ok) throw new Error(body.error);
        setResult((previous) => ({ ...body, url, jobs: offset ? dedupe([...previous.jobs, ...body.jobs]) : body.jobs }));
      })
      .catch((error) => {
        if (!controller.signal.aborted) setFailure({ url, text: error.message || "Could not load jobs." });
      });
    return () => controller.abort();
  }, [url, offset]);

  const error = url && failure.url === url ? failure.text : "";
  const loading = !url || (result.url !== url && !error);
  // While loading or failing on a new search, don't show the previous search's jobs.
  const jobs = offset || result.url === url ? result.jobs : [];

  function apply(changes) {
    setOffset(0);
    setSearch((current) => ({ ...current, ...changes }));
  }

  function clearFilters() {
    setQuery("");
    setOffset(0);
    setAttempt((n) => n + 1);
    setSearch(defaults);
  }

  return (
    <div className="min-h-screen bg-slate-900 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-sm font-medium text-slate-400">Your workspace</p>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-50">
              Jobs
            </h1>
            <p className="mt-2 text-sm text-slate-300">
              Discover and manage relevant job opportunities.
            </p>
          </div>
          <Badge
            variant="outline"
            className="h-7 gap-1.5 self-start rounded-full border-slate-700 bg-slate-800 px-2.5 text-xs font-medium text-slate-300 sm:self-auto"
          >
            <span className="size-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
            Source: Platsbanken
          </Badge>
        </header>

        <Card className="mb-6 rounded-2xl border border-slate-700 bg-slate-800 py-0 shadow-sm ring-0">
          <CardHeader className="flex flex-row items-center gap-2 border-b border-slate-700/70 px-5 py-4 sm:px-6">
            <SlidersHorizontal aria-hidden="true" className="size-4 text-slate-400" />
            <CardTitle className="text-sm font-semibold text-slate-200">
              Find a job
            </CardTitle>
          </CardHeader>
          <CardContent className="px-5 py-5 sm:px-6">
            <form className="mb-4" onSubmit={(event) => { event.preventDefault(); apply({ q: query }); }}>
              <label htmlFor="job-search" className="mb-1.5 block text-xs font-medium text-slate-400">Search jobs</label>
              <div className="flex gap-2">
                <div className="relative min-w-0 flex-1">
                  <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
                  <Input id="job-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Job title, company or keyword" className="h-10 rounded-lg border-slate-700 bg-slate-800 pl-9 text-sm placeholder:text-slate-500" />
                </div>
                <Button type="submit" className="h-10" disabled={!search}>Search</Button>
              </div>
            </form>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {filters.map((filter) => (
                <SelectFilter key={filter.key} filter={filter} value={search?.[filter.key] ?? defaults[filter.key]} onChange={(value) => apply({ [filter.key]: value })} />
              ))}
            </div>
            <label className="mt-3 flex items-center gap-2 text-sm text-slate-300">
              <input type="checkbox" checked={search?.remote === "true"} onChange={(event) => apply({ remote: event.target.checked ? "true" : "" })} />
              Remote only
            </label>
            {skills.length > 0 && (
              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                Search by your skills:
                {skills.map((skill) => <Button key={skill} type="button" variant="outline" size="sm" disabled={!search} onClick={() => { setQuery(skill); apply({ q: skill }); }}>{skill}</Button>)}
              </div>
            )}
          </CardContent>
        </Card>

        <div className="mb-4 flex items-center justify-between gap-3">
          <p className="text-sm text-slate-400" aria-live="polite">
            {loading ? "Loading jobs…" : error ? "" : `${result.total.toLocaleString("en-GB")} matching ads`}
          </p>
          <Button type="button" variant="ghost" size="sm" onClick={clearFilters} disabled={!search} className="text-slate-300">Reset filters</Button>
        </div>

        <div className="space-y-3">
          {jobs.map((job) => (
            <Card key={job.id} className="rounded-2xl border border-slate-700 bg-slate-800 py-0 shadow-sm ring-0 transition-shadow hover:shadow-md">
              <CardContent className="p-5 sm:p-6">
                <div className="flex min-w-0 gap-4">
                  <div className="hidden size-11 shrink-0 items-center justify-center rounded-xl bg-slate-700/70 text-slate-300 ring-1 ring-inset ring-slate-700 sm:flex">
                    <Building2 aria-hidden="true" className="size-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="break-words text-base font-semibold tracking-tight text-slate-100">{job.title}</h2>
                    <p className="mt-1 text-sm font-medium text-slate-300">{job.company}</p>
                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-400">
                      {[[MapPin, job.location], [BriefcaseBusiness, job.employmentType], [CalendarDays, job.publishedAt && `Published ${formatDate(job.publishedAt)}`], [CalendarDays, job.applicationDeadline && `Apply by ${formatDate(job.applicationDeadline)}`]].map(([Icon, text]) => text ? (
                        <span key={text} className="inline-flex items-center gap-1.5"><Icon aria-hidden="true" className="size-3.5 text-slate-500" />{text}</span>
                      ) : null)}
                      <span>Source: {job.source}</span>
                    </div>
                    {job.description && (
                      <details className="mt-3 text-sm text-slate-400">
                        <summary className="cursor-pointer text-slate-300">Read description</summary>
                        <p className="mt-2 whitespace-pre-line break-words leading-6">{job.description}</p>
                        {job.requirements.length > 0 && <p className="mt-2">Required skills: {job.requirements.join(", ")}</p>}
                      </details>
                    )}
                    <a href={job.advertUrl} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-indigo-300 hover:underline">
                      View advertisement <ExternalLink aria-hidden="true" className="size-3.5" />
                    </a>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {error ? (
          <div role="alert" className="mt-4 space-y-3 text-center text-sm text-rose-300">
            <p>{error}</p>
            <Button type="button" variant="outline" size="sm" onClick={() => setAttempt((n) => n + 1)}>Retry</Button>
          </div>
        ) : !loading && jobs.length === 0 ? (
          <p className="py-12 text-center text-sm text-slate-400">No jobs match your search. Try another word or a wider location.</p>
        ) : null}

        {!error && result.nextOffset !== null && jobs.length > 0 && (
          <div className="mt-6 text-center">
            <Button type="button" variant="outline" disabled={loading} onClick={() => setOffset(result.nextOffset)}>{loading ? "Loading…" : "Load more"}</Button>
          </div>
        )}
      </div>
    </div>
  );
}
