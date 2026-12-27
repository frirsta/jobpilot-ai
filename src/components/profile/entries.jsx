import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { dateError, today } from "@/lib/profile.mjs";

export function Field({ label, id, ...props }) {
  return (
    <label htmlFor={id} className="block min-w-0">
      <span className="mb-1.5 block text-xs font-medium text-slate-400">{label}</span>
      <Input id={id} className="h-10 rounded-lg border-slate-700 bg-slate-900/70 text-sm text-slate-200 placeholder:text-slate-500" {...props} />
    </label>
  );
}

// Entries are edited in place and written when the profile is saved.
export function Entries({ items, onChange, fields, ongoing, empty }) {
  if (!items.length) return <p className="py-5 text-sm text-slate-500">{empty}</p>;
  const patch = (id, values) => onChange(items.map((item) => (item.id === id ? { ...item, ...values } : item)));

  return items.map((item) => {
    const problem = item.startDate ? dateError(item) : "";
    const input = (key, label, props) => (
      <Field key={key} id={`${item.id}-${key}`} label={label} value={item[key] ?? ""} onChange={(e) => patch(item.id, { [key]: e.target.value })} {...props} />
    );
    return (
      <article key={item.id} className="grid gap-3 py-5 sm:grid-cols-2">
        {fields.map(([key, label]) => input(key, label))}
        {input("startDate", "Start date", { type: "date", max: today() })}
        {input("endDate", "End date", { type: "date", min: item.startDate, max: today(), disabled: item.current })}
        <label className="flex items-center gap-2 text-sm text-slate-300">
          <input type="checkbox" checked={Boolean(item.current)} onChange={(e) => patch(item.id, { current: e.target.checked, ...(e.target.checked && { endDate: "" }) })} />
          {ongoing}
        </label>
        <Button type="button" variant="ghost" size="sm" className="justify-self-end text-slate-400" onClick={() => onChange(items.filter((other) => other.id !== item.id))}><Trash2 /> Remove</Button>
        {problem && (item.current || item.endDate) ? <p role="alert" className="text-sm text-rose-300 sm:col-span-2">{problem}</p> : null}
      </article>
    );
  });
}
