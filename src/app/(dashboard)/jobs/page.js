"use client";

import { useMemo, useState } from "react";
import {
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  MapPin,
  Search,
  SlidersHorizontal,
  Sparkles,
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

const mockJobs = [
  {
    id: 1,
    title: "Senior Product Designer",
    company: "Northstar Labs",
    location: "Stockholm, Sweden",
    employmentType: "Full-time",
    category: "Design",
    matchScore: 94,
    dateDiscovered: "Dec 12, 2026",
    status: "New",
  },
  {
    id: 2,
    title: "Product Designer, Growth",
    company: "Brightside",
    location: "Remote · Europe",
    employmentType: "Full-time",
    category: "Design",
    matchScore: 89,
    dateDiscovered: "Dec 11, 2026",
    status: "Saved",
  },
  {
    id: 3,
    title: "UX Researcher",
    company: "Atlas Health",
    location: "Copenhagen, Denmark",
    employmentType: "Contract",
    category: "Research",
    matchScore: 86,
    dateDiscovered: "Dec 10, 2026",
    status: "New",
  },
  {
    id: 4,
    title: "Frontend Engineer, Design Systems",
    company: "Lumen Studio",
    location: "Remote · Europe",
    employmentType: "Full-time",
    category: "Engineering",
    matchScore: 82,
    dateDiscovered: "Dec 8, 2026",
    status: "Applied",
  },
  {
    id: 5,
    title: "Product Design Lead",
    company: "Fieldwork",
    location: "Amsterdam, Netherlands",
    employmentType: "Part-time",
    category: "Design",
    matchScore: 78,
    dateDiscovered: "Dec 5, 2026",
    status: "New",
  },
];

const filters = [
  { key: "location", label: "Location", options: ["Stockholm", "Remote", "Copenhagen", "Amsterdam"] },
  { key: "employmentType", label: "Employment type", options: ["Full-time", "Part-time", "Contract"] },
  { key: "category", label: "Category", options: ["Design", "Research", "Engineering"] },
];

const statusStyles = {
  New: "border-sky-400/25 bg-sky-400/10 text-sky-200",
  Saved: "border-amber-400/25 bg-amber-400/10 text-amber-200",
  Applied: "border-emerald-400/25 bg-emerald-400/10 text-emerald-200",
};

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
        <option value="">All {filter.label.toLowerCase()}s</option>
        {filter.options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

export default function JobsPage() {
  const [query, setQuery] = useState("");
  const [selectedFilters, setSelectedFilters] = useState({
    location: "",
    employmentType: "",
    category: "",
  });

  const filteredJobs = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return mockJobs.filter((job) => {
      const matchesQuery =
        !normalizedQuery ||
        job.title.toLowerCase().includes(normalizedQuery) ||
        job.company.toLowerCase().includes(normalizedQuery);
      const matchesLocation =
        !selectedFilters.location ||
        job.location.toLowerCase().includes(selectedFilters.location.toLowerCase());
      const matchesType =
        !selectedFilters.employmentType ||
        job.employmentType === selectedFilters.employmentType;
      const matchesCategory =
        !selectedFilters.category || job.category === selectedFilters.category;

      return matchesQuery && matchesLocation && matchesType && matchesCategory;
    });
  }, [query, selectedFilters]);

  const hasActiveFilters =
    query.trim() || Object.values(selectedFilters).some(Boolean);

  function updateFilter(key, value) {
    setSelectedFilters((current) => ({ ...current, [key]: value }));
  }

  function clearFilters() {
    setQuery("");
    setSelectedFilters({ location: "", employmentType: "", category: "" });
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
            <span className="size-1.5 rounded-full bg-amber-400" aria-hidden="true" />
            Mock listings · not live jobs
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
            <div className="mb-4">
              <label htmlFor="job-search" className="mb-1.5 block text-xs font-medium text-slate-400">
                Search jobs
              </label>
              <div className="relative">
                <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
                <Input
                  id="job-search"
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search job titles or companies"
                  className="h-10 rounded-lg border-slate-700 bg-slate-800 pl-9 text-sm placeholder:text-slate-500"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {filters.map((filter) => (
                <SelectFilter
                  key={filter.key}
                  filter={filter}
                  value={selectedFilters[filter.key]}
                  onChange={(value) => updateFilter(filter.key, value)}
                />
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="mb-4 flex items-center justify-between gap-3">
          <p className="text-sm text-slate-400" aria-live="polite">
            <span className="font-medium text-slate-200">{filteredJobs.length}</span>{" "}
            {filteredJobs.length === 1 ? "mock listing" : "mock listings"}
          </p>
          {hasActiveFilters ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              className="text-slate-300"
            >
              Clear filters
            </Button>
          ) : null}
        </div>

        {filteredJobs.length > 0 ? (
          <div className="space-y-3">
            {filteredJobs.map((job) => (
              <Card
                key={job.id}
                className="rounded-2xl border border-slate-700 bg-slate-800 py-0 shadow-sm ring-0 transition-shadow hover:shadow-md"
              >
                <CardContent className="p-5 sm:p-6">
                  <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex min-w-0 gap-4">
                      <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-slate-700/70 text-slate-300 ring-1 ring-inset ring-slate-700">
                        <Building2 aria-hidden="true" className="size-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-base font-semibold tracking-tight text-slate-100">
                            {job.title}
                          </h2>
                          <Badge
                            variant="outline"
                            className={`h-5 rounded-full px-2 text-[11px] ${statusStyles[job.status]}`}
                          >
                            {job.status}
                          </Badge>
                        </div>
                        <p className="mt-1 text-sm font-medium text-slate-300">
                          {job.company}
                        </p>
                        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-400">
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin aria-hidden="true" className="size-3.5 text-slate-500" />
                            {job.location}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <BriefcaseBusiness aria-hidden="true" className="size-3.5 text-slate-500" />
                            {job.employmentType}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <CalendarDays aria-hidden="true" className="size-3.5 text-slate-500" />
                            Discovered {job.dateDiscovered}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between border-t border-slate-700/70 pt-4 lg:min-w-36 lg:flex-col lg:items-end lg:border-0 lg:pt-0">
                      <span className="text-xs font-medium text-slate-400 lg:mb-1">
                        Match score
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-200">
                        <Sparkles aria-hidden="true" className="size-4 text-indigo-500" />
                        {job.matchScore}%
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="rounded-2xl border border-slate-700 bg-slate-800 py-0 shadow-sm ring-0">
            <CardContent className="flex min-h-64 flex-col items-center justify-center px-6 py-12 text-center">
              <div className="mb-4 flex size-11 items-center justify-center rounded-xl bg-slate-700/70 text-slate-400">
                <Search aria-hidden="true" className="size-5" />
              </div>
              <h2 className="text-sm font-semibold text-slate-100">
                No jobs match your search
              </h2>
              <p className="mt-1.5 max-w-sm text-sm leading-6 text-slate-400">
                Try another title or company, or adjust the filters to see more mock listings.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={clearFilters}
                className="mt-5 border-slate-700 bg-slate-800"
              >
                Clear search and filters
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
