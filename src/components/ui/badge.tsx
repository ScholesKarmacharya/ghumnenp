import type { ComponentProps } from "react";

import { cn } from "@/lib/utils/cn";

const tones = {
  neutral: "border border-border bg-home-inset text-foreground",
  primary: "border border-primary bg-primary text-on-primary",
  success: "border border-success/30 bg-success-surface text-success",
  warning: "border border-warning/30 bg-warning-surface text-warning",
  danger: "border border-danger/30 bg-danger-surface text-danger",
  info: "border border-info/30 bg-info-surface text-info",
};

type BadgeProps = Omit<ComponentProps<"span">, "children"> & {
  children: string;
  tone?: keyof typeof tones;
};

export function Badge({ tone = "neutral", className, ...props }: BadgeProps) {
  return (
    <span
      {...props}
      className={cn(
        "inline-flex max-w-full items-center rounded-pill px-3 py-1 text-caption font-semibold",
        tones[tone],
        className,
      )}
    />
  );
}
