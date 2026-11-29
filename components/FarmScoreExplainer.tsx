import Link from "next/link";
import type { Farm } from "@/lib/types";

const CREDIT_VALUE: Record<string, number> = { A: 1, B: 0.8, C: 0.6, D: 0.4 };

export default function FarmScoreExplainer({ farm }: { farm: Farm }) {
  const credit = CREDIT_VALUE[farm.creditRating] ?? 0.6;
  const review = Math.min(1, Math.max(0, (farm.reviewScoreOnline * 0.7 + farm.reviewScoreOffline * 0.3) / 5));
  const score =
    0.35 * farm.socialContribution +
    0.25 * credit +
    0.25 * farm.productPower +
    0.15 * review;

  const rows = [
    { name: "社会贡献度", value: farm.socialContribution, weight: 0.35, source: "联盟台账 + 合作社申报（季度）" },
    { name: "联盟信用评级", value: credit, weight: 0.25, source: farm.creditRating + " 级（规则引擎 + 信用委员会，季度）" },
    { name: "产品力", value: farm.productPower, weight: 0.25, source: "转化率/复购率/好评率/退货率（周）" },
    { name: "好评率", value: review, weight: 0.15, source: "线上 70% + 线下抽检 30%（日）" },
  ];

  return (
    <details className="eco-card mt-4 p-4">
      <summary className="cursor-pointer text-sm font-semibold text-[#23272E]">
        为什么这家农场排在这里？<span className="ml-2 text-xs font-normal text-[#767C85]">（联盟默认分 {score.toFixed(3)} · 点击展开五因子）</span>
      </summary>
      <div className="mt-3 space-y-1 text-sm">
        {rows.map((row) => (
          <div key={row.name} className="flex flex-wrap items-center justify-between gap-2 border-b border-[#f5f0e6] py-1 last:border-b-0">
            <span className="text-[#23272E]">{row.name}</span>
            <span className="text-xs text-[#767C85]">{row.source}</span>
            <span className="font-mono text-xs text-[#2F7D4F]">值 {row.value.toFixed(2)} × 权重 {row.weight.toFixed(2)}</span>
          </div>
        ))}
        <div className="pt-2 text-xs leading-5 text-[#5F6672]">
          农场默认分 = 0.35×社会贡献度 + 0.25×联盟信用评级 + 0.25×产品力 + 0.15×好评率。
          用户切换产品力/距离/价格排序时，默认分只作为并列时的次序。
        </div>
        <div className="text-xs text-[#5F6672]">
          服务质量、产品力等五个因子的完整定义与数据来源见
          <Link href="/legal/rules#metrics" className="mx-1 text-[#2F7D4F] hover:underline">《社区与商户规范 · 指标说明》</Link>。
        </div>
      </div>
    </details>
  );
}
