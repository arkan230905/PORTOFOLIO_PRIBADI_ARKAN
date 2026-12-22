import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import PortfolioDetailShell from "../../components/PortfolioDetailShell";
import certificates from "../../data/certificates";

type CertificatePageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return certificates.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: CertificatePageProps): Promise<Metadata> {
  const { slug } = await params;
  const certificate = certificates.find((item) => item.slug === slug);
  if (!certificate) return {};

  return {
    title: `${certificate.title} — Sertifikat | Muhammad Arkan Abiyyu`,
    description: certificate.description,
  };
}

export default async function CertificatePage({ params }: CertificatePageProps) {
  const { slug } = await params;
  const certificateIndex = certificates.findIndex((item) => item.slug === slug);
  const certificate = certificates[certificateIndex];
  if (!certificate) notFound();

  const nextCertificate = certificates[(certificateIndex + 1) % certificates.length];

  return (
    <PortfolioDetailShell
      eyebrow={`SERTIFIKAT ${String(certificateIndex + 1).padStart(2, "0")} / ${String(certificates.length).padStart(2, "0")}`}
      title={certificate.title}
      intro={certificate.description}
    >
      <section className="certificate-detail">
        <figure className="certificate-detail-figure">
          <a
            href={certificate.image}
            target="_blank"
            rel="noreferrer"
            aria-label={`Perbesar dokumen ${certificate.title}`}
          >
            <Image
              src={certificate.image}
              alt={`Dokumentasi asli ${certificate.title}`}
              width={certificate.imageWidth}
              height={certificate.imageHeight}
              loading="eager"
              unoptimized
              sizes="(max-width: 700px) 100vw, 55vw"
            />
          </a>
          <figcaption>
            <strong>Dokumen sertifikat</strong>
            <p>{certificate.documentCaption}</p>
          </figcaption>
        </figure>
        <aside className="certificate-detail-meta">
          <p className="eyebrow"><span className="eyebrow-dot" /> RINCIAN SERTIFIKAT</p>
          <div>
            <span>PENERBIT / PENYELENGGARA</span>
            <strong>{certificate.issuer}</strong>
          </div>
          <div>
            <span>TANGGAL</span>
            <strong>{certificate.date}</strong>
          </div>
          <Link href="/#education">← KEMBALI KE PENDIDIKAN &amp; SERTIFIKASI</Link>
        </aside>
      </section>
      <nav className="detail-page-navigation" aria-label="Navigasi sertifikat">
        <Link href="/#education">← SEMUA SERTIFIKAT</Link>
        <Link href={`/certificates/${nextCertificate.slug}`}>
          SERTIFIKAT BERIKUTNYA <span aria-hidden="true">↗</span>
        </Link>
      </nav>
    </PortfolioDetailShell>
  );
}
