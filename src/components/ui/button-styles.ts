import { cn } from "@/lib/utils/cn";

const variants = {
  primary:
    "border-transparent bg-primary text-on-primary shadow-sm hover:bg-primary-hover hover:shadow",
  secondary:
    "border-border-strong bg-surface text-foreground shadow-sm hover:border-primary hover:bg-home-inset hover:text-primary",
  ghost: "border-transparent text-primary hover:bg-home-inset",
  danger:
    "border-transparent bg-danger text-on-primary shadow-sm hover:brightness-90",
};

export type ButtonVariant = keyof typeof variants;

export function buttonStyles(
  variant: ButtonVariant = "primary",
  className?: string,
) {
  return cn(
    "inline-flex min-h-control min-w-control max-w-full flex-wrap items-center justify-center gap-2 rounded-control border px-5 py-2.5 text-body font-semibold text-center [overflow-wrap:anywhere] transition-[color,background-color,border-color,box-shadow] duration-150 disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none",
    variants[variant],
    className,
  );
}
