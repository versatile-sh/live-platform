import type { ReactNode } from "react";

import { SiteHead } from "./SiteHead";

/** The frame of a page on its own: the header and the main landmark. A bare shell is the landmark alone, which the call fills. */
export function Shell({ children, bare = false }: { children: ReactNode; bare?: boolean }) {
  if (bare) {
    return (
      <main id="main" tabIndex={-1} className="flex min-h-dvh flex-col lg:h-dvh">
        {children}
      </main>
    );
  }
  return (
    <>
      <SiteHead />
      <main id="main" tabIndex={-1}>
        {children}
      </main>
    </>
  );
}
