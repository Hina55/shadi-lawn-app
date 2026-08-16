import { cn } from "@/lib/utils";
import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

const baseInputClass =
  "mt-1 w-full rounded-lg border border-border-strong bg-surface px-3 py-2 text-sm text-ink-primary placeholder:text-ink-muted focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-500/20";

export function Label({ children, htmlFor }: { children: React.ReactNode; htmlFor: string }) {
  return (
    <label htmlFor={htmlFor} className="block text-sm font-medium text-ink-secondary">
      {children}
    </label>
  );
}

export function TextField({
  label,
  name,
  className,
  ...props
}: { label: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <Label htmlFor={name!}>{label}</Label>
      <input id={name} name={name} className={cn(baseInputClass, className)} {...props} />
    </div>
  );
}

export function TextAreaField({
  label,
  name,
  className,
  ...props
}: { label: string } & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <div>
      <Label htmlFor={name!}>{label}</Label>
      <textarea id={name} name={name} className={cn(baseInputClass, className)} {...props} />
    </div>
  );
}

export function SelectField({
  label,
  name,
  className,
  children,
  ...props
}: { label: string } & SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div>
      <Label htmlFor={name!}>{label}</Label>
      <select id={name} name={name} className={cn(baseInputClass, className)} {...props}>
        {children}
      </select>
    </div>
  );
}

export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="rounded-lg bg-critical/10 px-3 py-2 text-sm text-critical">{message}</p>;
}

export function SubmitButton({ children, pending }: { children: React.ReactNode; pending?: boolean }) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-lg bg-accent-500 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-accent-600 disabled:opacity-60"
    >
      {pending ? "Saving..." : children}
    </button>
  );
}
