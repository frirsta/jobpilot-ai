import {
  Activity,
  BriefcaseBusiness,
  CheckCircle2,
  Clock3,
  FileCheck2,
  Search,
  Sparkles,
  UsersRound,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const stats = [
  {
    label: "Jobs Discovered",
    value: "—",
    note: "Placeholder metric",
    icon: Search,
  },
  {
    label: "Matching Jobs",
    value: "—",
    note: "Placeholder metric",
    icon: Sparkles,
  },
  {
    label: "Applications Sent",
    value: "—",
    note: "Placeholder metric",
    icon: FileCheck2,
  },
  {
    label: "Interviews",
    value: "—",
    note: "Placeholder metric",
    icon: UsersRound,
  },
];

function EmptyState({ icon: Icon, title, children }) {
  return (
    <div className="flex min-h-56 flex-col items-center justify-center px-6 py-10 text-center">
      <div className="mb-4 flex size-11 items-center justify-center rounded-xl bg-slate-700/70 text-slate-400">
        <Icon aria-hidden="true" className="size-5" />
      </div>
      <h3 className="text-sm font-semibold text-slate-100">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm leading-6 text-slate-400">
        {children}
      </p>
    </div>
  );
}

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-900 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-sm font-medium text-slate-400">
              Your workspace
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-50">
              Overview
            </h1>
            <p className="mt-2 text-sm text-slate-300">
              Here&apos;s an overview of your job search.
            </p>
          </div>
          <Badge
            variant="outline"
            className="h-7 gap-1.5 self-start rounded-full border-slate-700 bg-slate-800 px-2.5 text-xs font-medium text-slate-300 sm:self-auto"
          >
            <Activity aria-hidden="true" className="size-3.5 text-slate-500" />
            Demo placeholders · no live data
          </Badge>
        </header>

        <section aria-label="Job search statistics" className="mb-8">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map(({ label, value, note, icon: Icon }) => (
              <Card
                key={label}
                className="rounded-2xl border border-slate-700 bg-slate-800 py-5 shadow-sm ring-0"
              >
                <CardHeader className="flex flex-row items-start justify-between gap-4 px-5 pb-3">
                  <div className="space-y-1">
                    <CardTitle className="text-sm font-medium text-slate-300">
                      {label}
                    </CardTitle>
                    <p className="text-xs text-slate-500">{note}</p>
                  </div>
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-slate-700/70 text-slate-300 ring-1 ring-inset ring-slate-700">
                    <Icon aria-hidden="true" className="size-[18px]" />
                  </span>
                </CardHeader>
                <CardContent className="px-5">
                  <p className="text-3xl font-semibold tracking-tight text-slate-100">
                    {value}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section aria-label="Recent job matches" className="mb-6">
          <Card className="rounded-2xl border border-slate-700 bg-slate-800 py-0 shadow-sm ring-0">
            <CardHeader className="flex flex-row items-center justify-between border-b border-slate-700/70 px-5 py-5 sm:px-6">
              <div>
                <CardTitle className="text-base font-semibold text-slate-100">
                  Recent Job Matches
                </CardTitle>
                <p className="mt-1 text-sm text-slate-400">
                  Relevant opportunities will appear here.
                </p>
              </div>
              <span className="hidden size-9 items-center justify-center rounded-lg bg-slate-700/70 text-slate-400 sm:flex">
                <BriefcaseBusiness aria-hidden="true" className="size-4" />
              </span>
            </CardHeader>
            <CardContent className="px-0">
              <EmptyState icon={Search} title="No jobs discovered yet">
                Once jobs are discovered for your search, your latest matches
                will show up here.
              </EmptyState>
            </CardContent>
          </Card>
        </section>

        <section aria-label="Recent activity">
          <Card className="rounded-2xl border border-slate-700 bg-slate-800 py-0 shadow-sm ring-0">
            <CardHeader className="flex flex-row items-center justify-between border-b border-slate-700/70 px-5 py-5 sm:px-6">
              <div>
                <CardTitle className="text-base font-semibold text-slate-100">
                  Recent Activity
                </CardTitle>
                <p className="mt-1 text-sm text-slate-400">
                  A timeline of your job search progress.
                </p>
              </div>
              <span className="hidden size-9 items-center justify-center rounded-lg bg-slate-700/70 text-slate-400 sm:flex">
                <Clock3 aria-hidden="true" className="size-4" />
              </span>
            </CardHeader>
            <CardContent className="px-0">
              <EmptyState icon={CheckCircle2} title="Your activity will appear here">
                No jobs or applications have been discovered yet. Your recent
                updates will be listed here as your search gets underway.
              </EmptyState>
            </CardContent>
          </Card>
        </section>

      </div>
    </div>
  );
}
