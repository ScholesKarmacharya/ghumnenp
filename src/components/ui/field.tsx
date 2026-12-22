import type { ReactNode } from "react";
import { T } from "@/components/discovery/locale";

import { cn } from "@/lib/utils/cn";

export type FieldProps = {
  id: string;
  label: string;
  hint?: string;
  error?: string;
};

export const fieldControlStyles =
  "w-full min-w-0 min-h-control rounded-control border border-border-strong bg-surface px-3.5 py-2 text-body shadow-[inset_0_1px_2px_rgb(38_52_47/0.05)] transition-[border-color,box-shadow] duration-150 placeholder:text-muted hover:border-primary focus-visible:border-primary disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-muted disabled:shadow-none aria-invalid:border-danger aria-invalid:outline-danger";

export function fieldDescription(
  { id, hint, error }: Pick<FieldProps, "id" | "hint" | "error">,
  existing?: string,
) {
  return (
    cn(existing, hint && `${id}-hint`, error && `${id}-error`) || undefined
  );
}

export function FieldFeedback({ id, hint, error }: Omit<FieldProps, "label">) {
  return (
    <>
      {hint && (
        <p id={`${id}-hint`} className="text-caption text-muted">
          <T>{hint}</T>
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-caption text-danger">
          <T>{error}</T>
        </p>
      )}
    </>
  );
}

export function Field({
  id,
  label,
  hint,
  error,
  required,
  children,
}: FieldProps & { required?: boolean; children: ReactNode }) {
  return (
    <div className="min-w-0 space-y-2">
      <label htmlFor={id} className="block font-medium">
        <T>{label}</T>
        {required && <span aria-hidden="true"> *</span>}
      </label>
      {children}
      <FieldFeedback id={id} hint={hint} error={error} />
    </div>
  );
}
