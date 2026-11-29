import Link from "next/link";

const TONES = {
  green: "bg-[#EAF3EE] text-[#2F7D4F]",
  amber: "bg-[#fdf3e5] text-[#E08A2E]",
  red: "bg-[#fdecea] text-[#c0392b]",
  slate: "bg-[#F1F5F9] text-[#475569]",
} as const;

export default function StatusPanel({
  icon,
  title,
  desc,
  tone = "green",
  primary,
  secondary,
  children,
}: {
  icon: string;
  title: string;
  desc: string;
  tone?: keyof typeof TONES;
  primary?: { href: string; label: string };
  secondary?: { href: string; label: string };
  children?: React.ReactNode;
}) {
  return (
    <div className="eco-card px-6 py-12 text-center">
      <div className={"mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full text-2xl " + TONES[tone]}>{icon}</div>
      <h1 className="text-2xl font-semibold text-[#23272E]">{title}</h1>
      <p className="mx-auto mt-2 max-w-[520px] text-sm leading-6 text-[#5F6672]">{desc}</p>
      {primary || secondary ? (
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {primary ? <Link href={primary.href} className="eco-btn eco-btn-primary">{primary.label}</Link> : null}
          {secondary ? <Link href={secondary.href} className="eco-btn eco-btn-ghost">{secondary.label}</Link> : null}
        </div>
      ) : null}
      {children}
    </div>
  );
}
