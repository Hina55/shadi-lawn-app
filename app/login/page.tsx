"use client";

import { useActionState } from "react";
import { Building2 } from "lucide-react";
import { authenticate } from "./actions";
import { ThemeToggle } from "@/components/layout/themeToggle";

export default function LoginPage() {
  const [errorMessage, formAction, isPending] = useActionState(authenticate, undefined);

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-page px-4">
      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-sm rounded-2xl border border-border bg-surface p-8 shadow-lg">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent-500 text-white">
          <Building2 className="h-6 w-6" />
        </span>
        <h1 className="mt-4 text-xl font-semibold text-ink-primary">Shadi Hall Management</h1>
        <p className="mt-1 text-sm text-ink-muted">Sign in to manage your halls and bookings.</p>

        <form action={formAction} className="mt-6 space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-ink-secondary">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              className="mt-1 w-full rounded-lg border border-border-strong bg-surface px-3 py-2 text-sm text-ink-primary focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-500/20"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-ink-secondary">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              className="mt-1 w-full rounded-lg border border-border-strong bg-surface px-3 py-2 text-sm text-ink-primary focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-500/20"
            />
          </div>

          {errorMessage && <p className="rounded-lg bg-critical/10 px-3 py-2 text-sm text-critical">{errorMessage}</p>}

          <button
            type="submit"
            disabled={isPending}
            className="w-full rounded-lg bg-accent-500 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-accent-600 disabled:opacity-60"
          >
            {isPending ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}
