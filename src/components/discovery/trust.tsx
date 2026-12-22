import type {
  PublicAgencyProfile,
  VerificationEvidence,
} from "@/features/discovery/agencies";
import { validPublicReviews } from "@/features/discovery/agencies";
import { validDate } from "@/features/search/query";
export function VerificationSummary({
  evidence,
}: {
  evidence: VerificationEvidence;
}) {
  return (
    <section
      aria-label="Agency documentation"
      className="border-l-2 border-sand pl-4 text-sm leading-relaxed"
    >
      <h3 className="font-semibold text-primary">
        Documentation & verification
      </h3>
      {evidence.status === "reviewed" &&
      evidence.scope.trim() &&
      evidence.sourceLabel.trim() &&
      validDate(evidence.reviewedOn) ? (
        <p className="mt-2 text-muted">
          {evidence.scope} · Reviewed {evidence.reviewedOn}. Source:{" "}
          {evidence.sourceLabel}. This is the stated review scope, not a
          guarantee of every service.
        </p>
      ) : (
        <p className="mt-2 text-muted">
          Verification information is not available. No badge or service
          guarantee is implied.
        </p>
      )}
    </section>
  );
}
export function ReviewSummary({
  source,
}: {
  source: PublicAgencyProfile["reviews"];
}) {
  const items =
    source.status === "ready" ? validPublicReviews(source.items) : [];
  return (
    <section aria-labelledby="agency-reviews-title" className="space-y-4">
      <h2
        id="agency-reviews-title"
        className="font-display text-3xl text-primary"
      >
        Traveler reviews
      </h2>
      {!items.length ? (
        <p className="text-sm leading-relaxed text-muted">
          {source.status === "unavailable"
            ? "Published reviews are not connected yet. No rating or customer verification is available."
            : "No published reviews are available. There is no rating to display."}
        </p>
      ) : (
        <>
          <p className="text-sm text-muted">
            {(items.reduce((n, r) => n + r.rating, 0) / items.length).toFixed(
              1,
            )}{" "}
            / 5 · Average of {items.length} visible published reviews
          </p>
          <dl className="grid grid-cols-5 gap-2 text-center text-sm">
            {[5, 4, 3, 2, 1].map((r) => (
              <div key={r} className="rounded-control bg-home-inset p-3">
                <dt>{r} stars</dt>
                <dd>{items.filter((i) => i.rating === r).length}</dd>
              </div>
            ))}
          </dl>
          <ul className="space-y-4">
            {items.map((r) => (
              <li
                key={r.id}
                className="rounded-card border border-border bg-surface p-5"
              >
                <p className="font-semibold text-primary">
                  {r.publicAuthor} · {r.rating}/5
                </p>
                <p className="mt-1 text-sm text-muted">
                  {r.publishedOn}
                  {r.bookingEvidence === "documented"
                    ? " · Review linked to documented booking evidence"
                    : ""}
                </p>
                <p className="mt-3 whitespace-pre-line leading-relaxed text-muted">
                  {r.comment}
                </p>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
