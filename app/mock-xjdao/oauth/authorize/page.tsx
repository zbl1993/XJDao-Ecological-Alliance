import { readDb } from "@/lib/db";

export const dynamic = "force-dynamic";

const SCOPE_DESC: Record<string, string> = {
  identity: "读取你的联盟身份标识（sub）",
  profile: "读取昵称与头像信息",
  "posts:write": "代表你发布公开帖子（联盟活动同步）",
};

export default async function AuthorizePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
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
    <div className="rounded-xl border border-[#e2e8f0] bg-white p-8 shadow-sm">
      <div className="mb-6 flex items-start justify-between">
        <div>
          <div className="text-xs text-[#64748b]">乡建DAO · 第三方应用授权</div>
          <h1 className="mt-1 text-2xl font-semibold text-[#0f172a]">生态联盟（演示） 请求访问你的账号</h1>
          <p className="mt-2 text-sm text-[#475569]">这是 mock 授权页，行为与真实 OAuth 授权页一致：选择账号 → 同意 / 拒绝。</p>
        </div>
        <span className="rounded bg-[#fef3c7] px-2 py-1 text-[11px] text-[#92400e]">模拟环境</span>
      </div>

      <div className="rounded-lg bg-[#f8fafc] p-4 text-sm text-[#334155]">
        <div className="flex justify-between gap-4"><span className="text-[#64748b]">应用名</span><span>生态联盟（演示）</span></div>
        <div className="mt-1 flex justify-between gap-4"><span className="text-[#64748b]">client_id</span><span className="font-mono text-xs">{clientId}</span></div>
        <div className="mt-1 flex justify-between gap-4"><span className="text-[#64748b]">回调地址</span><span className="break-all text-right font-mono text-xs">{redirectUri || "（缺失）"}</span></div>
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
            <div key={s} className="flex items-start gap-2 rounded border border-[#e2e8f0] px-3 py-2">
              <span className="mt-0.5 text-[#2F7D4F]">✓</span>
              <div>
                <div className="font-mono text-xs text-[#0f172a]">{s}</div>
                <div className="text-xs text-[#64748b]">{SCOPE_DESC[s] ?? "自定义权限"}</div>
              </div>
            </div>
          ))}
        </div>

        <h2 className="mb-2 mt-5 text-sm font-semibold text-[#0f172a]">选择测试账号</h2>
        <div className="space-y-2">
          {db.mock.users.map((u) => (
            <label key={u.sub} className="flex cursor-pointer items-center gap-3 rounded border border-[#e2e8f0] px-3 py-2 hover:border-[#2F7D4F]">
              <input type="radio" name="sub" value={u.sub} defaultChecked={u.sub === "aaron"} />
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EAF3EE] text-xs font-semibold text-[#2F7D4F]">
                {u.name.slice(0, 1)}
              </span>
              <span>
                <span className="block text-sm text-[#0f172a]">{u.name}</span>
                <span className="block text-xs text-[#64748b]">{u.handle} · sub: {u.sub}</span>
              </span>
            </label>
          ))}
        </div>

        <div className="mt-6 flex gap-3">
          <button type="submit" name="decision" value="approve" className="flex-1 rounded bg-[#2F7D4F] py-2.5 text-sm font-medium text-white hover:bg-[#266742]">
            同意授权
          </button>
          <button type="submit" name="decision" value="deny" className="flex-1 rounded border border-[#cbd5e1] py-2.5 text-sm text-[#475569] hover:border-[#ef4444] hover:text-[#ef4444]">
            拒绝
          </button>
        </div>
      </form>

      <p className="mt-4 text-[11px] leading-5 text-[#94a3b8]">
        本页为演示用 mock：授权成功后由应用服务端用 PKCE 校验换码，再调用 userinfo 获取 sub / handle。令牌只保存在应用服务端。
      </p>
    </div>
  );
}
