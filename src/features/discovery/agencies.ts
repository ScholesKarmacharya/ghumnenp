// Public presentation contract only. No database schema or activated adapter.
import { validDate } from "@/features/search/query";
import type { PublicPackage } from "@/features/packages/contracts";
export type VerificationEvidence =
  | {
      status: "reviewed";
      scope: string;
      reviewedOn: string;
      sourceLabel: string;
    }
  | { status: "unavailable" };
export type PublicReview = {
  id: string;
  publicAuthor: string;
  rating: number;
  comment: string;
  publishedOn: string;
  bookingEvidence: "documented" | "none";
};
export type PublicAgencyProfile = {
  slug: string;
  name: string;
  description: string;
  // Only a reviewed public projection may supply licensed media. No upload or
  // remote-fetch capability is introduced by this frontend contract.
  logo?: PublicPackage["media"][number];
  cover?: PublicPackage["media"][number];
  officeLocation: string | null;
  specializations: readonly string[];
  verification: VerificationEvidence;
  contacts: {
    phone?: string;
    whatsapp?: string;
    email?: string;
    website?: string;
  };
  reviews:
    | { status: "unavailable" }
    | { status: "ready"; items: readonly PublicReview[] };
};
export function agencyContactLinks(contacts: PublicAgencyProfile["contacts"]) {
  const links: { label: string; href: string }[] = [];
  if (
    contacts.phone &&
    /^\+?[0-9 ()-]{6,40}$/.test(contacts.phone) &&
    /^\+?[0-9]{6,15}$/.test(contacts.phone.replace(/[ ()-]/g, ""))
  )
    links.push({
      label: "Phone",
      href: `tel:${contacts.phone.replace(/[ ()-]/g, "")}`,
    });
  if (contacts.whatsapp && /^\+?[1-9][0-9]{6,14}$/.test(contacts.whatsapp))
    links.push({
      label: "WhatsApp",
      href: `https://wa.me/${contacts.whatsapp.replace(/^\+/, "")}`,
    });
  if (
    contacts.email &&
    contacts.email.length <= 254 &&
    /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(
      contacts.email,
    )
  )
    links.push({
      label: "Email",
      href: `mailto:${encodeURIComponent(contacts.email)}`,
    });
  if (contacts.website) {
    try {
      const url = new URL(contacts.website);
      if (
        url.protocol === "https:" &&
        !url.username &&
        !url.password &&
        url.hostname.includes(".")
      ) {
        url.search = "";
        url.hash = "";
        links.push({ label: "Website", href: url.href });
      }
    } catch {
      /* Missing contacts are omitted, never guessed. */
    }
  }
  return links;
}
export function validPublicReviews(reviews: readonly PublicReview[]) {
  return reviews.filter(
    (r) =>
      r.id &&
      r.publicAuthor.trim() &&
      r.publicAuthor.length <= 80 &&
      Number.isInteger(r.rating) &&
      r.rating >= 1 &&
      r.rating <= 5 &&
      r.comment.trim() &&
      r.comment.length <= 4000 &&
      validDate(r.publishedOn),
  );
}
