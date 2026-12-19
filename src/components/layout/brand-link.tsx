import Link from "next/link";
import Image from "next/image";

export function BrandLink({
  prefetch,
  logo = false,
}: { prefetch?: false; logo?: boolean } = {}) {
  return (
    <Link
      href="/"
      prefetch={prefetch}
      aria-label={logo ? "Ghumne, home" : "Ghumne home"}
      className={
        logo
          ? "inline-flex min-h-control shrink-0 items-center rounded-sm"
          : "inline-flex min-h-control items-baseline rounded-sm font-display text-[1.75rem] font-semibold tracking-tight text-primary"
      }
    >
      {logo ? (
        <Image
          src="/images/ghumnelogo.png"
          alt="Ghumne"
          width={474}
          height={158}
          sizes="(min-width: 1024px) 160px, 125px"
          loading="eager"
          className="aspect-[3/1] h-auto w-[125px] object-contain lg:w-[160px]"
        />
      ) : (
        <>
          ghumne
          <span aria-hidden="true" className="text-accent">
            .
          </span>
        </>
      )}
    </Link>
  );
}
