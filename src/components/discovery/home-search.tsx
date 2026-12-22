"use client";

import { T } from "@/components/discovery/locale";
import {
  useId,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { useRouter } from "next/navigation";
import {
  destinationSuggestions,
  discoveryDestination,
} from "@/features/discovery/destinations";
import { hubs, seasons, type HomeSearch } from "@/features/home/planning";
import {
  interests,
  packageSearchHref,
  validatePackageSearch,
} from "@/features/search/query";
import { Icon } from "@/components/home/icon";

const RECENT_KEY = "ghumne.discovery-searches.v1";
type Recent = { destination: string; href: string; time: number };
export function readRecentSearches(
  raw: string | null,
  now = Date.now(),
): Recent[] {
  try {
    const data: unknown = JSON.parse(raw ?? "[]");
    if (!Array.isArray(data)) return [];
    return data
      .filter((r): r is Recent =>
        Boolean(
          r &&
          typeof r === "object" &&
          typeof r.destination === "string" &&
          /^[a-z0-9]+(-[a-z0-9]+)*$/.test(r.destination) &&
          typeof r.href === "string" &&
          r.href.startsWith("/packages?") &&
          r.href.length < 1800 &&
          typeof r.time === "number" &&
          r.time <= now &&
          now - r.time < 30 * 86400000,
        ),
      )
      .filter((r) => {
        const url = new URL(r.href, "https://ghumnenp.vercel.app");
        if (url.hash || url.pathname !== "/packages") return false;
        const params = new URLSearchParams(r.href.split("?")[1]);
        const allowed = new Set([
          "destination",
          "departure",
          "season",
          "travelers",
          "minBudget",
          "maxBudget",
          "startsOn",
          "endsOn",
          "interests",
        ]);
        return (
          [...params.keys()].every((k) => allowed.has(k)) &&
          params.get("destination") === r.destination &&
          validatePackageSearch(Object.fromEntries(params)).search.issues
            .length === 0
        );
      })
      .slice(0, 8);
  } catch {
    return [];
  }
}

export function HomeSearchForm({ search }: { search: HomeSearch }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const listId = useId();
  const [query, setQuery] = useState(search.q);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [recent, setRecent] = useState<Recent[]>([]);
  const suggestions = destinationSuggestions(query);
  function choose(value: string) {
    if (input.current) {
      input.current.value = value;
      input.current.dispatchEvent(new Event("change", { bubbles: true }));
    }
    setQuery(value);
    setOpen(false);
    setActive(-1);
    input.current?.focus();
  }
  function keyboard(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      setOpen(false);
      setActive(-1);
    }
    if (["ArrowDown", "ArrowUp"].includes(event.key)) {
      event.preventDefault();
      setOpen(true);
      setActive(
        (i) =>
          (i + (event.key === "ArrowDown" ? 1 : -1) + suggestions.length) %
          Math.max(1, suggestions.length),
      );
    }
    if (event.key === "Enter" && open && active >= 0 && suggestions[active]) {
      event.preventDefault();
      choose(suggestions[active]!.query);
    }
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const raw: Record<string, string | string[]> = Object.fromEntries(
      data.entries(),
    ) as Record<string, string>;
    raw.interests = data.getAll("interests").map(String);
    raw.destination = discoveryDestination(
      String(data.get("destination") ?? ""),
    );
    const result = validatePackageSearch(raw);
    setErrors(result.fieldErrors);
    setOpen(false);
    if (result.search.issues.length) {
      form
        .querySelector<HTMLElement>(
          `[name="${Object.keys(result.fieldErrors)[0]}"]`,
        )
        ?.focus();
      return;
    }
    const href = packageSearchHref(result.search);
    if (result.search.destination) {
      try {
        const entry = {
          destination: result.search.destination,
          href,
          time: Date.now(),
        };
        const records = readRecentSearches(
          localStorage.getItem(RECENT_KEY),
        ).filter((r) => r.destination !== entry.destination);
        localStorage.setItem(
          RECENT_KEY,
          JSON.stringify([entry, ...records].slice(0, 8)),
        );
      } catch {
        /* Searching works when local storage is unavailable. */
      }
    }
    router.push(href);
  }
  return (
    <form
      data-home-search
      action="/packages"
      method="get"
      aria-label="Search agency packages"
      onSubmit={submit}
      className="relative rounded-card border border-border bg-surface p-3 text-foreground shadow-lift lg:p-4"
    >
      <div className="grid items-end gap-2 min-[375px]:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_0.8fr_auto]">
        <div className="home-search-field relative min-[375px]:col-span-2 lg:col-span-1">
          <label htmlFor="home-destination">
            <T>{"Destination or attraction"}</T>
          </label>
          <div>
            <Icon name="pin" />
            <input
              ref={input}
              id="home-destination"
              name="destination"
              type="search"
              maxLength={100}
              defaultValue={search.q}
              placeholder="Try Mustang or Phewa Lake"
              autoComplete="off"
              role="combobox"
              aria-expanded={open}
              aria-controls={listId}
              aria-autocomplete="list"
              aria-activedescendant={
                open && active >= 0 ? `${listId}-${active}` : undefined
              }
              aria-invalid={Boolean(errors.destination)}
              aria-describedby={
                errors.destination
                  ? "home-destination-error"
                  : "home-search-note"
              }
              onInput={(e) => {
                setQuery(e.currentTarget.value);
                setActive(-1);
                setOpen(true);
              }}
              onFocus={() => {
                setOpen(true);
                try {
                  setRecent(
                    readRecentSearches(localStorage.getItem(RECENT_KEY)),
                  );
                } catch {
                  setRecent([]);
                }
              }}
              onBlur={(e) => {
                if (
                  !e.currentTarget.parentElement?.parentElement?.contains(
                    e.relatedTarget as Node | null,
                  )
                )
                  setOpen(false);
              }}
              onKeyDown={keyboard}
            />
          </div>
          {open && (
            <div className="absolute top-full right-0 left-0 z-30 rounded-control border border-border bg-surface p-2 shadow-lift">
              <p className="px-2 py-2 text-sm font-semibold text-muted">
                Destinations & attractions
              </p>
              <ul
                id={listId}
                role="listbox"
                aria-label="Destination suggestions"
              >
                {suggestions.map((d, i) => (
                  <li key={d.slug} role="presentation">
                    <button
                      type="button"
                      id={`${listId}-${i}`}
                      role="option"
                      aria-selected={active === i}
                      tabIndex={-1}
                      className={`flex min-h-control w-full items-center justify-between gap-3 rounded-control px-3 py-2 text-left text-sm ${active === i ? "bg-home-inset" : "hover:bg-home-inset"}`}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => choose(d.query)}
                    >
                      <span className="font-semibold text-primary">
                        {d.name}
                      </span>
                      <span className="text-muted">{d.region}</span>
                    </button>
                  </li>
                ))}
              </ul>
              {!suggestions.length && (
                <p className="p-2 text-sm text-muted">
                  No editorial suggestion. Try a destination name. Package and
                  agency name lookup will be available with live inventory.
                </p>
              )}
              {!query && recent.length > 0 && (
                <div className="border-t border-border pt-2">
                  <p className="px-2 text-sm font-semibold">
                    Recent searches on this device
                  </p>
                  {recent.slice(0, 3).map((r) => (
                    <a
                      key={r.destination}
                      href={r.href}
                      className="home-text-link mr-3 px-2 capitalize"
                    >
                      {r.destination.replaceAll("-", " ")}
                    </a>
                  ))}
                  <button
                    type="button"
                    className="home-text-link px-2"
                    onClick={() => {
                      try {
                        localStorage.removeItem(RECENT_KEY);
                      } catch {}
                      setRecent([]);
                    }}
                  >
                    Clear recent searches
                  </button>
                </div>
              )}
            </div>
          )}
          {errors.destination && (
            <p
              id="home-destination-error"
              role="alert"
              className="text-sm text-danger"
            >
              {errors.destination}
            </p>
          )}
        </div>
        <div className="home-search-field">
          <label htmlFor="home-hub">
            <T>{"Starting hub"}</T>
          </label>
          <div>
            <Icon name="compass" />
            <select id="home-hub" name="departure" defaultValue={search.hub}>
              {hubs.map((hub) => (
                <option key={hub} value={hub}>
                  <T>{hub}</T>
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="home-search-field">
          <label htmlFor="home-season">
            <T>{"Season preference"}</T>
          </label>
          <div>
            <Icon name="calendar" />
            <select id="home-season" name="season" defaultValue={search.season}>
              {seasons.map((season) => (
                <option key={season} value={season}>
                  <T>{season}</T>
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="home-search-field">
          <label htmlFor="home-travelers">Travelers</label>
          <div>
            <Icon name="people" />
            <input
              id="home-travelers"
              name="travelers"
              type="number"
              min={1}
              max={10000}
              required
              defaultValue={search.travelers}
            />
          </div>
        </div>
        <button
          type="submit"
          className="home-action w-full bg-primary text-white hover:bg-primary-hover"
        >
          <Icon name="search" />
          Search
        </button>
      </div>
      <details className="mt-2 border-t border-border px-3 pt-2">
        <summary className="min-h-control cursor-pointer py-3 text-sm font-semibold text-primary">
          <T>{"Dates, budget & interests"}</T>{" "}
          <span className="font-normal text-muted">
            <T>{"(optional)"}</T>
          </span>
        </summary>
        <div className="grid min-w-0 grid-cols-1 gap-4 py-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["startsOn", "Departure date", "date"],
            ["endsOn", "Return date", "date"],
            ["minBudget", "Minimum group budget (NPR)", "text"],
            ["maxBudget", "Maximum group budget (NPR)", "text"],
          ].map(([name, label, type]) => (
            <label
              key={name}
              htmlFor={`home-${name}`}
              className="text-sm font-medium"
            >
              <T>{label!}</T>
              <input
                id={`home-${name}`}
                name={name}
                type={type}
                inputMode={type === "text" ? "decimal" : undefined}
                className="home-planning-input"
                aria-invalid={Boolean(errors[name!])}
                aria-describedby={
                  errors[name!] ? `home-error-${name}` : undefined
                }
              />
              {errors[name!] && (
                <span
                  id={`home-error-${name}`}
                  role="alert"
                  className="block pt-2 text-danger"
                >
                  {errors[name!]}
                </span>
              )}
            </label>
          ))}
          <fieldset className="min-w-0 sm:col-span-2 lg:col-span-4">
            <legend className="mb-2 text-sm font-medium">
              <T>{"Travel interests"}</T>
            </legend>
            <div className="flex flex-wrap gap-2">
              {interests.map((i) => (
                <label
                  key={i}
                  className="home-choice max-w-full text-sm capitalize"
                >
                  <input
                    type="checkbox"
                    name="interests"
                    value={i}
                    className="size-4 shrink-0 accent-primary"
                  />
                  <span className="min-w-0 [overflow-wrap:anywhere]">
                    <T>{i[0]!.toUpperCase() + i.slice(1)}</T>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <p className="text-sm text-muted sm:col-span-2 lg:col-span-4">
            Leave dates blank for flexible travel. Budget is a preference for
            the whole group, not a confirmed trip cost.
          </p>
        </div>
      </details>
      <p
        id="home-search-note"
        className="px-3 py-2 text-sm leading-relaxed text-muted"
      >
        Explore places and plan now. Live agency offers, package-name lookup and
        availability checks are not enabled. Season is a preference.
      </p>
      <div
        className="flex flex-wrap gap-2 px-3"
        aria-label="Destination shortcuts"
      >
        <span className="self-center text-sm text-muted">Places to start</span>
        {["mustang", "pokhara", "chitwan", "rara", "bandipur"].map((d) => (
          <button
            key={d}
            type="button"
            className="home-filter text-sm capitalize"
            onClick={() => choose(d)}
          >
            {d}
          </button>
        ))}
      </div>
    </form>
  );
}
