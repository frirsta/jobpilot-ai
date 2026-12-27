"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  Check,
  FileText,
  GraduationCap,
  Link2,
  Plus,
  Sparkles,
  Upload,
  UserRound,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { useUser } from "@/components/auth/auth-provider";
import { Entries, Field } from "@/components/profile/entries";
import { db } from "@/lib/firebase";
import { entriesError, toProfile } from "@/lib/profile.mjs";

const MAX_CV_SIZE = 10 * 1024 * 1024;

function SectionHeading({ icon: Icon, title, description, action }) {
  return (
    <CardHeader className="flex flex-row items-start justify-between gap-4 border-b border-slate-700/70 px-5 py-5 sm:px-6">
      <div className="flex min-w-0 gap-3">
        <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-slate-700/70 text-slate-300">
          <Icon aria-hidden="true" className="size-4" />
        </span>
        <div>
          <CardTitle className="text-base font-semibold text-slate-100">{title}</CardTitle>
          {description ? <p className="mt-1 text-sm text-slate-400">{description}</p> : null}
        </div>
      </div>
      {action}
    </CardHeader>
  );
}

function PreferenceSelect({ label, id, options, value, onChange }) {
  return (
    <label htmlFor={id} className="block min-w-0">
      <span className="mb-1.5 block text-xs font-medium text-slate-400">{label}</span>
      <select id={id} value={value} onChange={onChange} className="h-10 w-full rounded-lg border border-slate-700 bg-slate-900/70 px-3 text-sm text-slate-200 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20">
        <option value="">Choose an option</option>
        {options.map((option) => <option key={option}>{option}</option>)}
      </select>
    </label>
  );
}

export default function ProfilePage() {
  const user = useUser();
  const [data, setData] = useState(null); // null until loaded, so blanks are never saved over stored data
  const [loadFailed, setLoadFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);
  const savingRef = useRef(false);
  const [skillInput, setSkillInput] = useState("");
  const [cvName, setCvName] = useState("");
  const [cvError, setCvError] = useState("");
  const fileInput = useRef(null);

  useEffect(() => {
    let active = true;
    getDoc(doc(db, "users", user.uid))
      .then((snapshot) => active && setData(toProfile(snapshot.data(), { fullName: user.displayName, email: user.email })))
      .catch(() => active && setLoadFailed(true));
    return () => { active = false; };
  }, [user, attempt]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function selectCv(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const hasPdfExtension = file.name.toLowerCase().endsWith(".pdf");
    const hasPdfType = !file.type || file.type === "application/pdf";
    const isPdf = hasPdfExtension && hasPdfType;
    if (!isPdf) {
      setCvError("Please choose a PDF file. Other file types are not supported.");
      event.target.value = "";
      return;
    }
    if (file.size > MAX_CV_SIZE) {
      setCvError("This file is larger than 10 MB. Choose a smaller PDF.");
      event.target.value = "";
      return;
    }
    setCvName(file.name);
    setCvError("");
  }

  if (loadFailed) return (
    <div role="alert" className="space-y-3 p-8 text-sm text-rose-300">
      <p>Could not load your profile. Check your connection and try again.</p>
      <Button type="button" variant="outline" onClick={() => { setLoadFailed(false); setAttempt((n) => n + 1); }}>Retry</Button>
    </div>
  );
  if (!data) return <p role="status" className="p-8 text-sm text-slate-400">Loading profile…</p>;

  const profile = data;
  const { skills, experience, education } = data;

  const completionFields = [
    profile.fullName, profile.email, profile.phone, profile.city, profile.linkedin, profile.portfolio,
    profile.summary, profile.goals, skills.length > 0, experience.length > 0, education.length > 0,
    profile.category, profile.preferredLocation, profile.employmentType, profile.workplace,
  ];
  const completedFields = completionFields.filter((value) => Boolean(value && (typeof value !== "string" || value.trim()))).length;
  const completion = Math.round((completedFields / completionFields.length) * 100);

  function updateProfile(field, value) {
    setData((current) => ({ ...current, [field]: value }));
    setDirty(true);
    setMessage(null);
  }

  function addEntry(key) {
    const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    updateProfile(key, [{ id, startDate: "", endDate: "", current: false }, ...data[key]]);
  }

  function addSkill(event) {
    event.preventDefault();
    const skill = skillInput.trim();
    if (!skill || skills.some((item) => item.toLowerCase() === skill.toLowerCase())) return;
    updateProfile("skills", [...skills, skill]);
    setSkillInput("");
  }

  async function save() {
    if (savingRef.current) return;
    const problem = entriesError(data);
    if (problem) return setMessage({ error: true, text: problem });
    if (!navigator.onLine) return setMessage({ error: true, text: "You are offline. Reconnect and save again." });
    savingRef.current = true;
    setSaving(true);
    setMessage(null);
    try {
      await setDoc(doc(db, "users", user.uid), { ...data, updatedAt: serverTimestamp() }, { merge: true });
      setDirty(false);
      setMessage({ text: "Profile saved." });
    } catch (error) {
      setMessage({ error: true, text: error.code === "permission-denied" ? "Permission denied. Check that the Firestore rules are deployed." : "Could not save. Please try again." });
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-900 px-4 pb-28 pt-8 sm:px-6 lg:px-8 lg:pt-10">
      <fieldset disabled={saving} className="mx-auto block w-full min-w-0 max-w-7xl">
        <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-sm font-medium text-slate-400">Your workspace</p>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-50">My Profile</h1>
            <p className="mt-2 text-sm text-slate-300">Keep your experience and preferences up to date.</p>
          </div>
          <Badge variant="outline" className="h-7 gap-1.5 self-start rounded-full border-slate-700 bg-slate-800 px-2.5 text-xs font-medium text-slate-300 sm:self-auto">
            <UserRound aria-hidden="true" className="size-3.5 text-slate-500" /> Profile settings
          </Badge>
        </header>

        <Card className="mb-6 overflow-hidden rounded-2xl border border-slate-700 bg-slate-800 py-0 shadow-sm ring-0">
          <CardContent className="p-5 sm:p-6">
            <div className="flex flex-col gap-6 md:flex-row md:items-center">
              <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-indigo-400/10 text-indigo-300 ring-1 ring-inset ring-indigo-400/20">
                <Sparkles aria-hidden="true" className="size-6" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-semibold text-slate-100">Profile completion</h2>
                    <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-400">A complete profile helps JobPilot AI understand your strengths, find relevant openings, and explain why each role could be a good fit.</p>
                  </div>
                  <span className="text-2xl font-semibold tracking-tight text-slate-100">{completion}<span className="text-base text-slate-400">%</span></span>
                </div>
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-700" role="progressbar" aria-label="Profile completion" aria-valuenow={completion} aria-valuemin={0} aria-valuemax={100}>
                  <div className="h-full rounded-full bg-indigo-400 transition-[width]" style={{ width: `${completion}%` }} />
                </div>
                <p className="mt-2 text-xs text-slate-500">Based on {completedFields} of {completionFields.length} profile details. Add details to improve your matches.</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-5">
          <div className="space-y-6 xl:col-span-3">
            <Card className="rounded-2xl border border-slate-700 bg-slate-800 py-0 shadow-sm ring-0">
              <SectionHeading icon={UserRound} title="Personal information" description="How employers and your AI assistant can reach you." />
              <CardContent className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 sm:p-6">
                <Field id="full-name" label="Full name" value={profile.fullName} onChange={(event) => updateProfile("fullName", event.target.value)} placeholder="Enter your full name" autoComplete="name" />
                <Field id="email" label="Email" type="email" value={profile.email} onChange={(event) => updateProfile("email", event.target.value)} placeholder="you@example.com" autoComplete="email" />
                <Field id="phone" label="Phone number" type="tel" value={profile.phone} onChange={(event) => updateProfile("phone", event.target.value)} placeholder="Add your phone number" autoComplete="tel" />
                <Field id="city" label="City" value={profile.city} onChange={(event) => updateProfile("city", event.target.value)} placeholder="City or region" />
                <Field id="linkedin" label="LinkedIn URL" value={profile.linkedin} onChange={(event) => updateProfile("linkedin", event.target.value)} placeholder="https://linkedin.com/in/your-profile" />
                <Field id="portfolio" label="Portfolio URL" value={profile.portfolio} onChange={(event) => updateProfile("portfolio", event.target.value)} placeholder="https://your-portfolio.com" />
              </CardContent>
            </Card>

            <Card className="rounded-2xl border border-slate-700 bg-slate-800 py-0 shadow-sm ring-0">
              <SectionHeading icon={FileText} title="Professional summary" description="A concise introduction to your background and goals." />
              <CardContent className="p-5 sm:p-6">
                <label htmlFor="summary" className="sr-only">Professional summary</label>
                <textarea id="summary" rows={5} value={profile.summary} onChange={(event) => updateProfile("summary", event.target.value)} placeholder="Describe your professional background, strengths, and the kind of role you are looking for." className="w-full resize-y rounded-lg border border-slate-700 bg-slate-900/70 px-3.5 py-3 text-sm leading-6 text-slate-200 outline-none placeholder:text-slate-500 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20" />
                <label htmlFor="goals" className="mb-1.5 mt-4 block text-xs font-medium text-slate-400">Career goals</label>
                <textarea id="goals" rows={3} value={profile.goals} onChange={(event) => updateProfile("goals", event.target.value)} placeholder="Where do you want to go next?" className="w-full resize-y rounded-lg border border-slate-700 bg-slate-900/70 px-3.5 py-3 text-sm leading-6 text-slate-200 outline-none placeholder:text-slate-500 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20" />
              </CardContent>
            </Card>

            <Card className="rounded-2xl border border-slate-700 bg-slate-800 py-0 shadow-sm ring-0">
              <SectionHeading icon={BriefcaseBusiness} title="Work experience" description="Changes are stored when you save your profile." action={<Button type="button" size="sm" variant="outline" className="border-slate-600 bg-slate-800 text-slate-200 hover:bg-slate-700" onClick={() => addEntry("experience")}><Plus /> <span className="hidden sm:inline">Add experience</span></Button>} />
              <CardContent className="divide-y divide-slate-700/70 px-5 sm:px-6">
                <Entries items={experience} onChange={(items) => updateProfile("experience", items)} fields={[["title", "Job title"], ["company", "Company"], ["description", "Responsibilities and achievements"]]} ongoing="I currently work here" empty="No experience added yet." />
              </CardContent>
            </Card>

            <Card className="rounded-2xl border border-slate-700 bg-slate-800 py-0 shadow-sm ring-0">
              <SectionHeading icon={GraduationCap} title="Education" description="Changes are stored when you save your profile." action={<Button type="button" size="sm" variant="outline" className="border-slate-600 bg-slate-800 text-slate-200 hover:bg-slate-700" onClick={() => addEntry("education")}><Plus /> <span className="hidden sm:inline">Add education</span></Button>} />
              <CardContent className="divide-y divide-slate-700/70 px-5 sm:px-6">
                <Entries items={education} onChange={(items) => updateProfile("education", items)} fields={[["institution", "Institution"], ["qualification", "Qualification"], ["field", "Field of study"]]} ongoing="I currently study here" empty="No education added yet." />
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6 xl:col-span-2">
            <Card className="rounded-2xl border border-slate-700 bg-slate-800 py-0 shadow-sm ring-0">
              <SectionHeading icon={Sparkles} title="Skills" description="Help us understand your strengths." />
              <CardContent className="p-5 sm:p-6">
                <div className="flex flex-wrap gap-2">
                  {skills.map((skill) => <Badge key={skill} variant="outline" className="h-7 gap-1.5 rounded-full border-slate-600 bg-slate-700/50 px-2.5 text-xs font-medium text-slate-200">{skill}<button type="button" aria-label={`Remove ${skill}`} onClick={() => updateProfile("skills", skills.filter((item) => item !== skill))} className="rounded-full text-slate-500 transition hover:text-slate-200"><X className="size-3" /></button></Badge>)}
                </div>
                {skills.length === 0 ? <p className="text-sm text-slate-500">Add skills that reflect your experience and strengths.</p> : null}
                <form onSubmit={addSkill} className="mt-4 flex gap-2">
                  <label htmlFor="new-skill" className="sr-only">Add a skill</label>
                  <Input id="new-skill" value={skillInput} onChange={(event) => setSkillInput(event.target.value)} placeholder="Add a skill" className="h-9 min-w-0 border-slate-700 bg-slate-900/70 text-sm placeholder:text-slate-500" />
                  <Button type="submit" size="icon" variant="outline" aria-label="Add skill" className="size-9 border-slate-600 bg-slate-800 text-slate-300 hover:bg-slate-700"><Plus /></Button>
                </form>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border border-slate-700 bg-slate-800 py-0 shadow-sm ring-0">
              <SectionHeading icon={FileText} title="CV / Resume" description="Keep a current resume ready for applications." />
              <CardContent className="p-5 sm:p-6">
                <input ref={fileInput} type="file" accept="application/pdf,.pdf" className="sr-only" aria-label="Choose a PDF resume" onChange={selectCv} />
                <button type="button" onClick={() => fileInput.current?.click()} className="group flex w-full flex-col items-center rounded-xl border border-dashed border-slate-600 bg-slate-900/40 px-4 py-6 text-center transition hover:border-indigo-400/70 hover:bg-slate-900/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-slate-700/70 text-slate-300 transition group-hover:text-indigo-300"><Upload aria-hidden="true" className="size-5" /></span>
                  <span className="mt-3 text-sm font-medium text-slate-200">Choose a PDF to upload</span>
                  <span className="mt-1 text-xs text-slate-500">PDF files only · up to 10 MB</span>
                </button>
                {cvError ? <p role="alert" className="mt-3 text-sm text-rose-300">{cvError}</p> : null}
                {cvName ? <div className="mt-3 flex items-center gap-3 rounded-lg border border-slate-700 bg-slate-900/50 px-3 py-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-400/10 text-emerald-300"><FileText aria-hidden="true" className="size-4" /></span>
                  <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-slate-200">{cvName}</p><p className="mt-0.5 text-xs text-slate-500">Ready to use</p></div>
                  <Check aria-label="Selected" className="size-4 shrink-0 text-emerald-400" />
                </div> : null}
                <p className="mt-3 text-xs leading-5 text-slate-500">Your file is only selected in this demo and is not stored.</p>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border border-slate-700 bg-slate-800 py-0 shadow-sm ring-0">
              <SectionHeading icon={BriefcaseBusiness} title="Job preferences" description="Shape the opportunities we look for." />
              <CardContent className="space-y-4 p-5 sm:p-6">
                <PreferenceSelect id="categories" label="Preferred job categories" value={profile.category} onChange={(event) => updateProfile("category", event.target.value)} options={["Product & Design", "Engineering", "Marketing", "Data & Analytics", "Research"]} />
                <Field id="preferred-location" label="Preferred location" value={profile.preferredLocation} onChange={(event) => updateProfile("preferredLocation", event.target.value)} placeholder="City, region, or remote" />
                <PreferenceSelect id="employment-type" label="Employment type" value={profile.employmentType} onChange={(event) => updateProfile("employmentType", event.target.value)} options={["Full-time", "Part-time", "Contract", "Freelance", "Internship"]} />
                <PreferenceSelect id="workplace" label="Workplace preference" value={profile.workplace} onChange={(event) => updateProfile("workplace", event.target.value)} options={["Remote", "Hybrid", "On-site"]} />
              </CardContent>
            </Card>

            <div className="flex items-start gap-3 rounded-xl border border-indigo-400/15 bg-indigo-400/5 p-4">
              <Link2 aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-indigo-300" />
              <p className="text-xs leading-5 text-slate-400">Your profile details help personalize your job matches. You can update these preferences whenever your goals change. <ArrowUpRight aria-hidden="true" className="inline size-3.5 text-slate-500" /></p>
            </div>
          </div>
        </div>
        <div className="fixed inset-x-0 bottom-0 z-30 flex md:left-64 flex-wrap items-center justify-between gap-3 border-t border-slate-700 bg-slate-800 px-4 py-3 sm:px-8">
          <p role="status" className={`text-sm ${message?.error ? "text-rose-300" : "text-slate-400"}`}>{message?.text ?? (dirty ? "Unsaved changes" : "")}</p>
          <Button type="button" onClick={save} disabled={!dirty || saving}>{saving ? "Saving…" : "Save profile"}</Button>
        </div>
      </fieldset>
    </div>
  );
}
