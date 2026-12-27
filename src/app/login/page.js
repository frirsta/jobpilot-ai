"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  updateProfile,
} from "firebase/auth";
import { useUser } from "@/components/auth/auth-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { auth, isConfigured } from "@/lib/firebase";

const titles = { login: "Log in", register: "Create account", reset: "Reset password" };
const errors = {
  "auth/invalid-credential": "Wrong email or password.",
  "auth/email-already-in-use": "An account with this email already exists.",
  "auth/invalid-email": "Enter a valid email address.",
  "auth/weak-password": "Use a password with at least 6 characters.",
  "auth/too-many-requests": "Too many attempts. Wait a moment and try again.",
  "auth/network-request-failed": "Network error. Check your connection.",
};

export default function LoginPage() {
  const user = useUser();
  const router = useRouter();
  const [mode, setMode] = useState("login");
  const [message, setMessage] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (user) router.replace("/");
  }, [user, router]);

  async function submit(event) {
    event.preventDefault();
    const { name, email, password } = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setMessage(null);
    try {
      if (mode === "login") await signInWithEmailAndPassword(auth, email, password);
      if (mode === "register") {
        const { user } = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(user, { displayName: name.trim() });
      }
      if (mode === "reset") {
        await sendPasswordResetEmail(auth, email);
        setMessage({ text: "If an account exists, a reset link is on its way." });
      }
    } catch (error) {
      setMessage({ error: true, text: errors[error.code] ?? "Something went wrong. Please try again." });
    } finally {
      setBusy(false);
    }
  }

  // Don't flash the form while the session is restoring or while redirecting.
  if (user !== null) return <p role="status" className="p-8 text-sm text-muted-foreground">Loading…</p>;

  const switchTo = (next) => () => { setMode(next); setMessage(null); };

  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-2xl border border-slate-700 bg-slate-800 p-6">
        <p className="text-sm font-medium text-indigo-300">JobPilot AI</p>
        <h1 className="mt-1 text-2xl font-semibold text-slate-50">{titles[mode]}</h1>
        {!isConfigured && (
          <p role="alert" className="mt-4 text-sm text-amber-200">
            Firebase is not configured. Copy .env.example to .env.local, fill it in and restart.
          </p>
        )}
        <form onSubmit={submit} className="mt-5 space-y-3">
          {mode === "register" && <Input name="name" aria-label="Full name" placeholder="Full name" autoComplete="name" required />}
          <Input name="email" type="email" aria-label="Email" placeholder="Email" autoComplete="email" required />
          {mode !== "reset" && (
            <Input name="password" type="password" aria-label="Password" placeholder="Password" minLength={6} autoComplete={mode === "login" ? "current-password" : "new-password"} required />
          )}
          {message && <p role="status" className={`text-sm ${message.error ? "text-rose-300" : "text-emerald-300"}`}>{message.text}</p>}
          <Button type="submit" className="w-full" disabled={busy || !isConfigured}>{busy ? "Please wait…" : titles[mode]}</Button>
        </form>
        <div className="mt-4 flex flex-wrap justify-between gap-2">
          {Object.keys(titles).filter((key) => key !== mode).map((key) => (
            <Button key={key} type="button" variant="link" size="sm" onClick={switchTo(key)}>{titles[key]}</Button>
          ))}
        </div>
      </div>
    </main>
  );
}
