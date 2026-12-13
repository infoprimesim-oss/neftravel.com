"use client";
import { browserAuth } from "@/lib/auth";

export function SignOutButton({ label }: { label: string }) {
  return (
    <button type="button" className="btn-ghost" onClick={async () => { await browserAuth().auth.signOut(); location.href = "/"; }}>{label}</button>
  );
}
