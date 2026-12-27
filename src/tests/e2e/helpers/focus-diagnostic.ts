import type { Page, TestInfo } from "@playwright/test";
export async function installFocusDiagnostic(page: Page) {
  await page.addInitScript(() => {
    const events: unknown[] = [];
    (window as unknown as { v4FocusEvents: unknown[] }).v4FocusEvents = events;
    for (const name of ["focusin", "focusout", "blur", "focus"])
      document.addEventListener(
        name,
        (event) => {
          const target = event.target as HTMLElement;
          const related = (event as FocusEvent)
            .relatedTarget as HTMLElement | null;
          events.push({
            event: name,
            tag: target.tagName,
            id: target.id,
            role: target.getAttribute?.("role"),
            relatedTag: related?.tagName,
            relatedId: related?.id,
            hasFocus: document.hasFocus(),
            ready: document.readyState,
          });
        },
        true,
      );
  });
}
export async function recordFocusDiagnostic(page: Page, info: TestInfo) {
  if (info.status === info.expectedStatus) return;
  await info.attach("focus-lifecycle", {
    body: JSON.stringify(
      await page.evaluate(() => ({
        hasFocus: document.hasFocus(),
        ready: document.readyState,
        activeTag: document.activeElement?.tagName,
        activeId: document.activeElement?.id,
        activeRole: document.activeElement?.getAttribute("role"),
        events: (window as unknown as { v4FocusEvents: unknown[] })
          .v4FocusEvents,
      })),
      null,
      2,
    ),
    contentType: "application/json",
  });
}
