# 乡建DAO 真实连接：接入报告与复用手册

> 测试时间：2026-11-30 09:19 – 11:38（Asia/Shanghai）
> 目标：把 `XJDAO_MODE=mock` 切到真实 `https://xjdao.net`，用公网 HTTPS 隧道解决回调地址，跑通 D1 登录 / D2 稻米支付 / D3 发帖。

## 一、结论

| 项 | 结果 | 依据 |
| --- | --- | --- |
| 配置契约自检 | ✅ 15/15（填了 `PUBLIC_SITE_URL` 时）；首发纯文本时 14 PASS + 1 BLOCKED（**按设计**，见下） | `scripts/verify-real.mjs` |
| **D1 真实登录** | ✅ **通过** | 真实账号 `zbltest.web5.xjdao.net`，scope `identity profile posts:write` |
| **D3 真实发帖** | ✅ **通过** | 真实 uri / cid / postUrl，重复调用命中缓存 |
| **D2 真实支付** | ⏸ **未完成（外部限制）** | 建单与收银台校验通过，但无法完成真实扣款，见第四节 |
| 支付成功链路（stub） | ✅ **11/11 PASS** | `scripts/verify-rice-stub.mjs`，不涉真实扣款 |
| 演示线回归 | ✅ 7/7 PASS、`tsc --noEmit` 0 error | `scripts/verify-demo.mjs`（3000） |

## 二、证据

### D1 登录（11:32:58）

```text
handle  zbltest.web5.xjdao.net
sub     3n3hkdfmadd7h
scopes  identity, profile, posts:write
token   有效期 15 分钟（xjdao 侧策略），过期需重新授权
```

### D3 发帖（11:34）

```text
正文    冬储菜预订开始：联盟联合云南 5 家试点农场开启冬储菜预订，大白菜、土豆、萝卜等
        耐储品种按周配送，11 月 30 日前预订可优先排产。
uri     at://did:plc:nwvqxqcydufgny2zurhz2uvo/app.bsky.feed.post/3n3isednnss7h
cid     bafyreif4pjm2jqgzgl5wj2yzbor7szpfh7ezeksxenm2mjcklz3xijqsv4
postUrl https://xjdao.net/posts?uri=at%3A%2F%2Fdid%3Aplc%3Anwvqxqcydufgny2zurhz2uvo%2Fapp.bsky.feed.post%2F3n3isednnss7h
```

`postUrl` 返回 HTTP 200；再次调用发布接口返回 `cached: true`，`publishRecords` 仍为 1 条（幂等，没有重复发帖）。

### 自检 15 项（`verify-real.mjs`）

覆盖：配置解析、`mode=real`、本地实例健康、隧道 HTTPS 与穿透、回调地址规范、
xjdao 可达、token 端点契约、userinfo 未授权拦截、authorize 跳转参数（client_id / redirect_uri / PKCE / state）、
客户端凭证、客户端认证（伪造 code → `invalid_grant`）、稻米通道、发帖 scope、隧道浏览器直达。

> 第 14 项检查的是 `PUBLIC_SITE_URL`（发帖时带 article 链接用）。首发帖子刻意走了纯文本
> —— 站点还没有 `/activity` 页面，带上会在公开帖里挂一个 404 链接 —— 所以该项显示 BLOCKED 而不是 PASS。
> 填回公网地址后该项即 PASS。

## 三、D2 为什么停在收银台

已经做到的：

- 真实建单 2 笔（`ord_ff48…`、`ord_0fc214…`），`amount="1"`、运费 0，收银台 URL 的 origin 与 `/point-checkout/` 前缀校验通过
- 直接调 `POST /v1/payment-intents`：**201**，`amount="1"`，`point_id` 与配置一致

没能做到的（都不是代码问题）：

1. **付款人不能是订单的收款账号**（官方指南第 1 节硬约束）。收款应用是用 `zbltest` 注册的，用它自己付款会被拒。
2. **第二个账号与测试环境不互通**，无法作为付款人。
3. **`point-demo` 的 10 DEMO 用不上**：DEMO 与稻米是两种独立资产，我们登记的收款积分是稻米。

因此改用本地 stub 网关覆盖「支付成功之后」的链路，见第五节。

## 四、复现步骤

```powershell
$node = "C:\Users\zbl_1993\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\node\bin\node.exe"
cd D:\WorkSpace\生态联盟

# 1) 起隧道（自动挑 provider：cloudflared 不可用时回落 pinggy；会把地址回填 .qa/env/real.env）
& $node scripts\real-tunnel.mjs --port 3005 --apply

# 2) 起真实实例（生产构建，独立数据 db.real.json；改了代码用 --rebuild）
& $node scripts\run-real.mjs --port 3005

# 3) 自检（0 全过 / 1 有失败 / 2 只剩待填凭证）
& $node scripts\verify-real.mjs --port 3005

# 4) 登录后验证（用库里已登录的会话，不需要浏览器）
& $node scripts\real-check.mjs --me
& $node scripts\real-check.mjs --publish a1
& $node scripts\real-check.mjs --order p_test_1rice 1
& $node scripts\real-check.mjs --order-status ord_xxx
```

隧道地址每次重启都会变，**必须同步改 xjdao 后台两处**：

| 位置 | 值 |
| --- | --- |
| OAuth 应用 · HTTPS 回调地址 | `https://<隧道>/api/auth/xjdao/callback` |
| 收款应用 · HTTPS 返回地址 | `https://<隧道>/rice/return` |

## 五、用 stub 覆盖支付成功链路

```powershell
# 1) 起 stub 网关（实现官方 POST/GET /v1/payment-intents + 控制面）
& $node scripts\stub-rice.mjs --port 19500

# 2) 另起一个指向 stub 的实例（独立数据 db.stub.json，不污染真实测试库）
& $node scripts\run-real.mjs --port 3006 `
  --set RICE_API_BASE_URL=http://127.0.0.1:19500 `
  --set RICE_CHECKOUT_ORIGIN=http://127.0.0.1:19500 `
  --set RICE_PAYMENT_KEY=stub-key --set RICE_POINT_ID=stub-point-rice `
  --set DB_FILE=db.stub.json

# 3) 11 项链路验证
& $node scripts\verify-rice-stub.mjs --app 3006 --stub 19500 --db db.stub.json
```

实测 **11/11 PASS**：

```
建单 201 / checkout_url origin 校验 / 外部单号·金额·积分 ID 正确
未支付回跳 → pending 不交付 / 置 succeeded 后订单 paid
连续回跳 3 次只交付 1 条 / 五项核对全绿
同外部单号同金额重试 → 201 复用同一意图 / 同号改金额 → 409 idempotency_conflict
```

> 真实模式要求上游 HTTPS，**只有本地回环**（127.0.0.1 / localhost）例外，专门给 stub 联调留的通道。

## 六、配置与数据

- 真实模式配置全部在 **`.qa/env/real.env`**（已 gitignore），`{TUNNEL_ORIGIN}` 由隧道脚本自动替换
- 真实测试数据在 `data/db.real.json`，stub 测试数据在 `data/db.stub.json`（均 gitignore）
- 联调测试 SKU：`p_test_1rice`（商品）+ `farm_test`（0 运费农场），仅 `INCLUDE_TEST_SKUS=1` 时进入目录，
  **演示线 3000 不受影响**；金额 10 分 → 按现有换算等于 1 稻米
- 仓库里没有任何密钥：`.env.local`、`.qa/`、`data/` 全部被 gitignore 挡住，已核对 git 历史与远端

## 七、本机网络实测：为什么最终选了 pinggy

本机 DNS 走 fake-ip 代理（`198.18.x.x`），实际可用出站端口基本只有 **80 / 443**：

| 方案 | 结果 | 原因 |
| --- | --- | --- |
| cloudflared quick tunnel | ✗ | 必须走 **7844**；TCP 能连上（被代理接住）但 TLS 立刻 EOF |
| Cloudflare 真实 edge IP 直连 | ✗ | 7844 直接超时 |
| serveo.net / localhost.run | ✗ | banner 超时 / TLS access denied |
| tunnelmole（8083） | ✗ | ECONNRESET |
| **pinggy（ssh -p 443）** | **✓** | 走 443 能穿透；免费版对浏览器直开会插一次 Caution 页 |

## 八、踩过的坑（都已在代码里处理）

| 现象 | 根因 | 处理 |
| --- | --- | --- |
| `401 invalid_client` | `client_id` 里 3 处大写 `I` 被肉眼看成小写 `l`（第 11/27/39 位） | 凭证一律用复制按钮取文本，不看图抄 |
| 登录只建了用户、会话没绑定 | pinggy 首次访问拦截请求，我们的 302 与 `sid` Cookie 到不了浏览器 | 回调改为**按 `state` 兜底找回会话**，并在重定向响应上补发 `sid` |
| `/me` 顶部红条「state 校验失败」 | 浏览器重复回调（state 已消费） | 已登录的重复回调按成功处理 |
| `/api/auth/start` 偶发 404 | 有人同时改文件时 `next dev` 路由清单短暂失效 | 真实实例改用**生产构建**（`.next-real`），并对 404 重试 |
| token 15 分钟就失效 | xjdao 侧策略 | 每次要发帖前重新授权；`real-check.mjs` 会先报 token 状态 |
| 隧道频繁掉线 | 本机代理切断空闲 TCP | 已加 `ServerAliveInterval=15 / ServerAliveCountMax=3 / TCPKeepAlive` |

## 九、代码改动清单

| 文件 | 改动 |
| --- | --- |
| [`lib/xjdao.ts`](../../lib/xjdao.ts) | 配置惰性解析；真实模式缺 `client_id/secret`、回调非 HTTPS/回环时直接报错，不再静默退回 `mock-client` |
| [`lib/rice.ts`](../../lib/rice.ts) | 同上；`RICE_PAYMENT_KEY / RICE_POINT_ID` 缺失时明确报错；上游 HTTPS 校验对本地回环开口子 |
| [`lib/auth-log.ts`](../../lib/auth-log.ts) | 新增：把 start / callback 的关键决策写入 `.qa/log/auth.log`（只记前缀，不记 token） |
| [`app/api/auth/xjdao/callback/route.ts`](../../app/api/auth/xjdao/callback/route.ts) | state 兜底找回会话、补发 sid、重复回调幂等、审计日志 |
| [`app/api/auth/start/route.ts`](../../app/api/auth/start/route.ts) | 配置不完整时返回 **503 + 缺失项**（不是 500） |
| [`app/api/health/route.ts`](../../app/api/health/route.ts) | 新增 `config.issues` 体检清单（不含密钥） |
| `scripts/env-file.mjs` | `.env` 解析 / `{TUNNEL_ORIGIN}` 模板 / 密钥脱敏 |
| `scripts/real-tunnel.mjs` | 多 provider 隧道（cloudflared / pinggy），**只有确认连通才回填配置** |
| `scripts/run-real.mjs` | 真实实例（生产构建 + 独立 distDir + `--set` 覆盖 + `--dev` / `--rebuild`） |
| `scripts/verify-real.mjs` | 15 项真实连接自检 |
| `scripts/real-check.mjs` | 用已登录会话验证 D1/D2/D3，不依赖浏览器 |
| `scripts/stub-rice.mjs` / `scripts/verify-rice-stub.mjs` | 本地 Rice 网关 + 11 项支付链路验证 |
| `seed/content.ts` | 联调测试 SKU（`INCLUDE_TEST_SKUS=1` 才可见） |

## 十、官方契约要点与实现对照

官方指南：https://github.com/xjdao2025/rice/tree/codex/rice-point-migration/developer/point-integration

四条硬约束：

1. **DEMO 与稻米是独立资产**，Demo 站的 10 DEMO 只能买 Demo 站商品
2. **付款人不能是订单的收款账号**
3. **`amount` 必须是正整数字符串**（`"1"`）；JSON 数字、前导零、小数、负数都无效
4. **幂等范围 = 同一应用的 `external_order_id`**；同号同额复用，同号改额 409

| 指南要求 | 本项目对应 |
| --- | --- |
| `POST /v1/payment-intents` → 201 | `lib/rice.ts` `createIntent` |
| 校验 `checkout_url` 的 origin 与 `/point-checkout/` | `assertCheckoutUrl` |
| 回跳带 `rice_order_id`，服务端再查单 | [app/rice/return/route.ts](../../app/rice/return/route.ts) → `reconcileOrder` |
| 五项核对（id / external / point_id / amount / status+transaction_id） | `verifyPaid` |
| 幂等交付、重复刷新只交付一次 | `deliveries` + `reconcileOrder` + 唯一交易号检查 |

## 十一、要真正做完 D2，还差什么

任一即可：

1. 一个**能登录该测试环境、有 1 稻米**的付款账号（且不是收款账号）
2. 或把收款应用注册到另一个账号，用现在的账号付款
3. 或由 xjdao 提供沙箱账号 / 测试积分额度

拿到之后不需要改代码：`real-check.mjs --order p_test_1rice 1` 建单 → 在收银台付款 → 本地
`/rice/return?rice_order_id=<意图ID>` 触发查单即可，行为已经由 stub 用例锁定。

## 十二、长期建议

- 隧道每 60 分钟换地址，每次都要改后台 + 重新登录 → 长期应换**自有域名**固定
  `XJDAO_REDIRECT_URI` / `RICE_RETURN_URL`，或让代理放通 7844 后用 Cloudflare 命名隧道
- xjdao 的 access_token 只有 15 分钟：如果将来要做长会话，需要接 refresh 或在到期前静默重新授权
- 真实实例建议一直用生产构建（`.next-real`），避免并发改代码时 dev 路由清单抖动
