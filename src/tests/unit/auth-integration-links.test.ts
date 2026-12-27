import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
vi.mock("server-only", () => ({}));
import LoginPage from "@/app/(auth)/login/page";
import { safeLoginNext } from "@/features/auth/login-policy";
import { safeConfirmationNext } from "@/features/auth/confirmation-policy";
import { parseRecoveryFragment } from "@/features/auth/recovery-policy";
import { primaryNavigation } from "@/components/layout/navigation";
import { signupMockConfiguration } from "../../../scripts/lib/signup-mock-configuration.mjs";
import { recoveryMockConfiguration } from "../../../scripts/lib/recovery-mock-configuration.mjs";

// These reviewed-mode branches still use explicitly INERT mock policies only.
// Rendering a page cannot make an Auth request or establish hosted readiness.
const signup = JSON.parse(signupMockConfiguration);
const recovery = JSON.parse(recoveryMockConfiguration);
const network = vi.fn<typeof fetch>();
beforeEach(() => {
  vi.stubEnv("GHUMNE_SIGNUP_CONFIGURATION", undefined);
  vi.stubEnv("GHUMNE_RECOVERY_CONFIGURATION", undefined);
  vi.stubGlobal("fetch", network);
  network.mockRejectedValue(new Error("Offline test blocked outbound HTTP"));
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.resetAllMocks();
});
async function markup() {
  return renderToStaticMarkup(
    await LoginPage({ searchParams: Promise.resolve({}) }),
  );
}
describe("gate-aware Auth entry links", () => {
  it("links to held screens without claiming registration or recovery is enabled", async () => {
    const html = await markup();
    expect(html).toContain('href="/forgot-password"');
    expect(html).toContain('href="/signup"');
    expect(html).toContain("New accounts cannot be created yet.");
    expect(html).toContain("No recovery email can be requested yet.");
    expect(network).not.toHaveBeenCalled();
  });
  it.each(["mock", "reviewed"])(
    "derives %s availability on the server without serializing policy",
    async (status) => {
      vi.stubEnv(
        "GHUMNE_SIGNUP_CONFIGURATION",
        JSON.stringify({ ...signup, status }),
      );
      vi.stubEnv(
        "GHUMNE_RECOVERY_CONFIGURATION",
        JSON.stringify({ ...recovery, status }),
      );
      const html = await markup();
      expect(html).toContain(
        status === "mock"
          ? "No account will be created."
          : "Email confirmation is required when creating an account.",
      );
      expect(html).toContain(
        status === "mock"
          ? "No email will be sent or password changed."
          : "Request a recovery link to choose a new password.",
      );
      for (const value of [
        "passwordPolicy",
        "requiredCharacters",
        "GHUMNE_SIGNUP_CONFIGURATION",
        "GHUMNE_RECOVERY_CONFIGURATION",
      ])
        expect(html).not.toContain(value);
      expect(network).not.toHaveBeenCalled();
    },
  );
  it("does not describe password reset as ready when only reviewed mail configuration exists", async () => {
    vi.stubEnv(
      "GHUMNE_RECOVERY_CONFIGURATION",
      JSON.stringify({ ...recovery, status: "reviewed", passwordPolicy: null }),
    );
    const html = await markup();
    expect(html).toContain(
      "Recovery email requests are available. Password reset is still being prepared.",
    );
    expect(html).toContain("New accounts cannot be created yet.");
    expect(network).not.toHaveBeenCalled();
  });
  it("fails closed for malformed or foreign-project configuration", async () => {
    vi.stubEnv("GHUMNE_SIGNUP_CONFIGURATION", "{invalid");
    vi.stubEnv(
      "GHUMNE_RECOVERY_CONFIGURATION",
      JSON.stringify({ ...recovery, projectRef: "another-project" }),
    );
    const html = await markup();
    expect(html).toContain("New accounts cannot be created yet.");
    expect(html).toContain("No recovery email can be requested yet.");
    expect(network).not.toHaveBeenCalled();
  });
  it("keeps account navigation separate from both return allowlists", () => {
    expect(
      primaryNavigation.filter((item) => item.href === "/account"),
    ).toEqual([{ href: "/account", label: "Account" }]);
    expect(
      primaryNavigation.some((item) =>
        /^\/(?:admin|agency)(?:\/|$)/.test(item.href),
      ),
    ).toBe(false);
    for (const destination of [
      "/account",
      "//evil.example",
      "https://evil.example",
      "/packages?next=/account",
    ]) {
      expect(safeLoginNext(destination)).toBeNull();
      expect(safeConfirmationNext(destination)).toBeNull();
    }
    for (const destination of ["/", "/packages"]) {
      expect(safeLoginNext(destination)).toBe(destination);
      expect(safeConfirmationNext(destination)).toBe(destination);
    }
  });
  it("proposes only the canonical recovery fragment, without query credentials or tracking", () => {
    const template = readFileSync(
      "supabase/auth-api/templates/reset-password.html",
      "utf8",
    );
    const inert = "INERT_TEMPLATE_" + "a".repeat(50);
    const link = template
      .match(/href="([^"]+)"/)![1]!
      .replaceAll("&amp;", "&")
      .replace("{{ .TokenHash }}", inert);
    const url = new URL(link);
    expect(url.origin).toBe("https://ghumnenp.vercel.app");
    expect(url.pathname).toBe("/reset-password");
    expect(url.search).toBe("");
    expect(parseRecoveryFragment(url.hash)).toEqual({
      token_hash: inert,
      type: "recovery",
    });
    for (const forbidden of [
      ".ConfirmationURL",
      ".RedirectTo",
      ".Email",
      "<img",
      "<script",
      "access_token",
      "refresh_token",
    ])
      expect(template).not.toContain(forbidden);
    expect(template).toContain("PROPOSAL ONLY");
    expect(network).not.toHaveBeenCalled();
  });
});
