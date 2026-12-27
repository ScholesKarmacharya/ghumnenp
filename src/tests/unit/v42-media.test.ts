import { it, expect, vi } from "vitest";
import { prepareQuizMedia } from "@/components/experiences/challenge-v42";
import { selectV42 } from "@/features/experiences/quiz-selection-v42";
it("quiz media awaits successful decode before readiness, deduplicating the licensed image", async () => {
  let release!: () => void;
  const load = vi.fn(
    () =>
      new Promise<void>((resolve) => {
        release = resolve;
      }),
  );
  let done = false;
  const q = selectV42("2027-01-01", "monthly");
  const result = prepareQuizMedia([...q, ...q], load).then((v) => {
    done = true;
    return v;
  });
  await Promise.resolve();
  expect(done).toBe(false);
  expect(load).toHaveBeenCalledExactlyOnceWith(
    "/images/discovery/pokhara.webp",
  );
  release();
  expect(await result).toBe("ready");
});
it("failed decode yields explicit text fallback, never artificial delay", async () => {
  expect(
    await prepareQuizMedia(selectV42("2027-01-01", "monthly"), () =>
      Promise.reject(Error("offline")),
    ),
  ).toBe("text-fallback");
});
it("text-only sets require no media requests", async () => {
  const load = vi.fn();
  expect(await prepareQuizMedia(selectV42("2027-01-01", "daily"), load)).toBe(
    "ready",
  );
  expect(load).not.toHaveBeenCalled();
});
