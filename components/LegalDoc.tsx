import Link from "next/link";
import type { LegalDoc } from "@/lib/legal-content";

export default function LegalDocView({ doc }: { doc: LegalDoc }) {
  return (
    <div className="mx-auto max-w-[1100px] px-6 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div className="text-xs text-[#767C85]">
          <Link href="/" className="hover:text-[#2F7D4F]">首页</Link>
          <span> / </span>
          <span className="text-[#23272E]">{doc.title}</span>
        </div>
        <Link href="/" className="eco-btn eco-btn-ghost !py-1 text-xs">返回首页</Link>
      </div>
      <div className="flex items-start gap-6">
        <article className="eco-card min-w-0 flex-1 px-8 py-7">
          <h1 className="text-[32px] font-semibold text-[#23272E]">{doc.title}</h1>
          <div className="mt-1 text-xs text-[#767C85]">
            版本 {doc.version} · 更新于 {doc.updatedAt} · 演示环境文本，正式上线前须经执业律师复核
          </div>
          <p className="mt-4 rounded-md bg-[#FBF8F2] px-4 py-3 text-sm leading-6 text-[#5F6672]">{doc.intro}</p>
          <div className="mt-6 space-y-6">
            {doc.sections.map((section) => (
              <section key={section.heading} id={section.id ?? section.heading}>
                <h2 className="mb-2 text-[20px] font-semibold text-[#23272E]">{section.heading}</h2>
                {section.paragraphs?.map((p) => (
                  <p key={p} className="mb-2 text-sm leading-7 text-[#5F6672]">{p}</p>
                ))}
                {section.bullets ? (
                  <ul className="list-disc space-y-1.5 pl-5 text-sm leading-7 text-[#5F6672]">
                    {section.bullets.map((b) => <li key={b}>{b}</li>)}
                  </ul>
                ) : null}
              </section>
            ))}
          </div>
        </article>
        <aside className="w-[220px] shrink-0">
          <div className="eco-card sticky top-4 p-4">
            <div className="mb-2 text-xs text-[#8C6A48]">本页目录</div>
            <div className="space-y-1 text-xs">
              {doc.sections.map((s) => (
                <a key={s.heading} href={"#" + (s.id ?? s.heading)} className="block truncate text-[#5F6672] hover:text-[#2F7D4F]">
                  {s.heading}
                </a>
              ))}
            </div>
            <div className="eco-divider my-3" />
            <div className="space-y-1 text-xs">
              <Link href="/legal/terms" className="block text-[#5F6672] hover:text-[#2F7D4F]">用户协议</Link>
              <Link href="/legal/privacy" className="block text-[#5F6672] hover:text-[#2F7D4F]">隐私政策</Link>
              <Link href="/legal/trade" className="block text-[#5F6672] hover:text-[#2F7D4F]">交易规则</Link>
              <Link href="/legal/rules" className="block text-[#5F6672] hover:text-[#2F7D4F]">社区与商户规范</Link>
              <Link href="/about" className="block text-[#5F6672] hover:text-[#2F7D4F]">关于联盟</Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
