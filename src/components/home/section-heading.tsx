export function SectionHeading({
  eyebrow,
  title,
  description,
  id,
  className = "max-w-2xl",
  centered = false,
}: {
  eyebrow: string;
  title: string;
  description: string;
  id: string;
  className?: string;
  centered?: boolean;
}) {
  return (
    <div className={className}>
      <p className="mb-3 text-sm font-medium text-muted">{eyebrow}</p>
      <h2
        id={id}
        tabIndex={id === "finder-title" ? -1 : undefined}
        className="font-display text-section font-semibold text-primary"
      >
        {title}
      </h2>
      <p
        className={`mt-3 max-w-xl leading-relaxed text-muted ${centered ? "mx-auto" : ""}`}
      >
        {description}
      </p>
    </div>
  );
}
