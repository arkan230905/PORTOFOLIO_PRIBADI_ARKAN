import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import PortfolioDetailShell from "../../components/PortfolioDetailShell";
import projects from "../../data/projects";

type ProjectPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);
  if (!project) return {};

  return {
    title: `${project.title} — Dokumentasi Proyek | Muhammad Arkan Abiyyu`,
    description: project.description,
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const projectIndex = projects.findIndex((item) => item.slug === slug);
  const project = projects[projectIndex];
  if (!project) notFound();

  const nextProject = projects[(projectIndex + 1) % projects.length];

  return (
    <PortfolioDetailShell
      eyebrow={`${project.number} / ${project.type}`}
      title={project.title}
      intro={project.description}
    >
      <section className="detail-facts" aria-label="Informasi proyek">
        <div className="detail-fact">
          <span>PERAN</span>
          <strong>{project.role}</strong>
        </div>
        <div className="detail-fact">
          <span>MITRA / KONTEKS</span>
          <strong>{project.context}</strong>
        </div>
        {"period" in project && project.period && (
          <div className="detail-fact">
            <span>PERIODE</span>
            <strong>{project.period}</strong>
          </div>
        )}
      </section>

      <section className="project-metrics" aria-label="Sorotan proyek">
        {project.metrics.map((metric) => (
          <div className="project-metric" key={metric.label}>
            <strong>{metric.value}</strong>
            <span>{metric.label}</span>
          </div>
        ))}
      </section>

      <section className="detail-content-section">
        <div className="detail-section-heading">
          <p className="eyebrow"><span className="eyebrow-dot" /> RUANG LINGKUP</p>
          <h2>Peran dan <em>kontribusi.</em></h2>
        </div>
        <ul className="detail-highlights">
          {project.highlights.map((highlight, index) => (
            <li key={highlight}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <p>{highlight}</p>
            </li>
          ))}
        </ul>
        <div className="detail-tags" aria-label="Teknologi dan bidang">
          {project.tags.map((tag) => <span key={tag}>{tag}</span>)}
        </div>
      </section>

      <section className="detail-gallery-section">
        <div className="detail-section-heading">
          <p className="eyebrow"><span className="eyebrow-dot" /> PILIHAN VISUAL</p>
          <h2>Proses dan <em>dampak.</em></h2>
          <p className="detail-gallery-intro">
            Tangkapan layar aplikasi, prototipe, dan dokumentasi kegiatan yang menunjukkan
            proses kerja proyek {project.title}.
          </p>
        </div>
        <div className="project-gallery-grid">
          {project.gallery.map((visual, index) => (
            <figure className="project-gallery-card" key={visual.image}>
              <a
                className="project-gallery-image"
                href={visual.image}
                target="_blank"
                rel="noreferrer"
                aria-label={`Perbesar: ${visual.caption}`}
              >
                <Image
                  src={visual.image}
                  alt={visual.alt}
                  fill
                  unoptimized
                  sizes="(max-width: 700px) 100vw, 50vw"
                  style={{ objectFit: visual.fit }}
                />
                <span className="project-gallery-expand" aria-hidden="true">↗</span>
              </a>
              <figcaption>
                <span>{String(index + 1).padStart(2, "0")} / {String(project.gallery.length).padStart(2, "0")}</span>
                <div>
                  <strong>{visual.caption}</strong>
                  <p>{visual.description}</p>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <nav className="detail-page-navigation" aria-label="Navigasi proyek">
        <Link href="/#projects">← KEMBALI KE SEMUA PROYEK</Link>
        <Link href={`/projects/${nextProject.slug}`}>
          PROYEK BERIKUTNYA · {nextProject.title} <span aria-hidden="true">↗</span>
        </Link>
      </nav>
    </PortfolioDetailShell>
  );
}
