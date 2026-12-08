import { readDb, ensureFresh } from "@/lib/db";
import BrandMark from "@/components/BrandMark";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "授权登录",
  description: "乡建DAO 第三方应用授权（模拟）。",
};

export const dynamic = "force-dynamic";

const SCOPE_DESC: Record<string, string> = {
  identity: "读取你的联盟身份标识（sub）",
  profile: "读取昵称与头像信息",
  "posts:write": "代表你发布公开帖子（联盟活动同步）",
};

const SCOPE_ICON: Record<string, string> = {
  identity: "🪪",
  profile: "👤",
  "posts:write": "✍️",
};

export default async function AuthorizePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await ensureFresh();
  const sp = await searchParams;
  const get = (key: string, fallback = ""): string => {
    const v = sp[key];
    if (Array.isArray(v)) return v[0] ?? fallback;
    return v ?? fallback;
  };

  const clientId = get("client_id", process.env.XJDAO_CLIENT_ID || "mock-client");
  const redirectUri = get("redirect_uri", process.env.XJDAO_REDIRECT_URI || "");
  const scope = get("scope", "identity profile posts:write");
  const state = get("state");
  const challenge = get("code_challenge");
  const method = get("code_challenge_method", "S256");
  const scopes = scope.split(/\s+/).filter(Boolean);
  const db = readDb();

  return (
    <div className="overflow-hidden rounded-2xl bg-white shadow-[0_24px_60px_rgba(15,23,42,0.18)]">
      <div className="flex items-center justify-between bg-[#0f172a] px-6 py-4 text-white">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15 text-sm font-semibold">乡</span>
          <div className="leading-tight">
            <div className="text-sm font-semibold">乡建DAO</div>
            <div className="text-[10px] text-white/60">账号授权中心</div>
          </div>
        </div>
        <span className="rounded-full bg-[#E08A2E]/20 px-2.5 py-1 text-[11px] text-[#f3c98b]">模拟环境 · 非真实站点</span>
      </div>

      <div className="p-7">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FBF8F2] p-[7px]">
            <BrandMark className="h-full w-full" />
          </span>
          <span className="text-lg text-[#cbd5e1]">⇄</span>
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0f172a] text-lg font-semibold text-white">乡</span>
          <div className="ml-2">
            <h1 className="text-xl font-semibold text-[#0f172a]">生态联盟（演示）<span className="ml-1.5 text-sm font-normal text-[#64748b]">请求访问你的乡建DAO 账号</span></h1>
            <p className="mt-0.5 text-xs text-[#64748b]">授权后，应用将获得下列权限；你可以随时在乡建DAO 侧撤销。</p>
          </div>
        </div>

        <div className="mt-5 rounded-xl bg-[#f8fafc] px-4 py-3 text-xs text-[#334155]">
          <div className="flex justify-between gap-4"><span className="text-[#64748b]">应用名</span><span className="font-medium">生态联盟（演示）</span></div>
          <div className="mt-1 flex justify-between gap-4"><span className="text-[#64748b]">client_id</span><span className="font-mono">{clientId}</span></div>
          <div className="mt-1 flex justify-between gap-4"><span className="text-[#64748b]">回调地址</span><span className="break-all text-right font-mono">{redirectUri || "（缺失）"}</span></div>
        </div>

        <form method="post" action="/mock-xjdao/oauth/approve" className="mt-6">
          <input type="hidden" name="client_id" value={clientId} />
          <input type="hidden" name="redirect_uri" value={redirectUri} />
          <input type="hidden" name="state" value={state} />
          <input type="hidden" name="scope" value={scope} />
          <input type="hidden" name="code_challenge" value={challenge} />
          <input type="hidden" name="code_challenge_method" value={method} />

          <h2 className="mb-2 text-sm font-semibold text-[#0f172a]">请求的权限</h2>
          <div className="space-y-2">
            {scopes.map((s) => (
              <div key={s} className="flex items-start gap-3 rounded-xl border border-[#e2e8f0] px-4 py-3 transition hover:border-[#cbd5e1]">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#f1f5f9] text-base">{SCOPE_ICON[s] ?? "🔐"}</span>
                <div className="min-w-0">
                  <div className="text-sm font-medium text-[#0f172a]">
                    {s === "identity" ? "身份标识" : s === "profile" ? "昵称与头像" : s === "posts:write" ? "发布公开帖子" : s}
                    <span className="ml-2 font-mono text-[11px] font-normal text-[#94a3b8]">{s}</span>
                  </div>
                  <div className="text-xs text-[#64748b]">{SCOPE_DESC[s] ?? "自定义权限"}</div>
                </div>
              </div>
            ))}
          </div>

          <h2 className="mb-2 mt-6 text-sm font-semibold text-[#0f172a]">选择测试账号</h2>
          <div className="space-y-2">
            {db.mock.users.map((u) => (
              <label key={u.sub} className="block cursor-pointer">
                <input type="radio" name="sub" value={u.sub} defaultChecked={u.sub === "aaron"} className="peer sr-only" />
                <span className="flex items-center gap-3 rounded-xl border border-[#e2e8f0] px-4 py-3 transition peer-checked:border-[#2F7D4F] peer-checked:bg-[#F3F8F4] peer-checked:ring-2 peer-checked:ring-[#2F7D4F]/20 hover:border-[#94a3b8]">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#2F7D4F] to-[#7fa568] text-sm font-semibold text-white">
                    {u.name.slice(0, 1)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-[#0f172a]">{u.name}</span>
                    <span className="block text-xs text-[#64748b]">{u.handle} · sub: {u.sub}</span>
                  </span>
                  <span className="hidden h-5 w-5 items-center justify-center rounded-full border border-[#cbd5e1] peer-checked:flex peer-checked:border-[#2F7D4F] peer-checked:bg-[#2F7D4F]">
                    <span className="h-1.5 w-1.5 rounded-full bg-white" />
                  </span>
                </span>
              </label>
            ))}
          </div>

          <div className="mt-6 flex gap-3">
            <button type="submit" name="decision" value="approve" className="flex-1 rounded-xl bg-[#2F7D4F] py-3 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(47,125,79,0.25)] transition hover:bg-[#266742]">
              同意授权
            </button>
            <button type="submit" name="decision" value="deny" className="flex-1 rounded-xl border border-[#e2e8f0] py-3 text-sm font-medium text-[#64748b] transition hover:border-[#ef4444] hover:text-[#ef4444]">
              拒绝
            </button>
          </div>
        </form>

        <p className="mt-4 text-[11px] leading-5 text-[#94a3b8]">
          本页为演示用 mock：授权成功后由应用服务端用 PKCE 校验换码，再调用 userinfo 获取 sub / handle。令牌只保存在应用服务端，不下发浏览器。
        </p>
      </div>
    </div>
  );
}
