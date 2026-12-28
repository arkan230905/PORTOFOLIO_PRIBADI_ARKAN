"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { PointerEvent } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import projects, { type Project } from "../data/projects";

gsap.registerPlugin(ScrollTrigger);

export default function ProjectShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startScroll: number;
    dragging: boolean;
  } | null>(null);
  const draggedRef = useRef(false);
  const pendingScrollOffsetRef = useRef(0);
  const [isDragging, setIsDragging] = useState(false);
  const [projectOrder, setProjectOrder] = useState<Project[]>(() => [...projects]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const cards = gsap.utils.toArray<HTMLElement>(
        ".project-card:not([aria-hidden='true'])",
        section
      );
      gsap.fromTo(
        cards,
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          stagger: 0.1,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: { trigger: section, start: "top 82%", once: true },
        }
      );
    });

    return () => mm.revert();
  }, []);

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    const offset = pendingScrollOffsetRef.current;
    if (!viewport || offset === 0) return;

    pendingScrollOffsetRef.current = 0;
    viewport.scrollLeft += offset;
  }, [projectOrder]);

  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let isInteracting = false;
    let resumeTimer: number | undefined;

    const handleScroll = () => {
      const firstCard = track.firstElementChild as HTMLElement | null;
      const nextCard = track.children.item(1) as HTMLElement | null;
      const step = firstCard && nextCard
        ? nextCard.getBoundingClientRect().left - firstCard.getBoundingClientRect().left
        : 0;
      if (step <= 0) return;

      const effectiveScrollLeft = viewport.scrollLeft + pendingScrollOffsetRef.current;
      const rotations = Math.floor(effectiveScrollLeft / step);
      if (rotations <= 0) return;

      const offset = rotations * step;
      pendingScrollOffsetRef.current -= offset;
      if (dragRef.current) dragRef.current.startScroll -= offset;
      setProjectOrder((current) => {
        const rotation = rotations % current.length;
        return [...current.slice(rotation), ...current.slice(0, rotation)];
      });
    };

    const pauseWhileInteracting = () => {
      isInteracting = true;
      if (resumeTimer !== undefined) {
        window.clearTimeout(resumeTimer);
        resumeTimer = undefined;
      }
    };

    const resumeAfterIdle = () => {
      isInteracting = true;
      if (resumeTimer !== undefined) window.clearTimeout(resumeTimer);
      resumeTimer = window.setTimeout(() => {
        isInteracting = viewport.contains(document.activeElement);
        resumeTimer = undefined;
      }, 1400);
    };

    const handleFocusOut = (event: FocusEvent) => {
      if (event.relatedTarget instanceof Node && viewport.contains(event.relatedTarget)) return;
      resumeAfterIdle();
    };

    viewport.addEventListener("scroll", handleScroll, { passive: true });
    viewport.addEventListener("pointerdown", pauseWhileInteracting);
    window.addEventListener("pointerup", resumeAfterIdle);
    window.addEventListener("pointercancel", resumeAfterIdle);
    viewport.addEventListener("wheel", resumeAfterIdle, { passive: true });
    viewport.addEventListener("touchstart", pauseWhileInteracting, { passive: true });
    viewport.addEventListener("touchend", resumeAfterIdle, { passive: true });
    viewport.addEventListener("touchcancel", resumeAfterIdle, { passive: true });
    viewport.addEventListener("keydown", resumeAfterIdle);
    viewport.addEventListener("focusin", pauseWhileInteracting);
    viewport.addEventListener("focusout", handleFocusOut);
    const autoScroll = window.setInterval(() => {
      const bounds = viewport.getBoundingClientRect();
      const isVisible = bounds.bottom > 0 && bounds.top < window.innerHeight;
      if (isVisible && !document.hidden && !isInteracting && !dragRef.current) {
        viewport.scrollLeft += 0.9;
      }
    }, 50);

    return () => {
      window.clearInterval(autoScroll);
      if (resumeTimer !== undefined) window.clearTimeout(resumeTimer);
      viewport.removeEventListener("scroll", handleScroll);\n      viewport.removeEventListener("pointerdown", pauseWhileInteracting);
      window.removeEventListener("pointerup", resumeAfterIdle);
      window.removeEventListener("pointercancel", resumeAfterIdle);
      viewport.removeEventListener("wheel", resumeAfterIdle);
      viewport.removeEventListener("touchstart", pauseWhileInteracting);
      viewport.removeEventListener("touchend", resumeAfterIdle);
      viewport.removeEventListener("touchcancel", resumeAfterIdle);
      viewport.removeEventListener("keydown", resumeAfterIdle);
      viewport.removeEventListener("focusin", pauseWhileInteracting);
      viewport.removeEventListener("focusout", handleFocusOut);
    };
  }, []);

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startScroll: event.currentTarget.scrollLeft,
      dragging: false,
    };
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const distance = event.clientX - drag.startX;
    let targetScroll = drag.startScroll - distance;

    if (!drag.dragging && Math.abs(distance) > 4) {
      drag.dragging = true;
      draggedRef.current = true;
      setIsDragging(true);
      event.currentTarget.setPointerCapture(event.pointerId);
    }

    if (drag.dragging) {
      event.preventDefault();
      const track = trackRef.current;
      if (targetScroll < 0 && track) {
        const firstCard = track.firstElementChild as HTMLElement | null;
        const nextCard = track.children.item(1) as HTMLElement | null;
        const step = firstCard && nextCard
          ? nextCard.getBoundingClientRect().left - firstCard.getBoundingClientRect().left
          : 0;
        if (step > 0) {
          const rotations = Math.ceil(-targetScroll / step);
          drag.startScroll += rotations * step;
          targetScroll += rotations * step;
          setProjectOrder((current) => {
            const rotation = rotations % current.length;
            return [...current.slice(-rotation), ...current.slice(0, -rotation)];
          });
        }
      }
      event.currentTarget.scrollLeft = targetScroll;
    }
  };

  const handlePointerEnd = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    if (drag.dragging && event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    dragRef.current = null;
    setIsDragging(false);
    if (draggedRef.current) {
      window.setTimeout(() => {
        draggedRef.current = false;
      }, 0);
    }
  };

  return (
    <section className="projects-section section-pad" id="projects" ref={sectionRef}>
      <div className="section-heading">
        <div>
          <p className="eyebrow"><span className="eyebrow-dot" /> 03 / PROYEK UNGGULAN</p>
          <h2 className="section-title">Gagasan menjadi <em>dampak.</em></h2>
        </div>
        <p className="section-aside">Empat proyek di bidang sistem bisnis, manufaktur, desain, dan pembelajaran digital.</p>
      </div>

      <div
        className={`projects-viewport${isDragging ? " is-dragging" : ""}`}
        ref={viewportRef}
        role="region"
        aria-label="Korsel proyek pilihan. Geser atau seret untuk melihat proyek lainnya."
        tabIndex={0}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onClickCapture={(event) => {
          if (draggedRef.current) {
            event.preventDefault();
            event.stopPropagation();
            draggedRef.current = false;
          }
        }}
      >
        <div className="projects-track" ref={trackRef}>
          {projectOrder.map((project) => <ProjectCard key={project.slug} project={project} />)}
        </div>
      </div>

      <div className="projects-foot">
        <span>GESER ATAU SERET UNTUK MENJELAJAH</span>
        <span>BERGERAK OTOMATIS SAAT DIAM ↗</span>
      </div>
    </section>
  );
}

function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="project-card">
      <div className="project-visual">
        <Image
          className="project-cover"
          src={project.coverImage}
          alt={project.coverAlt}
          fill
          sizes="(max-width: 700px) 86vw, (max-width: 1452px) 42vw, 610px"
          unoptimized
        />
        <div className="visual-topline">
          <span>MUHAMMAD ARKAN ABIYYU / KARYA PILIHAN</span>
          <span>{project.number} — 04</span>
        </div>
        <span className="visual-index">{project.number} / 04</span>
      </div>
      <div className="project-info">
        <div>
          <p className="project-type">{project.type}</p>
          <h3>{project.title}</h3>
          <p className="project-description">{project.description}</p>
          <div className="project-context">
            <strong>{project.role}</strong>
            <span>{project.context}</span>
            {"period" in project && <span>{project.period}</span>}
          </div>
          <ul className="project-highlights">
            {project.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
          </ul>
          <div className="tag-list">{project.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
        </div>
        <a
          href={`/projects/${project.slug}`}
          className="project-link"
          aria-label={`Lihat halaman dokumentasi ${project.title}`}
          title={`Dokumentasi ${project.title}`}
        >
          <ArrowUpRight size={22} />
        </a>
      </div>
    </article>
  );
}
