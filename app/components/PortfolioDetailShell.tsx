import Link from "next/link";

type PortfolioDetailShellProps = {
  eyebrow: string;
  title: string;
  intro: string;
  children: React.ReactNode;
};

export default function PortfolioDetailShell({
  eyebrow,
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
        <Link className="detail-header-return" href="/#projects">
          KEMBALI KE PORTOFOLIO <span aria-hidden="true">↗</span>
        </Link>
      </header>
      <main className="detail-main">
        <div className="detail-breadcrumb">
          <Link href="/">PORTOFOLIO</Link>
          <span aria-hidden="true">/</span>
          <span>{eyebrow}</span>
        </div>
        <section className="detail-hero">
          <p className="eyebrow"><span className="eyebrow-dot" /> {eyebrow}</p>
          <h1>{title}</h1>
          <p>{intro}</p>
        </section>
        {children}
      </main>
      <footer className="detail-footer">
        <Link className="brand" href="/">MA<span>.</span></Link>
        <span>MUHAMMAD ARKAN ABIYYU · PORTOFOLIO</span>
        <Link href="/">KEMBALI KE BERANDA ↑</Link>
      </footer>
    </>
  );
}
