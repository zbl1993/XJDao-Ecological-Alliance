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
      <div className="relative mb-5 overflow-hidden rounded-2xl bg-gradient-to-br from-[#2F7D4F] to-[#6f9a5f] px-8 py-7 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{ backgroundImage: "radial-gradient(circle at 85% 15%, rgba(255,255,255,0.55) 0, rgba(255,255,255,0) 42%), repeating-linear-gradient(135deg, rgba(255,255,255,0.07) 0 2px, transparent 2px 22px)" }}
        />
        <div className="relative">
          <div className="text-xs tracking-widest text-white/70">生态联盟 · 规则与协议</div>
          <h1 className="mt-1 text-[32px] font-semibold">{doc.title}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full bg-white/20 px-2.5 py-0.5">版本 {doc.version}</span>
            <span className="rounded-full bg-white/20 px-2.5 py-0.5">更新于 {doc.updatedAt}</span>
            <span className="rounded-full bg-white/15 px-2.5 py-0.5">演示文本 · 上线前须律师复核</span>
          </div>
        </div>
      </div>

      <div className="flex items-start gap-6">
        <article className="eco-card min-w-0 flex-1 px-8 py-7">
          <p className="rounded-xl bg-[#FBF8F2] px-4 py-3 text-sm leading-7 text-[#5F6672]">{doc.intro}</p>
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
