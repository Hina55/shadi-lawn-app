"use client";

import { signOut } from "next-auth/react";

export function SignOutButton() {
  return (
    <button
      onClick={() => signOut({ callbackUrl: "/login" })}
      className="w-full rounded-lg border border-border-strong px-3 py-2 text-sm font-medium text-ink-secondary hover:bg-ink-muted/10"
    >
      Sign out
    </button>
  );
}
