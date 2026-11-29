import Link from "next/link";

const NAV = [
  { key: "cert", href: "/admin/cert", label: "资质审核", icon: "🪪" },
  { key: "orders", href: "/admin/orders", label: "订单发货", icon: "📦" },
  { key: "after-sales", href: "/admin/after-sales", label: "售后处理", icon: "🛟" },
  { key: "commission", href: "/admin/commission", label: "佣金台账", icon: "📊" },
];

export function AdminHeader({
  title,
  subtitle,
  active,
  operator,
  children,
}: {
  title: string;
  subtitle: string;
  active: string;
  operator?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="relative mb-5 overflow-hidden rounded-2xl bg-gradient-to-br from-[#1f2937] via-[#22392f] to-[#2F7D4F] px-7 py-6 text-white shadow-[0_16px_40px_rgba(31,41,55,0.22)]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{ backgroundImage: "radial-gradient(circle at 88% 12%, rgba(255,255,255,0.5) 0, rgba(255,255,255,0) 42%), repeating-linear-gradient(135deg, rgba(255,255,255,0.06) 0 2px, transparent 2px 22px)" }}
      />
      <div className="relative">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="text-xs tracking-widest text-white/60">联盟运营 · 演示后台</div>
            <h1 className="mt-1 text-[28px] font-semibold leading-tight">{title}</h1>
            <p className="mt-1 max-w-[760px] text-xs leading-6 text-white/70">{subtitle}</p>
          </div>
          {operator ? (
            <span className="rounded-full bg-white/15 px-3 py-1 text-xs text-white/85">操作人：{operator}</span>
          ) : null}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {NAV.map((item) => {
            const isActive = item.key === active;
            return (
              <Link
                key={item.key}
                href={item.href}
                className={
                  "rounded-lg px-3 py-1.5 text-xs transition " +
                  (isActive ? "bg-white font-semibold text-[#23272E]" : "bg-white/10 text-white/85 hover:bg-white/20")
                }
              >
                <span className="mr-1">{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
          <Link href="/me" className="rounded-lg px-3 py-1.5 text-xs text-white/70 transition hover:bg-white/10 hover:text-white">
            返回我的
          </Link>
        </div>
        {children}
      </div>
    </div>
  );
}

export function AdminStats({ items }: { items: { label: string; value: string | number; hint?: string; tone?: "green" | "amber" | "red" | "plain" }[] }) {
  const toneCls = {
    green: "text-[#2F7D4F]",
    amber: "text-[#E08A2E]",
    red: "text-[#c0392b]",
    plain: "text-[#23272E]",
  };
  return (
    <div className="mb-4 grid grid-cols-4 gap-3">
      {items.map((item) => (
        <div key={item.label} className="eco-card px-4 py-3">
          <div className="text-xs text-[#9a938a]">{item.label}</div>
          <div className={"mt-1 text-2xl font-semibold " + toneCls[item.tone ?? "plain"]}>{item.value}</div>
          {item.hint ? <div className="mt-0.5 text-[11px] text-[#b3ada1]">{item.hint}</div> : null}
        </div>
      ))}
    </div>
  );
}

export function AdminEmpty({ icon, title, desc }: { icon: string; title: string; desc: string }) {
  return (
    <div className="eco-card px-6 py-14 text-center">
      <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[#FBF8F2] text-2xl">{icon}</div>
      <div className="text-sm font-medium text-[#23272E]">{title}</div>
      <p className="mx-auto mt-1 max-w-[460px] text-xs leading-6 text-[#9a938a]">{desc}</p>
    </div>
  );
}
