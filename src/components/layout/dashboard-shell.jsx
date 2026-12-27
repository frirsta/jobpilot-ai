"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@/components/auth/auth-provider";
import Sidebar from "./sidebar";

export default function DashboardShell({ children }) {
  const user = useUser();
  const router = useRouter();

  useEffect(() => {
    if (user === null) router.replace("/login");
  }, [user, router]);

  if (!user) return <p role="status" className="p-8 text-sm text-muted-foreground">Loading…</p>;

  return (
    <div key={user.uid} className="min-h-screen w-full overflow-x-hidden bg-background">
      <Sidebar />
      <main className="min-h-screen min-w-0 bg-background pt-16 md:ml-64 md:pt-0">{children}</main>
    </div>
  );
}
