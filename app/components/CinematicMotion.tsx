"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const revealGroups = [
  ".skill-grid",
  ".education-list",
  ".certificate-grid",
  ".organization-detail-list",
  ".organization-activity-grid",
  ".project-gallery-grid",
  ".detail-facts",
  ".project-metrics",
];

export default function CinematicMotion() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const context = gsap.context(() => {
      const headings = gsap.utils.toArray<HTMLElement>(
        ".section-heading .section-title, .about-statement h2, .detail-hero h1, .detail-section-heading h2, .contact-section h2"
      );

      headings.forEach((heading) => {
        gsap.fromTo(
          heading,
          { y: 38, opacity: 0, filter: "blur(7px)" },
          {
            y: 0,
            opacity: 1,
            filter: "blur(0px)",
            duration: 1.05,
            ease: "power3.out",
            scrollTrigger: {
              trigger: heading,
              start: "top 88%",
              once: true,
            },
          }
        );
      });

      revealGroups.forEach((selector) => {
        gsap.utils.toArray<HTMLElement>(selector).forEach((group) => {
          const items = Array.from(group.children).filter(
            (item): item is HTMLElement => item instanceof HTMLElement
          );
          if (!items.length) return;

          gsap.fromTo(
            items,
            { y: 34, opacity: 0, filter: "blur(4px)" },
            {
              y: 0,
              opacity: 1,
              filter: "blur(0px)",
              duration: 0.85,
              stagger: 0.09,
              ease: "power3.out",
              scrollTrigger: {
                trigger: group,
                start: "top 86%",
                once: true,
              },
            }
          );
        });
      });

      gsap.utils
        .toArray<HTMLElement>(".project-gallery-image, .organization-document-image, .timeline-document-image")
        .forEach((frame) => {
          gsap.fromTo(
            frame,
            { clipPath: "inset(8% 0 8% 0)", y: 18 },
            {
              clipPath: "inset(0% 0 0% 0)",
              y: 0,
              duration: 1,
              ease: "power3.out",
              scrollTrigger: {
                trigger: frame,
                start: "top 92%",
                once: true,
              },
            }
          );
        });
    });

    const refresh = window.setTimeout(() => ScrollTrigger.refresh(), 120);
    return () => {
      window.clearTimeout(refresh);
      context.revert();
    };
  }, [pathname]);

  return null;
}
