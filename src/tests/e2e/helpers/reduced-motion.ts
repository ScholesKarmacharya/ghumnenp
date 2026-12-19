import { expect, type Page } from "@playwright/test";

// Test the motion budget BEFORE waiting. Merely polling for zero could hide a
// forbidden animation that eventually finishes. No sleep, retries or CSS edits.
export async function expectReducedMotionSettled(
  page: Page,
  deadlineMs = 1000,
) {
  const result = await page.evaluate(async (deadline) => {
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      throw new Error("Reduced motion media preference is required");
    let timeout: ReturnType<typeof setTimeout>;
    const expired = new Promise<never>((_, reject) => {
      timeout = setTimeout(
        () => reject(new Error("Reduced motion did not settle")),
        deadline,
      );
    });
    const check = async () => {
      let idleFrames = 0;
      while (idleFrames < 2) {
        const active = document
          .getAnimations()
          .filter(
            (animation) =>
              animation.pending ||
              !["finished", "idle"].includes(animation.playState),
          );
        for (const animation of active) {
          const timing = animation.effect?.getComputedTiming();
          if (
            !timing ||
            typeof timing.activeDuration !== "number" ||
            !Number.isFinite(timing.activeDuration) ||
            timing.activeDuration > 0.010001 ||
            (timing.delay ?? 0) > 0 ||
            (timing.endDelay ?? 0) > 0 ||
            animation.playbackRate < 1
          )
            throw new Error(
              "Reduced motion contains a sustained, delayed or infinite animation",
            );
        }
        idleFrames = active.length ? 0 : idleFrames + 1;
        await Promise.race([
          Promise.all(
            active.map((animation) => animation.finished.catch(() => {})),
          ),
          expired,
        ]);
        await Promise.race([
          new Promise<void>((resolve) =>
            requestAnimationFrame(() => resolve()),
          ),
          expired,
        ]);
      }
      return {
        running: document
          .getAnimations()
          .filter(
            (animation) =>
              animation.pending || animation.playState === "running",
          ).length,
      };
    };
    try {
      return await Promise.race([check(), expired]);
    } finally {
      clearTimeout(timeout!);
    }
  }, deadlineMs);
  expect(result).toEqual({ running: 0 });
}
