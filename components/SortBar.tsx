import Link from "next/link";

const OPTIONS = ["默认排序", "产品力 ↓", "距离 ↑", "价格", "联盟扶持"];

export default function SortBar({ note, explainHref }: { note?: string; explainHref?: string }) {
  return (
    <div className="eco-card mb-3 flex items-center gap-2 px-3 py-2 text-xs">
      <span className="text-[#767C85]">排序：</span>
      {OPTIONS.map((opt, i) => (
        <span
          key={opt}
          title={i === 0 ? "演示版只开放默认排序" : "演示版暂未开放该排序"}
          className={
            "rounded px-2 py-1 " +
            (i === 0 ? "bg-[#2F7D4F] text-white" : "cursor-not-allowed bg-[#FBF8F2] text-[#767C85]")
          }
        >
          {opt}
        </span>
      ))}
      {note ? <span className="ml-auto text-[#767C85]">{note}</span> : null}
      {explainHref ? (
        <Link href={explainHref} className="text-[#2F7D4F] hover:underline">为什么这么排序 ›</Link>
      ) : null}
    </div>
  );
}
