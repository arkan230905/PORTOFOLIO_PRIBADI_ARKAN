import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import PortfolioDetailShell from "../components/PortfolioDetailShell";
import { organizationActivities, organizationRoles } from "../data/organization";

type OrganizationDocumentItem = {
  image: string;
  alt: string;
  title: string;
  description: string;
  fit: "contain" | "cover";
  aspectRatio?: "1 / 1" | "4 / 3";
  objectPosition?: "center" | "center top";
};

function OrganizationDocuments({ items }: { items: readonly OrganizationDocumentItem[] }) {
  return (
    <div className="organization-document-grid">
      {items.map((item) => (
        <figure className="organization-document" key={item.image}>
          <div
            className="organization-document-image"
            style={{ aspectRatio: item.aspectRatio ?? "4 / 3" }}
          >
            <Image
              src={item.image}
              alt={item.alt}
              fill
              unoptimized
              sizes="(max-width: 700px) 50vw, 25vw"
              style={{ objectFit: item.fit, objectPosition: item.objectPosition ?? "center" }}
            />
          </div>
          <figcaption>
            <strong>{item.title}</strong>
            <p>{item.description}</p>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

export default function OrganizationPage() {
  return (
    <PortfolioDetailShell
      eyebrow="PENGALAMAN ORGANISASI"
      title="Kepemimpinan & kolaborasi."
      intro="Peran, kontribusi, dan dokumentasi kegiatan organisasi yang membentuk cara saya bekerja bersama tim."
    >
      <section className="organization-detail-section">
        <h2 className="eyebrow"><span className="eyebrow-dot" /> PERAN &amp; KONTRIBUSI</h2>
        <div className="organization-detail-list">
          {organizationRoles.map((role) => (
            <article className="organization-role-card" key={role.title}>
              <div className="organization-role-meta">
                <span>{role.period}</span>
                <span className="timeline-type">{role.type}</span>
              </div>
              <h3>{role.title}</h3>
              <p className="timeline-org">{role.organization}</p>
              <p className="organization-role-description">{role.description}</p>
              <OrganizationDocuments items={role.documentation} />
            </article>
          ))}
        </div>
      </section>

      <section className="organization-detail-section">
        <h2 className="eyebrow"><span className="eyebrow-dot" /> KEPANITIAAN &amp; KEGIATAN</h2>
        <div className="organization-activity-grid">
          {organizationActivities.map((activity) => (
            <article className="organization-activity-card" key={activity.title}>
              <div className="organization-role-meta">
                <span>{activity.period}</span>
                <span className="timeline-type">{activity.type}</span>
              </div>
              <h3>{activity.title}</h3>
              <p className="timeline-org">{activity.organization}</p>
              <p className="organization-role-description">{activity.description}</p>
              <OrganizationDocuments items={activity.documentation} />
            </article>
          ))}
        </div>
      </section>

      <nav className="detail-page-navigation">
        <Link href="/#organization"><ArrowLeft size={14} /> KEMBALI KE PENGALAMAN</Link>
        <Link href="/#certificates">SERTIFIKAT <ArrowUpRight size={14} /></Link>
      </nav>
    </PortfolioDetailShell>
  );
}
