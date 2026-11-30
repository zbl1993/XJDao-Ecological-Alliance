import Link from "next/link";

export default function CSACard() {
  return (
    <Link href="/csa" className="home-csa group" aria-label="查看全部 CSA 份额农园">
      <span className="home-csa-label">CSA</span>
      <span className="home-csa-title">份额农园</span>
      <span className="home-csa-foot">
        <span className="home-csa-go">
          查看全部
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 12h15M13 5.5 19.5 12 13 18.5" />
          </svg>
        </span>
        <span>份额农园</span>
      </span>
    </Link>
  );
}
