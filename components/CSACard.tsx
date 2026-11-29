import Link from "next/link";

export default function CSACard() {
  return (
    <Link
      href="/csa"
      className="group relative block h-[520px] w-full overflow-hidden rounded-lg text-white shadow-card transition hover:translate-x-1"
      style={{ background: "linear-gradient(180deg, #1c2b3a 0%, #294b3f 60%, #3f6b4d 100%)" }}
    >
      <div
        className="absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "radial-gradient(circle at 30% 20%, rgba(255,255,255,.8) 1px, transparent 1.4px), radial-gradient(circle at 70% 45%, rgba(255,255,255,.6) 1px, transparent 1.4px), radial-gradient(circle at 45% 70%, rgba(255,255,255,.5) 1px, transparent 1.4px)",
          backgroundSize: "90px 90px, 130px 130px, 70px 70px",
        }}
      />
      <div className="absolute inset-x-0 top-5 text-center text-xs tracking-[0.4em] text-white/80">CSA</div>
      <div className="absolute left-1/2 top-14 -translate-x-1/2" style={{ writingMode: "vertical-rl" }}>
        <div className="text-[30px] font-semibold tracking-[0.35em]">份 额 农 园</div>
      </div>
      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-black/25 px-4 py-3 text-xs">
        <span>查看全部份额农园</span>
        <span className="transition group-hover:translate-x-1">→</span>
      </div>
    </Link>
  );
}
