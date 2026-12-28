import type { Metadata } from "next";
import "./globals.css";
import SmoothScroll from "./components/SmoothScroll";
import PageTransition from "./components/PageTransition";
import CinematicMotion from "./components/CinematicMotion";
import ScrollProgress from "./components/ScrollProgress";

export const metadata: Metadata = {
  title: "Muhammad Arkan Abiyyu — Pengembang Web & Sistem Bisnis",
  description:
    "Portofolio Muhammad Arkan Abiyyu, pengembang web dengan fokus pada proses bisnis, dukungan ERP, dan desain UI/UX.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body>
        <ScrollProgress />
        <SmoothScroll />
        <CinematicMotion />
        <PageTransition>{children}</PageTransition>
      </body>
    </html>
  );
}
