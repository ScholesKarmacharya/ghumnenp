import type { ReactNode } from "react";

import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader />
      <noscript>
        <p className="home-container py-4 text-sm text-primary">
          Enable JavaScript for interactive planning and private local drafts.
          No form has been submitted. Some page content requires JavaScript to
          finish loading.
        </p>
      </noscript>
      <div className="min-h-svh flex-1">{children}</div>
      <SiteFooter />
    </div>
  );
}
