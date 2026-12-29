import Link from "next/link";
import HistoryBackLink from "./HistoryBackLink";

type PortfolioDetailShellProps = {
  title: string;
  intro: string;
  children: React.ReactNode;
};

export default function PortfolioDetailShell({
  title,
  intro,
  children,
}: PortfolioDetailShellProps) {
  return (
    <>
      <header className="detail-site-header">
        <Link className="brand" href="/" aria-label="Kembali ke beranda">
          MA<span>.</span>
        </Link>
        <HistoryBackLink className="detail-header-return" href="/#projects">
          KEMBALI KE PORTOFOLIO <span aria-hidden="true">↗</span>
        </HistoryBackLink>
      </header>
      <main className="detail-main">
        <section className="detail-hero">
          <h1>{title}</h1>
          <p>{intro}</p>
        </section>
        {children}
      </main>
      <footer className="detail-footer">
        <Link className="brand" href="/">MA<span>.</span></Link>
        <span>MUHAMMAD ARKAN ABIYYU · PORTOFOLIO</span>
        <HistoryBackLink href="/">KEMBALI KE BERANDA ↑</HistoryBackLink>
      </footer>
    </>
  );
}
