"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const scrollRevealSelectors = [
  ".section-heading",
  ".about-stat",
  ".project-card",
  ".contact-email",
  ".contact-bottom",
  ".detail-facts",
  ".project-metrics",
  ".detail-highlights li",
  ".project-gallery-card",
  ".certificate-detail-figure",
  ".certificate-detail-meta > div",
  ".organization-detail-card",
  ".organization-activity-card",
];

const imageRevealSelectors = [
  ".project-gallery-image",
  ".organization-document-image",
  ".timeline-document-image",
  ".project-visual",
  ".certificate-detail-figure img",
];

export default function CinematicMotion() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const context = gsap.context(() => {
      // Hero entrance: a clear opening sequence rather than a static first screen.
      const hero = document.querySelector(".hero");
      if (hero) {
        const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
        intro
          .fromTo(".hero-kicker", { y: 22, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7 })
          .fromTo(".hero-line", { yPercent: 115, rotate: 2, autoAlpha: 0 }, {
            yPercent: 0,
            rotate: 0,
            autoAlpha: 1,
            duration: 1.05,
            stagger: 0.13,
          }, "-=0.35")
          .fromTo(".hero-intro", { y: 24, autoAlpha: 0 }, {
            y: 0,
            autoAlpha: 1,
            duration: 0.8,
          }, "-=0.45")
          .fromTo(".hero-lanyard-wrap", { y: 32, scale: 0.96, autoAlpha: 0 }, {
            y: 0,
            scale: 1,
            autoAlpha: 1,
            duration: 1,
          }, "-=0.75");
      }

      // Section titles and major content blocks enter as they reach the viewport.
      const headings = gsap.utils.toArray<HTMLElement>(
        ".section-heading .section-title, .about-statement h2, .detail-hero h1, .detail-section-heading h2, .contact-section h2"
      );
      headings.forEach((element) => {
        gsap.fromTo(element,
          { y: 48, autoAlpha: 0, filter: "blur(8px)" },
          {
            y: 0,
            autoAlpha: 1,
            filter: "blur(0px)",
            duration: 1.05,
            ease: "power3.out",
            scrollTrigger: {
              trigger: element,
              start: "top 88%",
              once: true,
              invalidateOnRefresh: true,
            },
          }
        );
      });

      scrollRevealSelectors.forEach((selector) => {
        gsap.utils.toArray<HTMLElement>(selector).forEach((element) => {
          // Avoid animating a parent and its already animated descendants twice.
          if (element.closest(".hero") || element.matches(".section-heading .section-title")) return;
          gsap.fromTo(element,
            { y: 42, autoAlpha: 0, filter: "blur(5px)" },
            {
              y: 0,
              autoAlpha: 1,
              filter: "blur(0px)",
              duration: 0.9,
              ease: "power3.out",
              scrollTrigger: {
                trigger: element,
                start: "top 90%",
                once: true,
                invalidateOnRefresh: true,
              },
            }
          );
        });
      });

      imageRevealSelectors.forEach((selector) => {
        gsap.utils.toArray<HTMLElement>(selector).forEach((frame) => {
          gsap.fromTo(frame,
            { clipPath: "inset(10% 0 10% 0)", y: 22, scale: 0.985 },
            {
              clipPath: "inset(0% 0 0% 0)",
              y: 0,
              scale: 1,
              duration: 1.15,
              ease: "power3.out",
              scrollTrigger: {
                trigger: frame,
                start: "top 94%",
                once: true,
                invalidateOnRefresh: true,
              },
            }
          );
        });
      });
    });

    const refresh = () => ScrollTrigger.refresh();
    const refreshTimer = window.setTimeout(refresh, 250);
    window.addEventListener("load", refresh);
    document.fonts?.ready.then(refresh).catch(() => undefined);

    return () => {
      window.clearTimeout(refreshTimer);
      window.removeEventListener("load", refresh);
      context.revert();
    };
  }, [pathname]);

  return null;
}
