"use client";

import { useState, useSyncExternalStore } from "react";
import Image from "next/image";
import {
  ArrowUpRight,
  Asterisk,
  Github,
  FileText,
  Mail,
  MapPin,
  Menu,
  MoveUpRight,
  Phone,
  X,
} from "lucide-react";
import { motion } from "framer-motion";
import Reveal from "./components/Reveal";
import ProjectShowcase from "./components/ProjectShowcase";
import Lanyard3D from "./components/Lanyard3D";
import certificates from "./data/certificates";
import { organizationActivities, organizationRoles } from "./data/organization";

const navItems = [
  ["Tentang", "#about"],
  ["Keahlian", "#expertise"],
  ["Proyek", "#projects"],
  ["Kerja", "#experience"],
  ["Organisasi", "#organization"],
  ["Pendidikan", "#education"],
  ["Kontak", "#contact"],
];
const HERO_SKILLS = ["BPI", "Internal Audit", "SOP"];

const skills = [
  {
    number: "01",
    title: "Teknis",
    items: ["Laravel", "PHP", "MySQL", "HTML / CSS", "JavaScript", "Figma · UI/UX", "UML", "ERD", "SAP · ERP fundamentals"],
  },
  {
    number: "02",
    title: "Bisnis & Akuntansi",
    items: ["Biaya produksi & HPP", "Analisis proses bisnis", "Akuntansi dasar"],
  },
  {
    number: "03",
    title: "Keterampilan Interpersonal",
    items: ["Kepemimpinan", "Negosiasi", "Manajemen proyek", "Koordinasi tim", "Presentasi"],
  },
  {
    number: "04",
    title: "Bahasa",
    items: ["Bahasa Indonesia · Penutur asli", "Bahasa Inggris · Dasar–menengah"],
  },
];

const education = [
  {
    period: "2023 — 2026",
    institution: "Telkom University",
    program: "D3 Sistem Informasi Akuntansi",
    result: "Lulus · Cum Laude · IPK 3,64",
  },
  {
    period: "2020 — 2023",
    institution: "SMA Negeri 1 Batanghari",
    program: "Jurusan Ilmu Pengetahuan Sosial (IPS)",
    result: "Nilai akhir 89",
  },
];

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
    <div className="timeline-documents">
      {items.map((item) => (
        <figure className="timeline-document" key={item.image}>
          <div
            className="timeline-document-image"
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

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <header className="site-header">
        <a className="brand" href="#top" aria-label="Ke beranda">MA<span>.</span></a>
        <div className="header-center"><span className="status-pulse" /> KOTA BEKASI, JAWA BARAT · INDONESIA</div>
        <nav className="desktop-nav" aria-label="Navigasi utama">
          {navItems.map(([label, href]) => <a key={label} href={href}>{label}</a>)}
        </nav>
        <button
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X /> : <Menu />}
        </button>
      </header>

      {menuOpen && (
        <motion.nav className="mobile-menu" aria-label="Navigasi seluler" initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}>
          {navItems.map(([label, href], i) => (
            <a key={label} href={href} onClick={() => setMenuOpen(false)}>
              <span>0{i + 1}</span>{label}<MoveUpRight />
            </a>
          ))}
        </motion.nav>
      )}

      <main id="top">
        <section className="hero section-pad">
          <div className="hero-meta">
            <span>PENGEMBANG WEB · DUKUNGAN PROSES BISNIS &amp; ERP · DESAIN UI/UX</span>
            <span><HeaderTime /></span>
          </div>
          <div className="hero-main">
            <div className="hero-title-wrap">
              <p className="hero-kicker"><Asterisk size={17} /> MERANCANG SISTEM DIGITAL YANG BERMANFAAT</p>
              <h1 className="hero-title">
                <span className="hero-line"><span>Muhammad</span></span>
                <span className="hero-line hero-line-second"><em>Arkan</em></span>
                <span className="hero-line hero-line-third"><span>Abiyyu<span className="hero-period">.</span></span></span>
              </h1>
            </div>
            <div className="hero-lanyard-wrap">
              <Lanyard3D
                className="hero-lanyard"
                style={{ height: "100%", minHeight: 0 }}
                name="Muhammad Arkan Abiyyu"
                role="Business Process Improvement"
                skills={HERO_SKILLS}
              />
            </div>
          </div>
          <div className="hero-bottom">
            <p className="hero-intro">Lulusan Sistem Informasi Akuntansi yang berfokus pada pengembangan web, proses bisnis, dan transformasi digital.</p>
            <div className="hero-coordinate">
              <span>WAKTU SETEMPAT</span>
              <LocalTime />
              <span>KOTA BEKASI / JAWA BARAT</span>
            </div>
          </div>
        </section>

        <section className="ticker" aria-label="Bidang keahlian">
          <div className="ticker-track">
            {Array.from({ length: 8 }).map((_, i) => (
              <div className="ticker-group" key={i} aria-hidden={i > 0}>
                <span>PENGEMBANGAN WEB</span><i>✳</i><span>SISTEM BISNIS</span><i>✳</i><span>AKUNTANSI &amp; HPP</span><i>✳</i><span>DESAIN UI/UX</span><i>✳</i>
              </div>
            ))}
          </div>
        </section>

        <section className="about-section section-pad" id="about">
          <Reveal>
            <p className="eyebrow"><span className="eyebrow-dot" /> 01 / TENTANG SAYA</p>
          </Reveal>
          <div className="about-grid">
            <Reveal className="about-statement">
              <h2>Menghubungkan kebutuhan bisnis dengan solusi digital yang <em>bermanfaat.</em></h2>
            </Reveal>
            <Reveal className="about-copy" delay={0.12}>
              <p className="large-copy">Saya Muhammad Arkan Abiyyu, lulusan D3 Sistem Informasi Akuntansi Telkom University dengan predikat Cum Laude dan IPK 3,64.</p>
              <p>Saya tertarik pada sistem informasi bisnis dan transformasi digital. Berpengalaman menganalisis kebutuhan, merancang, dan mengembangkan aplikasi web berbasis Laravel dan MySQL untuk proses bisnis manufaktur dan UMKM. Saya juga memiliki pemahaman akuntansi dan proses bisnis, sertifikasi SAP01 (Ikhtisar SAP) dan Sertifikat Profesional Dukungan TI Google, pengalaman desain UI/UX dalam POMN 2024, serta pengalaman kepemimpinan organisasi.</p>
              <a href="#contact" className="text-link">HUBUNGI SAYA <ArrowUpRight size={16} /></a>
            </Reveal>
          </div>
          <div className="about-bottom">
            <div className="about-stat"><strong>3,64</strong><span>IPK · CUM LAUDE</span></div>
            <div className="about-stat"><strong>04</strong><span>PROYEK SISTEM &amp; DESAIN PILIHAN</span></div>
            <div className="about-stat"><strong>47</strong><span>RESPONDEN EVALUASI SIMCOST</span></div>
            <div className="about-stat"><strong>{String(certificates.length).padStart(2, "0")}</strong><span>SERTIFIKAT</span></div>
          </div>
        </section>

        <section className="expertise-section section-pad" id="expertise">
          <div className="section-heading">
            <div><p className="eyebrow"><span className="eyebrow-dot" /> 02 / KEAHLIAN</p><h2 className="section-title">Bekal yang <em>terarah.</em></h2></div>
            <p className="section-aside">Landasan teknis, pemahaman bisnis, dan kemampuan berkolaborasi.</p>
          </div>
          <div className="skill-grid">
            {skills.map((group) => (
              <Reveal className="skill-card" key={group.number}>
                <span className="skill-number">{group.number}</span>
                <h3>{group.title}</h3>
                <ul>{group.items.map((item) => <li key={item}>{item}</li>)}</ul>
              </Reveal>
            ))}
          </div>
        </section>

        <ProjectShowcase />

        <section className="experience-section section-pad" id="experience">
          <div className="section-heading">
            <div><p className="eyebrow"><span className="eyebrow-dot" /> 04 / PENGALAMAN KERJA</p><h2 className="section-title">Berkarya di ranah <em>digital.</em></h2></div>
            <p className="section-aside">Pengalaman magang dalam pengembangan web, perbaikan proses bisnis, dan audit internal.</p>
          </div>
          <div className="timeline">
            <Reveal className="timeline-item">
              <span className="timeline-date">BATCH 2</span>
              <div>
                <h3>Business Process Improvement &amp; Internal Auditor</h3>
                <p className="timeline-org">PT Amanah Mulia Niaga · MagangHub Batch 2</p>
                <p>Menyusun SOP perusahaan, memastikan proses bisnis berjalan lancar, serta mengidentifikasi dan membantu menyelesaikan kendala dalam proses bisnis.</p>
              </div>
              <span className="timeline-type">MAGANG</span>
            </Reveal>
            <Reveal className="timeline-item">
              <span className="timeline-date">SEP 2025 — JUN 2026</span>
              <div>
                <h3>Peserta Magang Pengembang Web</h3>
                <p className="timeline-org">Center of Excellence Economics of Advanced Digital Technology (CoE EADT) · Telkom University</p>
                <p>Menganalisis kebutuhan, merancang, dan mengembangkan aplikasi web untuk proses bisnis manufaktur dan UMKM, termasuk SIMCOST dan BISTARA.</p>
              </div>
              <span className="timeline-type">MAGANG</span>
            </Reveal>
          </div>
        </section>

        <section className="experience-section section-pad" id="organization">
          <div className="section-heading">
            <div><p className="eyebrow"><span className="eyebrow-dot" /> 05 / PENGALAMAN ORGANISASI</p><h2 className="section-title">Bertumbuh bersama <em>tim.</em></h2></div>
            <div className="section-aside">
              <p>Kepemimpinan, koordinasi, negosiasi, dan kolaborasi dalam kegiatan mahasiswa.</p>
              <a className="organization-detail-link" href="/organization">LIHAT SEMUA PERAN <ArrowUpRight size={13} /></a>
            </div>
          </div>
          <div className="timeline">
            {organizationRoles.map((role) => (
              <Reveal className="timeline-item" key={role.title}>
                <span className="timeline-date">{role.period}</span>
                <div>
                  <h3>{role.title}</h3>
                  <p className="timeline-org">{role.organization}</p>
                  <p>{role.description}</p>
                  <OrganizationDocuments items={role.documentation} />
                </div>
                <span className="timeline-type">{role.type}</span>
              </Reveal>
            ))}
            {organizationActivities.map((activity) => (
              <Reveal className="timeline-item" key={activity.title}>
                <span className="timeline-date">{activity.period}</span>
                <div>
                  <h3>{activity.title}</h3>
                  <p className="timeline-org">{activity.organization}</p>
                  <p>{activity.description}</p>
                  <OrganizationDocuments items={activity.documentation} />
                </div>
                <span className="timeline-type">{activity.type}</span>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="credentials-section section-pad" id="education">
          <div className="section-heading">
            <div><p className="eyebrow"><span className="eyebrow-dot" /> 06 / PENDIDIKAN &amp; SERTIFIKASI</p><h2 className="section-title">Berangkat dari <em>pembelajaran.</em></h2></div>
            <p className="section-aside">Pendidikan formal dan sertifikasi di bidang teknologi, kepemimpinan, dan desain digital.</p>
          </div>

          <div className="education-list">
            {education.map((item) => (
              <Reveal className="education-card" key={item.institution}>
                <span className="education-period">{item.period}</span>
                <div>
                  <h3>{item.institution}</h3>
                  <p>{item.program}</p>
                </div>
                <span className="education-result">{item.result}</span>
              </Reveal>
            ))}
          </div>

          <div className="certificate-heading">
            <p className="eyebrow"><span className="eyebrow-dot" /> SERTIFIKAT &amp; PROGRAM</p>
            <span>{String(certificates.length).padStart(2, "0")} SERTIFIKAT</span>
          </div>
          <div className="certificate-grid">
            {certificates.map((certificate, index) => (
              <Reveal className="certificate-card" key={certificate.title}>
                <span className="certificate-number">
                  {String(index + 1).padStart(2, "0")} / {String(certificates.length).padStart(2, "0")}
                </span>
                <h3>{certificate.title}</h3>
                <p>{certificate.issuer}</p>
                {certificate.date && <time>{certificate.date}</time>}
                <a
                  className="certificate-document"
                  href={`/certificates/${certificate.slug}`}
                  aria-label={`Lihat dokumentasi sertifikat ${certificate.title}`}
                >
                  <FileText size={13} />
                  <span>Lihat sertifikat</span>
                  <ArrowUpRight size={13} />
                </a>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="contact-section section-pad" id="contact">
          <div className="contact-top">
            <p className="eyebrow"><span className="eyebrow-dot" /> 07 / KONTAK</p>
            <span className="contact-index">MUHAMMAD ARKAN ABIYYU</span>
          </div>
          <h2>Mari wujudkan<br /><em>gagasan.</em></h2>
          <a className="contact-email" href="mailto:arkan230905@gmail.com">arkan230905@gmail.com <ArrowUpRight size={23} /></a>
          <div className="contact-bottom">
            <p>Terbuka untuk berdiskusi tentang pengembangan web, sistem bisnis, dan proyek digital.</p>
            <div className="contact-details">
              <a href="tel:+62895619859193"><Phone size={15} /> 0895 6198 59193</a>
              <span><MapPin size={15} /> Kota Bekasi, Jawa Barat</span>
              <a href="https://github.com/arkan230905" target="_blank" rel="noreferrer"><Github size={15} /> GITHUB <ArrowUpRight size={13} /></a>
              <a href="mailto:arkan230905@gmail.com"><Mail size={15} /> SUREL <ArrowUpRight size={13} /></a>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <a className="brand" href="#top">MA<span>.</span></a>
        <span>PENGEMBANG WEB · DUKUNGAN PROSES BISNIS &amp; ERP · DESAIN UI/UX</span>
        <span>© 2026 MUHAMMAD ARKAN ABIYYU</span>
        <a href="#top" className="back-top">KEMBALI KE ATAS ↑</a>
      </footer>
    </>
  );
}

const localTimeFormatter = new Intl.DateTimeFormat("id-ID", {
  timeZone: "Asia/Jakarta",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});
const localTimeListeners = new Set<() => void>();
let localTime = "";
let localTimeInterval: number | undefined;

function updateLocalTime() {
  const nextTime = localTimeFormatter.format(new Date());
  if (nextTime === localTime) return;
  localTime = nextTime;
  localTimeListeners.forEach((listener) => listener());
}

function subscribeToLocalTime(listener: () => void) {
  if (localTimeInterval === undefined) {
    updateLocalTime();
    localTimeInterval = window.setInterval(updateLocalTime, 1000);
  }
  localTimeListeners.add(listener);

  return () => {
    localTimeListeners.delete(listener);
    if (localTimeListeners.size === 0 && localTimeInterval !== undefined) {
      window.clearInterval(localTimeInterval);
      localTimeInterval = undefined;
    }
  };
}

function useLocalTime() {
  return useSyncExternalStore(subscribeToLocalTime, () => localTime, () => "");
}

function LocalTime() {
  const time = useLocalTime();
  return <strong>{time ? `${time} WIB` : "WIB"}</strong>;
}

function HeaderTime() {
  const time = useLocalTime();
  return <time>{time ? `${time} WIB` : "WIB"}</time>;
}
