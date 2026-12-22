const certificates = [
  {
    slug: "google-it-support",
    title: "Sertifikat Profesional Dukungan TI Google",
    issuer: "Google melalui Coursera",
    date: "10 November 2023",
    documentCaption: "Bukti penyelesaian lima kursus dukungan TI di Coursera.",
    description:
      "Program lima kursus untuk peran dukungan TI tingkat pemula, mencakup dasar dukungan teknis, jaringan komputer, sistem operasi, administrasi sistem, dan keamanan TI.",
    image: "/docs/images/certificate-google-it-support.jpg",
    imageWidth: 700,
    imageHeight: 555,
  },
  {
    slug: "pomn",
    title: "Program Ormawa Membangun Negeri (POMN)",
    issuer: "Kemendikbudristek · Ditjen Pendidikan Vokasi · HIMADISA Universitas Telkom",
    date: "20 Desember 2024",
    documentCaption: "Sertifikat program digitalisasi pencatatan BUMDes Sauyunan.",
    description:
      "Program digitalisasi pencatatan keuangan BUMDes pada pengelolaan air untuk membantu mengatasi masalah pembayaran dan meningkatkan pelayanan bagi masyarakat Desa Cihideung.",
    image: "/docs/images/certificate-pomn.jpg",
    imageWidth: 415,
    imageHeight: 560,
  },
  {
    slug: "sap01",
    title: "SAP01 – Ikhtisar SAP",
    issuer: "SAP University Partnership Program · Edugate (PT Harfan Tri Megah)",
    date: "20 Mei 2025",
    documentCaption: "Bukti penyelesaian kursus SAP01 – SAP Overview.",
    description:
      "Certificate of Accomplishment atas penyelesaian kursus SAP01 – SAP Overview melalui program kemitraan universitas SAP.",
    image: "/docs/images/certificate-sap01.jpg",
    imageWidth: 405,
    imageHeight: 550,
  },
  {
    slug: "huawei-talent",
    title: "Menjelajahi Dunia Cerdas 2030",
    issuer: "Huawei Talent",
    date: "5 Juni 2025",
    documentCaption: "Dokumen penyelesaian kursus Exploring the Intelligent World 2030.",
    description:
      "Sertifikat penyelesaian studi dan ujian kursus. Dokumen sumber menyatakan bahwa sertifikat ini bukan kelulusan ujian sertifikasi Huawei.",
    image: "/docs/images/certificate-huawei-talent.jpg",
    imageWidth: 410,
    imageHeight: 540,
  },
  {
    slug: "seminar-character",
    title: "Seminar Pengembangan Karakter",
    issuer: "HIMADISA · Telkom University",
    date: "13 Juli 2024",
    documentCaption: "Sertifikat peran sebagai Ketua Divisi Acara.",
    description:
      "Seminar “Menjadi Pemimpin yang Berkarakter dan Berpengaruh: Memaksimalkan Public Speaking untuk Kepemimpinan”.",
    image: "/docs/images/certificate-seminar-character.jpg",
    imageWidth: 775,
    imageHeight: 550,
  },
] as const;

export default certificates;
export type Certificate = (typeof certificates)[number];
