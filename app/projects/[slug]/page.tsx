import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import HistoryBackLink from "../../components/HistoryBackLink";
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
      title={project.title}
      intro={project.description}
    >
      {(project.slug === "siacloud" || project.slug === "simcost" || project.slug === "bistara" || project.slug === "pomn-2024") && (
        <figure className="detail-project-cover">
          <Image
            src={project.coverImage}
            alt={project.coverAlt}
            fill
            unoptimized
            sizes="(max-width: 700px) 100vw, 86vw"
            style={{ objectFit: "cover" }}
          />
        </figure>
      )}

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
        <div className="project-gallery-groups">
          {project.gallerySections.map((gallerySection, sectionIndex) => (
            <section className="project-gallery-group" key={gallerySection.title}>
              <div className="detail-section-heading">
                <p className="eyebrow"><span className="eyebrow-dot" /> BAGIAN {String(sectionIndex + 1).padStart(2, "0")}</p>
                <h2>{gallerySection.title}</h2>
                <p className="detail-gallery-intro">{gallerySection.description}</p>
              </div>
              <div className="project-gallery-grid">
                {gallerySection.visuals.map((visual) => (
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
                      <div>
                        <strong>{visual.caption}</strong>
                        <p>{visual.description}</p>
                      </div>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </section>
          ))}
        </div>
      </section>

      <nav className="detail-page-navigation" aria-label="Navigasi proyek">
        <HistoryBackLink href="/#projects">← KEMBALI KE SEMUA PROYEK</HistoryBackLink>
        <Link href={`/projects/${nextProject.slug}`}>
          PROYEK BERIKUTNYA · {nextProject.title} <span aria-hidden="true">↗</span>
        </Link>
      </nav>
    </PortfolioDetailShell>
  );
}
