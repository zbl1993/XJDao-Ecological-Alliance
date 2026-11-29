import Link from "next/link";

export type SortLink = {
  label: string;
  href: string;
  active?: boolean;
  disabled?: boolean;
  title?: string;
};

export default function SortBar({
  links,
  note,
  explainHref,
}: {
  links: SortLink[];
  note?: string;
  explainHref?: string;
}) {
  return (
    <div className="eco-card mb-3 flex flex-wrap items-center gap-2 px-3 py-2 text-xs">
      <span className="text-[#767C85]">排序：</span>
      {links.map((link) =>
        link.disabled ? (
          <span key={link.label} title={link.title ?? "演示版暂未开放该排序"} className="cursor-not-allowed rounded bg-[#FBF8F2] px-2 py-1 text-[#767C85]">
            {link.label}
          </span>
        ) : (
          <Link
            key={link.label}
            href={link.href}
            title={link.title ?? (link.active ? "当前排序" : "切换排序")}
            className={
              "rounded px-2 py-1 " +
              (link.active ? "bg-[#2F7D4F] text-white" : "bg-[#FBF8F2] text-[#23272E] hover:bg-[#EAF3EE] hover:text-[#2F7D4F]")
            }
          >
            {link.label}
          </Link>
        ),
      )}
      {note ? <span className="ml-auto text-[#767C85]">{note}</span> : null}
      {explainHref ? (
        <Link href={explainHref} className="text-[#2F7D4F] hover:underline">
          为什么这么排序 ›
        </Link>
      ) : null}
    </div>
  );
}
