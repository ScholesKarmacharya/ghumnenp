"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/choice";
import { hubs } from "@/features/home/planning";
import { interests } from "@/features/search/query";
import {
  favoriteDestinations,
  DESTINATIONS_KEY,
} from "@/features/discovery/local-planning";
import {
  pickSurpriseDestination,
  type SurpriseMatch,
} from "@/features/v5/surprise";
import { usePassport } from "@/components/experiences/passport";
import { Icon } from "@/components/home/icon";

function destinationImage(slug: string) {
  // Editorial photos keyed by catalog slug where available.
  const images: Record<string, string> = {
    mustang: "/images/home/mustang.webp",
    pokhara: "/images/home/pokhara.webp",
    chitwan: "/images/home/chitwan.webp",
    rara: "/images/home/rara.webp",
    bandipur: "/images/home/bandipur.webp",
    annapurna: "/images/home/annapurna.webp",
    langtang: "/images/home/langtang-sunset.webp",
    everest: "/images/home/helicopter.webp",
  };
  return images[slug] ?? "/images/home/heritage.webp";
}

export function SurpriseMe() {
  const passport = usePassport();
  const [departure, setDeparture] = useState("kathmandu");
  const [days, setDays] = useState("4");
  const [budget, setBudget] = useState("");
  const [travelers, setTravelers] = useState("2");
  const [selectedInterests, setSelectedInterests] = useState<string[]>([
    "trekking",
  ]);
  const [unexploredOnly, setUnexploredOnly] = useState(false);
  const [revealed, setRevealed] = useState<string[]>([]);
  const [match, setMatch] = useState<SurpriseMatch | null>(null);
  const [error, setError] = useState("");
  const [savedNote, setSavedNote] = useState("");

  const visitedSlugs = useMemo(() => {
    const slugs = new Set<string>();
    for (const id of passport.data.visits) slugs.add(id);
    for (const memory of passport.data.memories) slugs.add(memory.district);
    try {
      for (const slug of favoriteDestinations(
        window.localStorage.getItem(DESTINATIONS_KEY) ?? "",
      ))
        slugs.add(slug);
    } catch {
      // Favorites are a preference input only; ignore storage failures.
    }
    return slugs;
  }, [passport.data]);

  function toggleInterest(value: string) {
    setSelectedInterests((previous) =>
      previous.includes(value)
        ? previous.filter((interest) => interest !== value)
        : [...previous, value],
    );
  }

  function reveal() {
    const daysNumber = Number(days);
    const travelersNumber = Number(travelers);
    const budgetNumber = budget ? Number(budget) : 0;
    if (!Number.isInteger(daysNumber) || daysNumber < 1 || daysNumber > 60) {
      setError("Enter your available days (1 to 60).");
      return;
    }
    if (
      !Number.isInteger(travelersNumber) ||
      travelersNumber < 1 ||
      travelersNumber > 10000
    ) {
      setError("Enter a whole number of travelers from 1 to 10,000.");
      return;
    }
    if (budget && (!Number.isFinite(budgetNumber) || budgetNumber < 0)) {
      setError("Enter your budget per person in NPR, or leave it blank.");
      return;
    }
    setError("");
    setSavedNote("");
    const next = pickSurpriseDestination(
      {
        departure,
        days: daysNumber,
        budgetPerPersonNpr: budgetNumber,
        travelers: travelersNumber,
        interests: selectedInterests,
        unexploredOnly,
      },
      new Set(revealed),
      visitedSlugs,
    );
    if (!next) {
      setMatch(null);
      setError(
        "Every matching destination has been revealed already. Clear the unexplored-only filter or start over.",
      );
      return;
    }
    setMatch(next);
    setRevealed((previous) => [...previous, next.destination.slug]);
  }

  function saveDestination() {
    if (!match) return;
    try {
      const current = favoriteDestinations(
        window.localStorage.getItem(DESTINATIONS_KEY) ?? "",
      );
      const next = [
        match.destination.slug,
        ...current.filter((slug) => slug !== match.destination.slug),
      ].slice(0, 12);
      window.localStorage.setItem(DESTINATIONS_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event("ghumne:experiences"));
      setSavedNote(`${match.destination.name} saved to your favorites.`);
    } catch {
      setSavedNote("Saving is unavailable in this browser right now.");
    }
  }

  const destination = match?.destination;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-10">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          reveal();
        }}
        aria-label="Surprise Me preferences"
        className="space-y-5 self-start rounded-card border border-border bg-surface p-5 shadow-card sm:p-6"
      >
        <Select
          id="surprise-departure"
          name="departure"
          label="Departure location"
          value={departure}
          onChange={(event) => setDeparture(event.currentTarget.value)}
        >
          {hubs.map((hub) => (
            <option key={hub} value={hub.toLowerCase()}>
              {hub}
            </option>
          ))}
        </Select>
        <div className="grid grid-cols-2 gap-3">
          <Input
            id="surprise-days"
            name="days"
            type="number"
            label="Available days"
            min={1}
            max={60}
            required
            value={days}
            onChange={(event) => setDays(event.currentTarget.value)}
          />
          <Input
            id="surprise-travelers"
            name="travelers"
            type="number"
            label="Travelers"
            min={1}
            max={10000}
            required
            value={travelers}
            onChange={(event) => setTravelers(event.currentTarget.value)}
          />
        </div>
        <Input
          id="surprise-budget"
          name="budget"
          type="number"
          label="Budget per person (NPR, optional)"
          min={0}
          placeholder="Leave blank if flexible"
          hint="Destinations are editorial inspiration, not priced offers — we match on interests, days and unexplored places."
          value={budget}
          onChange={(event) => setBudget(event.currentTarget.value)}
        />
        <fieldset>
          <legend className="mb-2 font-medium">Travel interests</legend>
          <div className="flex flex-wrap gap-2">
            {interests.map((interest) => (
              <label
                key={interest}
                className="home-choice justify-start gap-2 px-3 py-1.5"
              >
                <input
                  type="checkbox"
                  name="interests"
                  value={interest}
                  checked={selectedInterests.includes(interest)}
                  onChange={() => toggleInterest(interest)}
                  className="size-4 shrink-0 accent-primary"
                />
                <span className="text-sm capitalize">{interest}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <Checkbox
          id="surprise-unexplored"
          name="unexploredOnly"
          label="Only places I have not explored or saved yet"
          checked={unexploredOnly}
          onChange={(event) => setUnexploredOnly(event.currentTarget.checked)}
        />
        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}
        <Button
          type="submit"
          className="w-full bg-scarlet hover:bg-scarlet-dark"
        >
          Surprise me
          <Icon name="compass" className="size-4" />
        </Button>
        <p className="text-sm leading-relaxed text-muted">
          Editorial inspiration from our destination guides. Verified packages,
          prices and availability appear only on real agency listings.
        </p>
      </form>

      <div className="relative min-h-96 overflow-hidden rounded-card bg-primary text-white shadow-lift lg:min-h-[560px]">
        {destination ? (
          <>
            <Image
              key={destination.slug}
              src={destinationImage(destination.slug)}
              alt=""
              fill
              sizes="(max-width: 1023px) 100vw, 60vw"
              className="object-cover motion-safe:animate-[surprise-reveal_700ms_ease-out_both]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/10" />
            <div className="relative flex h-full flex-col justify-end p-6 sm:p-8">
              <p className="text-sm font-medium text-white/85">
                {destination.region} Province · {destination.nepali}
              </p>
              <h2 className="mt-2 font-display text-4xl leading-tight font-medium sm:text-5xl">
                {destination.name}
              </h2>
              <p className="mt-3 max-w-xl leading-relaxed text-white/90">
                {destination.summary}
              </p>
              <ul className="mt-4 space-y-1.5 text-sm text-white/90">
                {match.reasons.map((reason) => (
                  <li key={reason} className="flex items-start gap-2">
                    <Icon name="check" className="mt-0.5 size-4 shrink-0" />
                    {reason}
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-sm text-white/80">
                Best in {destination.seasons.join(", ")} ·{" "}
                {destination.duration}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href={`/destinations/${destination.slug}`}
                  className="home-action bg-scarlet text-white hover:bg-scarlet-dark"
                >
                  Explore {destination.name}
                  <Icon name="arrow" className="size-4" />
                </Link>
                <Link
                  href={`/packages?destination=${destination.query}&travelers=${travelers || 2}`}
                  className="home-action border border-white/40 bg-white/10 text-white backdrop-blur-sm hover:bg-white/20"
                >
                  View matching packages
                </Link>
                <button
                  type="button"
                  onClick={saveDestination}
                  className="home-action border border-white/40 bg-white/10 text-white backdrop-blur-sm hover:bg-white/20"
                >
                  <Icon name="heart" className="size-4" />
                  Save destination
                </button>
                <button
                  type="button"
                  onClick={reveal}
                  className="home-action border border-white/40 bg-transparent text-white hover:bg-white/10"
                >
                  Reveal another
                </button>
              </div>
              {savedNote && (
                <p role="status" className="mt-4 text-sm text-white">
                  {savedNote}
                </p>
              )}
            </div>
          </>
        ) : (
          <>
            <Image
              src="/images/home/langtang-sunset.webp"
              alt=""
              fill
              sizes="(max-width: 1023px) 100vw, 60vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/10" />
            <div className="relative flex h-full flex-col justify-end p-6 sm:p-8">
              <p className="text-sm font-medium text-white/85">
                Nepal has 77 districts
              </p>
              <h2 className="mt-2 font-display text-4xl leading-tight font-medium sm:text-5xl">
                Where will you go next?
              </h2>
              <p className="mt-3 max-w-xl leading-relaxed text-white/90">
                Tell us your days, group and interests — we’ll reveal a
                destination that fits, with the reasons why.
              </p>
            </div>
          </>
        )}
      </div>
      <style>{`@keyframes surprise-reveal { from { opacity: .35; transform: scale(1.06); } to { opacity: 1; transform: scale(1); } }`}</style>
    </div>
  );
}
