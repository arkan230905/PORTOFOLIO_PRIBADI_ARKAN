"use client";

import { useState } from "react";
import Image from "next/image";
import {
  ArrowUpRight,
  Github,
  FileText,
  Linkedin,
  Mail,
  MapPin,
  Menu,
  MoveUpRight,
  Phone,
  X,
} from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";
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
const LINKEDIN_URL = "https://www.linkedin.com/in/muhammad-arkan-abiyyu-60992129a/";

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
  objectPosition?: "center" | "center top";
};

function OrganizationDocuments({ items }: { items: readonly OrganizationDocumentItem[] }) {
  return (
    <div className="timeline-documents">
      {items.map((item) => (
        <figure className="timeline-document" key={item.image}>
          <div className="timeline-document-image">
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
          <div className="hero-main">
            <div className="hero-title-wrap">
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
                linkedinUrl={LINKEDIN_URL}
                skills={HERO_SKILLS}
                photoUrl="/docs/images/arkan-id-photo.jpeg"
              />
            </div>
          </div>
          <div className="hero-bottom">
            <p className="hero-intro">Lulusan Sistem Informasi Akuntansi yang berfokus pada pengembangan web, proses bisnis, dan transformasi digital.</p>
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
              <span className="timeline-date">MAGANGHUB · BATCH 2</span>
              <div>
                <h3>Business Process Improvement &amp; Internal Auditor</h3>
                <p className="timeline-org">PT Amanah Mulia Niaga</p>
                <ul className="timeline-highlights">
                  <li>Menyusun SOP perusahaan untuk membantu menstandarkan pelaksanaan proses kerja.</li>
                  <li>Memantau kelancaran proses bisnis dan mengidentifikasi kendala yang menghambat kegiatan operasional.</li>
                  <li>Membantu menindaklanjuti penyelesaian kendala agar proses bisnis tetap berjalan lancar.</li>
                </ul>
              </div>
              <span className="timeline-type">MAGANG</span>
            </Reveal>
            <Reveal className="timeline-item">
              <span className="timeline-date">SEP 2025 — JUN 2026</span>
              <div>
                <h3>Web Developer Intern</h3>
                <p className="timeline-org">Center of Excellence Economics of Advanced Digital Technology (CoE EADT) · Telkom University</p>
                <ul className="timeline-highlights">
                  <li>Memegang tanggung jawab pengembangan SIMCOST dari analisis kebutuhan dan perancangan arsitektur hingga coding modul utama dan pengujian. Aplikasi berbasis Laravel dan MySQL ini mendukung pengelolaan biaya produksi dan HPP untuk sektor manufaktur dan UMKM.</li>
                  <li>Membangun modul Biaya Bahan Baku (BBB), termasuk input biaya per produk, konversi otomatis kg/gram/liter/ml, dan perhitungan harga rata-rata berdasarkan histori pembelian.</li>
                  <li>Mengembangkan modul Biaya Tenaga Kerja Langsung (BTKL) dengan master data pegawai, tarif per jam berdasarkan jabatan, dan kalkulasi biaya tenaga kerja otomatis.</li>
                  <li>Merancang modul Biaya Overhead Produksi (BOP) dengan pengelolaan anggaran, pemantauan aktual terhadap anggaran, dan peringatan saat terjadi kelebihan anggaran.</li>
                  <li>Mengembangkan fitur Harga Pokok Produksi (HPP), meliputi dasbor real-time, kalkulasi otomatis HPP = BBB + BTKL + BOP, dan analisis margin keuntungan per produk.</li>
                  <li>Membangun transaksi produksi untuk memperbarui stok dari barang dalam proses (WIP) menjadi barang jadi, serta transaksi pembayaran beban dengan pembentukan jurnal akuntansi otomatis.</li>
                  <li>Menerapkan metodologi Waterfall, pemodelan UML, dan pengujian kotak hitam (Black Box Testing) untuk memeriksa kesesuaian sistem dengan kebutuhan operasional.</li>
                  <li>Mengembangkan 11 modul Admin/Pemilik BISTARA (Bisnis Nusantara), mencakup produk, kasir, pengiriman, pengeluaran kas, dan laporan keuangan; mempresentasikan aplikasi kepada Desa Karangpakuan, Sumedang.</li>
                  <li>Berpartisipasi dalam pengabdian masyarakat berbasis teknologi melalui pelatihan media pembelajaran digital di SMKN 1 Garut dan pelatihan digitalisasi UMKM di SMKN 11 Bandung.</li>
                </ul>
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
                <Link
                  className="certificate-document"
                  href={`/certificates/${certificate.slug}`}
                  aria-label={`Lihat dokumentasi sertifikat ${certificate.title}`}
                >
                  <FileText size={13} />
                  <span>Lihat sertifikat</span>
                  <ArrowUpRight size={13} />
                </Link>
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
              <a href={LINKEDIN_URL} target="_blank" rel="noreferrer"><Linkedin size={15} /> LINKEDIN <ArrowUpRight size={13} /></a>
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
