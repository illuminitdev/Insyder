"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Animates elements when they scroll into view.
 * When scrolling down, images and media cards rise smoothly from below with scale expansion ("comes from down into full size").
 * Automatically resets when the user scrolls back up above the element so it re-animates smoothly on the next downward scroll.
 */
export default function ScrollReveal() {
  const pathname = usePathname();

  useEffect(() => {
    // Ensure all hero frames, media containers, and images have reveal attributes
    document.querySelectorAll<HTMLElement>(".frame-wrap, .stage > .frame-wrap").forEach((el) => {
      if (!el.hasAttribute("data-reveal")) {
        el.setAttribute("data-reveal", "");
      }
      el.setAttribute("data-reveal-img", "");
    });

    document.querySelectorAll<HTMLElement>(".frow > div:not(.ftxt)").forEach((el) => {
      if (!el.hasAttribute("data-reveal")) {
        el.setAttribute("data-reveal", "");
      }
      el.setAttribute("data-reveal-img", "");
    });

    const els = document.querySelectorAll<HTMLElement>("[data-reveal], [data-reveal-img]");
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-in"));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
          } else if (e.boundingClientRect.top > window.innerHeight + 50) {
            // Element is now completely below the viewport (user scrolled back up)
            // Remove .is-in so it animates from down again when scrolled into view
            e.target.classList.remove("is-in");
          }
        }
      },
      { rootMargin: "0px 0px -30px 0px", threshold: 0.05 }
    );

    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);

  return null;
}
