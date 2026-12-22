"use client";

import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { usePassport } from "@/components/experiences/passport";
import {
  localKeys,
  useLocalRecords,
} from "@/components/experiences/local-store";
import {
  challengeSchema,
  emptyChallenge,
} from "@/features/experiences/challenge";
import { nepalToday } from "@/features/search/query";
import {
  buildRecapSlides,
  computeRecapStats,
  type RecapPeriod,
} from "@/features/v5/recap";
import { Icon } from "@/components/home/icon";

type PeriodChoice =
  { kind: "annual" } | { kind: "season" } | { kind: "trip"; memoryId: string };

function wrapText(
  context: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const trial = current ? `${current} ${word}` : word;
    if (context.measureText(trial).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = trial;
    }
  }
  if (current) lines.push(current);
  return lines;
}

async function drawSlideCard(
  eyebrow: string,
  title: string,
  lines: readonly string[],
  index: number,
  total: number,
): Promise<string> {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1920;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is unavailable here.");
  try {
    await document.fonts.ready;
  } catch {
    // Falls back to serif defaults below.
  }
  const gradient = context.createLinearGradient(0, 0, 0, 1920);
  gradient.addColorStop(0, "#173d38");
  gradient.addColorStop(0.6, "#38090f");
  gradient.addColorStop(1, "#1d0409");
  context.fillStyle = gradient;
  context.fillRect(0, 0, 1080, 1920);

  context.fillStyle = "#d81f26";
  context.fillRect(90, 210, 90, 10);

  context.fillStyle = "#e8d9b8";
  context.font = "600 44px 'Plus Jakarta Sans', sans-serif";
  context.fillText(eyebrow.toUpperCase(), 90, 300);

  context.fillStyle = "#f6f2e9";
  context.font = "600 96px 'Playfair Display', Georgia, serif";
  let y = 470;
  for (const line of wrapText(context, title, 900)) {
    context.fillText(line, 90, y);
    y += 112;
  }

  context.font = "400 52px 'Plus Jakarta Sans', sans-serif";
  context.fillStyle = "rgba(246,242,233,0.88)";
  y += 40;
  for (const lineText of lines) {
    for (const wrapped of wrapText(context, lineText, 880)) {
      context.fillText(wrapped, 90, y);
      y += 76;
    }
    y += 28;
  }

  context.fillStyle = "#f6f2e9";
  context.font = "600 64px 'Playfair Display', Georgia, serif";
  context.fillText("ghumne.", 90, 1780);
  context.font = "400 36px 'Plus Jakarta Sans', sans-serif";
  context.fillStyle = "rgba(246,242,233,0.7)";
  context.fillText(`${index + 1} / ${total}`, 900, 1780);

  return canvas.toDataURL("image/png");
}

export function WrappedViewer() {
  const passport = usePassport();
  const challenge = useLocalRecords(
    localKeys.challenge,
    challengeSchema,
    emptyChallenge,
  );
  const today = nepalToday();
  const year = Number(today.slice(0, 4));
  const [choice, setChoice] = useState<PeriodChoice>({ kind: "annual" });
  const [slideIndex, setSlideIndex] = useState(0);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const memories = passport.data.memories;
  const latestMemory = useMemo(
    () => [...memories].sort((a, b) => b.date.localeCompare(a.date))[0] ?? null,
    [memories],
  );

  const period: RecapPeriod = useMemo(() => {
    if (choice.kind === "trip" && choice.memoryId)
      return { kind: "trip", memoryId: choice.memoryId };
    if (choice.kind === "season") {
      const end = new Date(today);
      const start = new Date(end);
      start.setMonth(start.getMonth() - 3);
      const iso = (d: Date) =>
        `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      return {
        kind: "season",
        label: "Last 3 months",
        from: iso(start),
        to: today,
      };
    }
    return { kind: "annual", year };
  }, [choice, today, year]);

  const periodLabel =
    period.kind === "trip"
      ? "Trip recap"
      : period.kind === "season"
        ? "Last 3 months"
        : `${year} wrapped`;

  const stats = useMemo(
    () =>
      computeRecapStats({
        memories,
        visits: passport.data.visits,
        challenge: challenge.data,
        period,
      }),
    [memories, passport.data.visits, challenge.data, period],
  );
  const slides = useMemo(
    () => buildRecapSlides(stats, periodLabel),
    [stats, periodLabel],
  );
  const safeIndex = Math.min(slideIndex, slides.length - 1);
  const slide = slides[safeIndex]!;

  function go(delta: number) {
    setSlideIndex((previous) =>
      Math.min(slides.length - 1, Math.max(0, previous + delta)),
    );
  }

  async function downloadSlide() {
    setBusy(true);
    setNotice("");
    try {
      const url = await drawSlideCard(
        slide.eyebrow,
        slide.title,
        slide.lines,
        safeIndex,
        slides.length,
      );
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `ghumne-wrapped-${slide.id}.png`;
      anchor.click();
      setNotice("Story card downloaded (1080 × 1920).");
    } catch {
      setNotice("The card could not be exported in this browser.");
    } finally {
      setBusy(false);
    }
  }

  async function shareSlide() {
    const text = `${slide.title}\n${slide.lines.join("\n")}\n— Ghumne Wrapped`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "Ghumne Wrapped", text });
        return;
      }
      await navigator.clipboard.writeText(text);
      setNotice(
        "Recap text copied — photos and names are never included automatically.",
      );
    } catch {
      setNotice("Sharing was cancelled. Use Download instead.");
    }
  }

  if (!passport.ready || !challenge.ready) {
    return <p className="text-muted">Preparing your recap…</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-3">
        <Select
          id="wrapped-period"
          label="Recap period"
          value={
            choice.kind === "trip"
              ? "trip"
              : choice.kind === "season"
                ? "season"
                : "annual"
          }
          onChange={(event) => {
            const value = event.currentTarget.value;
            setSlideIndex(0);
            if (value === "trip")
              setChoice({
                kind: "trip",
                memoryId: latestMemory?.id ?? "",
              });
            else if (value === "season") setChoice({ kind: "season" });
            else setChoice({ kind: "annual" });
          }}
        >
          <option value="annual">{year} annual recap</option>
          <option value="season">Last 3 months</option>
          <option value="trip">Single trip recap</option>
        </Select>
        {choice.kind === "trip" && (
          <Select
            id="wrapped-trip"
            label="Trip"
            value={choice.memoryId}
            onChange={(event) => {
              setSlideIndex(0);
              setChoice({ kind: "trip", memoryId: event.currentTarget.value });
            }}
          >
            {memories.length === 0 && (
              <option value="">No journal memories yet</option>
            )}
            {[...memories]
              .sort((a, b) => b.date.localeCompare(a.date))
              .map((memory) => (
                <option key={memory.id} value={memory.id}>
                  {memory.date} · {memory.title}
                </option>
              ))}
          </Select>
        )}
      </div>

      {!stats.hasHistory && (
        <p
          role="status"
          className="rounded-control border border-border bg-home-inset px-4 py-3 text-sm leading-relaxed text-primary"
        >
          Not much history in this period yet — your Wrapped will fill in as you
          record memories and complete challenges. Lifetime passport stamps:{" "}
          {stats.passportStamps}.
        </p>
      )}
      {notice && (
        <p role="status" className="text-sm text-primary">
          {notice}
        </p>
      )}

      <div className="flex items-start justify-center gap-3">
        <Button
          type="button"
          variant="secondary"
          aria-label="Previous story slide"
          disabled={safeIndex === 0}
          onClick={() => go(-1)}
          className="mt-6 hidden shrink-0 rounded-full sm:inline-flex"
        >
          ←
        </Button>
        <div
          tabIndex={0}
          role="group"
          aria-label={`Wrapped story ${safeIndex + 1} of ${slides.length}: ${slide.eyebrow}`}
          onKeyDown={(event) => {
            if (event.key === "ArrowRight") go(1);
            if (event.key === "ArrowLeft") go(-1);
            if (event.key === " ") {
              event.preventDefault();
              go(1);
            }
          }}
          className="relative aspect-[9/16] w-full max-w-sm overflow-hidden rounded-card bg-[linear-gradient(180deg,#173d38_0%,#38090f_62%,#1d0409_100%)] text-white shadow-lift outline-none focus-visible:ring-2 focus-visible:ring-white/70"
        >
          <div
            className="absolute inset-x-6 top-5 flex gap-1.5"
            aria-hidden="true"
          >
            {slides.map((entry, index) => (
              <span
                key={entry.id}
                className={`h-1.5 flex-1 rounded-pill ${index <= safeIndex ? "bg-white" : "bg-white/30"}`}
              />
            ))}
          </div>
          <button
            type="button"
            aria-label="Previous slide"
            onClick={() => go(-1)}
            disabled={safeIndex === 0}
            className="absolute inset-y-0 left-0 w-1/3 disabled:opacity-40"
          />
          <button
            type="button"
            aria-label="Next slide"
            onClick={() => go(1)}
            disabled={safeIndex === slides.length - 1}
            className="absolute inset-y-0 right-0 w-1/3 disabled:opacity-40"
          />
          <div className="relative flex h-full flex-col justify-between p-7 pt-14">
            <div
              key={slide.id}
              className="motion-safe:animate-[wrapped-in_350ms_ease-out_both]"
            >
              <span
                aria-hidden="true"
                className="block h-1.5 w-16 bg-scarlet"
              />
              <p className="mt-5 text-sm font-semibold tracking-[0.2em] text-[#e8d9b8] uppercase">
                {slide.eyebrow}
              </p>
              <h2 className="mt-4 font-display text-4xl leading-[1.05] font-medium">
                {slide.title}
              </h2>
              <ul className="mt-6 space-y-2.5">
                {slide.lines.map((line) => (
                  <li key={line} className="leading-relaxed text-white/85">
                    {line}
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex items-end justify-between">
              <p className="font-display text-2xl font-medium lowercase">
                ghumne<span className="text-scarlet">.</span>
              </p>
              <p className="text-sm text-white/70">
                {safeIndex + 1} / {slides.length}
              </p>
            </div>
          </div>
          <style>{`@keyframes wrapped-in { from { opacity: .4; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }`}</style>
        </div>
        <Button
          type="button"
          variant="secondary"
          aria-label="Next story slide"
          disabled={safeIndex === slides.length - 1}
          onClick={() => go(1)}
          className="mt-6 hidden shrink-0 rounded-full sm:inline-flex"
        >
          →
        </Button>
      </div>

      <div
        className="flex flex-wrap items-center justify-center gap-2"
        role="tablist"
        aria-label="Story slides"
      >
        {slides.map((entry, index) => (
          <button
            key={entry.id}
            type="button"
            role="tab"
            aria-selected={index === safeIndex}
            onClick={() => setSlideIndex(index)}
            className={`inline-flex min-h-control items-center rounded-pill border px-3.5 py-1.5 text-sm font-medium transition-colors ${
              index === safeIndex
                ? "border-primary bg-primary font-semibold text-white"
                : "border-border-strong bg-surface text-foreground hover:border-primary"
            }`}
          >
            {entry.eyebrow}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap justify-center gap-3">
        <Button type="button" variant="secondary" onClick={shareSlide}>
          Share recap
        </Button>
        <Button type="button" onClick={downloadSlide} disabled={busy}>
          <Icon name="download" className="size-4" />
          {busy ? "Preparing…" : "Download story card"}
        </Button>
      </div>
      <p className="mx-auto max-w-md text-center text-sm leading-relaxed text-muted">
        Exported cards (1080 × 1920) contain only the statistics shown here —
        never private journal notes, names or precise locations.
      </p>
    </div>
  );
}
