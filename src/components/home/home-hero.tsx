import { T } from "@/components/discovery/locale";
import Image from "next/image";
import { HomeSearchForm } from "@/components/discovery/home-search";
import { heroImage } from "@/features/home/content";
import { type HomeSearch } from "@/features/home/planning";
import { Icon } from "./icon";

export function HomeHero({ search }: { search: HomeSearch }) {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative flex flex-col justify-between bg-primary text-white lg:min-h-[660px]"
    >
      <div className="absolute inset-0 overflow-hidden">
        <Image
          src={heroImage}
          alt="Sunset over the Himalayan ridges of Langtang National Park, Nepal"
          fill
          sizes="100vw"
          fetchPriority="high"
          loading="eager"
          placeholder="blur"
          className="home-hero-image object-cover object-center"
        />
        <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(0,39,35,0.70),rgba(0,39,35,0.12)_65%),linear-gradient(90deg,rgba(0,39,35,0.85)_0%,rgba(0,39,35,0.48)_45%,rgba(0,39,35,0.08))]" />
      </div>
      <div className="relative mx-auto flex w-full max-w-home flex-1 items-center justify-center px-5 py-8 text-center sm:py-16 lg:px-12 lg:pt-24 lg:pb-20">
        <div className="mx-auto max-w-4xl space-y-5">
          <h1
            id="hero-title"
            className="home-hero-entrance font-display text-[clamp(2.25rem,5.5vw,4.25rem)] leading-[1.05] font-medium tracking-[0.01em] uppercase"
          >
            Your next story starts in Nepal.
          </h1>
          <p className="home-hero-entrance home-hero-description mx-auto max-w-xl text-base leading-[1.65] text-white/90 lg:text-lg">
            Discover Nepal and create your trip brief. We’re building a
            marketplace to compare packages from multiple agencies.
          </p>
          <div className="home-hero-entrance home-hero-actions flex flex-wrap justify-center gap-x-4 gap-y-1 pt-3 lg:gap-4">
            <a
              href="#trip-finder"
              className="home-action home-planning-link home-photo-link border border-transparent bg-scarlet px-7 text-white shadow-lg hover:bg-scarlet-dark"
            >
              <T>{"Create your trip brief"}</T>
              <Icon name="diagonal" />
            </a>
            <a
              href="/packages"
              className="home-action home-photo-link border border-white/40 bg-white/10 px-7 text-white backdrop-blur-sm hover:bg-white/20 max-lg:border-transparent max-lg:bg-transparent max-lg:px-0 max-lg:shadow-none"
            >
              <Icon name="tune" />
              <T>{"Explore package discovery"}</T>
            </a>
          </div>
        </div>
      </div>
      <div className="relative z-10 mx-auto -mb-6 w-full max-w-home px-5 lg:-mb-12 lg:px-12">
        <HomeSearchForm search={search} />
      </div>
    </section>
  );
}
