"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

// GoatCounter's count.js counts the page a visitor lands on. Next.js moves
// between pages without a reload, so later pages are counted here.

type GoatCounter = { count?: (vars: { path: string; title?: string }) => void };

export function GoatCounterRoutes() {
  const pathname = usePathname();
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false; // the landing page: count.js counts it on load
      return;
    }
    // wait a tick so document.title is the new page's
    const t = window.setTimeout(() => {
      const gc = (window as unknown as { goatcounter?: GoatCounter }).goatcounter;
      gc?.count?.({ path: pathname, title: document.title });
    }, 50);
    return () => window.clearTimeout(t);
  }, [pathname]);

  return null;
}
