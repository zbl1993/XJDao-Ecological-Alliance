# 乡建DAO 真实连接 · 隧道接入

> 开始时间：2026-11-30 09:19（Asia/Shanghai）
> 目标：把 `XJDAO_MODE=mock` 切到真实 `https://xjdao.net`，用公网 HTTPS 隧道解决回调地址问题，跑通 D1 登录 / D2 稻米支付 / D3 发帖。

---

## 一、当前状态

**D1 真实登录 ✅ · D3 真实发帖 ✅ · D2 真实支付 ⏸（外部账号限制）**
静态契约自检 15/15 PASS；支付成功路径用本地 stub 跑通 11/11（不涉真实扣款）。

D3 已发出真实帖子（2026-11-30 11:34）：

`	ext
uri      at://did:plc:nwvqxqcydufgny2zurhz2uvo/app.bsky.feed.post/3n3isednnss7h
cid      bafyreif4pjm2jqgzgl5wj2yzbor7szpfh7ezeksxenm2mjcklz3xijqsv4
postUrl  https://xjdao.net/posts?uri=at%3A%2F%2Fdid%3Aplc%3Anwvqxqcydufgny2zurhz2uvo%2Fapp.bsky.feed.post%2F3n3isednnss7h
`

正文为活动 a1（「冬储菜预订开始：联盟联合云南 5 家试点农场…」），纯文本不带 article 链接；
重复调用 publish 返回 cached: true 且 publishRecords 仍为 1 条（幂等）。
凭证已回填：OAuth 应用（client_id / client_secret）与收款应用（RICE_PAYMENT_KEY / RICE_POINT_ID，积分 ID `3zmxyyt7uxaph`）。

```
PASS    1. 读取 .qa/env/real.env
PASS    2. XJDAO_MODE=real
PASS    3. 本地实例 /api/health  → mode=real db=ok
PASS    4. 隧道地址为 HTTPS
PASS    5. 隧道穿透到本地实例  → GET https://<tunnel>/api/health → mode=real
PASS    6. 回调地址规范（https、无查询串、非回环）
PASS    7. xjdao.net 可达 → 200
PASS    8. token 端点契约  → 伪造请求 → 400 {"error":"invalid_request"}
PASS    9. userinfo 未授权拦截 → 401
PASS   10. authorize 跳转参数 → 302 到 xjdao.net/oauth/authorize，PKCE/state/redirect 全对
PASS   11. 客户端凭证已配置
PASS   12. 客户端认证    → 伪造 code 返回 400 {"error":"invalid_grant"}（= 客户端身份已通过）
PASS   13. 稻米通道指向真实 xjdao
PASS   14. 发帖 scope（posts:write + PUBLIC_SITE_URL）
PASS   15. 隧道浏览器直达（pinggy 免费版有一次 Caution 页）
```

> 踩过的坑：第一次只到 14/15，第 12 项 `401 invalid_client`。原因是 client_id 里有 3 处大写 `I`，
> 从截图肉眼看成了小写 `l`（第 11/27/39 位）。**凭证必须用复制按钮取文本，别看图抄。**

---

## 二、本机网络实测：为什么最终选了 pinggy

本机 DNS 走 fake-ip 代理（`198.18.x.x`），实际可用出站端口基本只有 **80 / 443**。逐个试过的结果：

| 方案 | 结果 | 原因 |
| --- | --- | --- |
| cloudflared quick tunnel | ✗ | 必须走 **7844**；TCP 能连上（被代理接住）但 TLS 立刻 EOF |
| Cloudflare 真实 edge IP 直连 | ✗ | 7844 直接超时 |
| serveo.net（ssh 22） | ✗ | banner 交换超时 |
| localhost.run / ssh.localhost.run | ✗ | TLS alert: access denied |
| tunnelmole（8083） | ✗ | ECONNRESET |
| **pinggy（ssh -p 443）** | **✓** | 走 443 能穿透；免费版对浏览器直开会插一次 Caution 页 |

> 换「自有域名 + Cloudflare 命名隧道」或代理放通 7844 之后，`--provider cloudflared` 可直接切回，配置不用改。

---

## 三、运行时形态（临时真实测试线，不影响演示线）

| 实例 | 端口 | 模式 | 数据 | 用途 |
| --- | --- | --- | --- | --- |
| 演示线 | 3000 | mock | `data/db.json` | 冻结版演示，**没有动过** |
| 真实测试线 | **3005** | **real** | `data/db.real.json` | 本次真实连接测试（临时，跑完即停） |

公网隧道（本次）：`https://hxglq-3-0-184-84.free.pinggy.net` → `127.0.0.1:3005`
pinggy 免费版 **60 分钟** 有效；到期重跑隧道脚本会换地址，届时 xjdao 后台两处地址要同步改。

---

## 四、三条命令

```powershell
$node = "C:\Users\zbl_1993\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\node\bin\node.exe"
cd D:\WorkSpace\生态联盟

# 1) 起隧道（自动挑可用 provider，并把地址回填进 .qa/env/real.env）
& $node scripts\real-tunnel.mjs --port 3005 --apply

# 2) 起真实模式实例（读 .qa/env/real.env；3005 + db.real.json）
#    默认「生产构建 + next start」，构建目录 .next-real，不和 3000 的 .next 抢；
#    首次会自动 next build（约 25 秒），改完代码用 --rebuild 重建，本地调页面可加 --dev
& $node scripts\run-real.mjs --port 3005

# 3) 自检（0=全过 / 1=有失败 / 2=只剩需要用户补齐的阻塞项）
& $node scripts\verify-real.mjs --port 3005
```

> 为什么不用 `next dev`：有人同时改代码时 dev 的路由清单会短暂失效（`/api/auth/start` 偶发 404，甚至进程退出）。
> 生产构建没有这个问题，同一份配置连跑 5 次自检全部 0 FAIL。

等价的 pnpm 脚本：`pnpm real:tunnel` / `pnpm real:dev` / `pnpm real:verify`。

配置全部落在 **`.qa/env/real.env`**（`.qa/` 已 gitignore）。其中 `{TUNNEL_ORIGIN}` 由隧道脚本自动替换，
所以隧道换地址**不用改代码、不用改文件里其他行**。

---

## 五、需要账号持有人做的两件事

### 1) OAuth 应用 → https://xjdao.net/developer/oauth

- 应用名称：`生态联盟`
- **HTTPS 回调地址**（一字不差，不能带查询串）：
  ```
  https://hxglq-3-0-184-84.free.pinggy.net/api/auth/xjdao/callback
  ```
- 勾选：`identity`（必选）+ `profile` + `posts:write`
- 保存后拿到 **client_id / client_secret**

### 2) 收款应用 → https://xjdao.net/developer/payments

- **HTTPS 返回地址**：
  ```
  https://hxglq-3-0-184-84.free.pinggy.net/rice/return
  ```
- 选收款积分 → 拿到 **RICE_PAYMENT_KEY** 与 **积分 ID**

### 3) 回填 `.qa/env/real.env`

```ini
XJDAO_CLIENT_ID=<client_id>
XJDAO_CLIENT_SECRET=<client_secret>
RICE_PAYMENT_KEY=<key>
RICE_POINT_ID=<积分 ID>
# 可选：发帖带 article 链接需要公网站点地址
PUBLIC_SITE_URL=https://hxglq-3-0-184-84.free.pinggy.net
```

回填后重启 3005，再跑 `verify-real` —— 预期 **15/15 PASS**；
随后按 D1（真实账号登录）→ D2（真实稻米，先用 1 稻米小额商品）→ D3（真实发帖，确认 post_url 可打开）逐条验证。

---

## 六、为真实连接做的代码改动

| 文件 | 改动 | 为什么 |
| --- | --- | --- |
| [lib/xjdao.ts](../../lib/xjdao.ts) | 配置惰性解析；真实模式缺 `client_id/secret`、回调非 HTTPS/回环时**直接报错**，不再静默退回 `mock-client` | 原来真实模式缺配置会拿 mock 凭证去调 xjdao.net，报错毫无指向 |
| [lib/rice.ts](../../lib/rice.ts) | 同上，`RICE_PAYMENT_KEY / RICE_POINT_ID` 缺失时明确报错 | 避免「mock key 调真实稻米」 |
| [app/api/health/route.ts](../../app/api/health/route.ts) | 新增 `config.issues` 体检清单（不含密钥） | 一眼看出缺哪一项，脚本也能读 |
| [app/api/auth/start/route.ts](../../app/api/auth/start/route.ts) | 配置不完整时返回 **503 + 缺失项**，而不是 500 | 定位问题不用翻日志 |
| `scripts/env-file.mjs` | 新增 | `.env` 解析 / `{TUNNEL_ORIGIN}` 模板 / 密钥脱敏 |
| `scripts/real-tunnel.mjs` | 新增 | 多 provider 隧道；**只有确认连通才回填配置** |
| `scripts/run-real.mjs` | 新增 | 独立端口/独立数据跑真实模式（生产构建 + `.next-real`），不动 3000 |
| `scripts/verify-real.mjs` | 新增 | 15 项真实连接自检 |

回归：演示线 `scripts/verify-demo.mjs` 在 3000 仍 **7/7 PASS**（真实模式的改动不影响 mock 路径），`tsc --noEmit` 0 error。

---

## 七、常见卡点（实测记录）

| 现象 | 含义 | 处理 |
| --- | --- | --- |
| `token` 返回 `401 {"error":"invalid_client"}` | 请求格式没问题，但 **client_id + client_secret 这一对被拒** | 先去 xjdao 后台确认应用状态是「**使用中**」不是「已停用」；停用后重新启用会**换发**新的 client_id/secret，要用新的。仍然失败就是某个字符抄错了，用复制按钮取文本 |
| `token` 返回 `400 {"error":"invalid_request"}` | 请求参数本身不合法（比如 code 太短、缺 code_verifier） | 属于探针问题，不是凭证问题 |
| `/oauth/authorize` 页面显示「授权请求无效或已过期」 | 这个页面是 SPA 兜底页，**未登录时对任何 client_id 都这么显示**，不能当成判据 | 以 token 端点为准，或在浏览器里真实点一次登录 |
| 稻米 `GET /v1/payment-intents/<不存在>` 返回 `404 not_found` | RICE_PAYMENT_KEY **有效**（无效会返回 `401 invalid_app_credential`） | 可用来单独验证收款凭证 |

---

## 八、注意事项

1. **隧道 60 分钟过期**：到期即断。重跑 `real-tunnel.mjs --apply` 换地址，**xjdao 后台两处地址要同步改**。
2. **Caution 页**：浏览器直开 pinggy 地址会先出一次「Caution - you are about to visit…」，点继续才进本站；OAuth 回调那一次也会经过它（点继续后 URL 参数原样带上，code 换取不受影响）。
3. **密钥不外泄**：client_secret / RICE_PAYMENT_KEY 只在 `.qa/env/real.env` 与进程环境；日志只打脱敏值。
4. **不伪造支付**：结果页仍只认服务端查单；真实稻米先用小额商品。
5. **演示线不动**：真实测试全在 3005，数据文件分开，演示随时可用。
6. **并发编辑**：默认走生产构建，已规避 dev 路由清单失效；若用 `--dev`，有人同时改文件时
   `/api/auth/start` 会偶发 404（`verify-real.mjs` 已对 404 重试 3 次）。

---

## 九、官方集成指南要点（2026-11-30 补齐）

官方指南：https://github.com/xjdao2025/rice/tree/codex/rice-point-migration/developer/point-integration
官方在线 Demo：https://xjdao.net/point-demo/ （即 https://point-demo.xjdao.net/ 同一套），Demo 源码在 rice-front `examples/point-payment-demo`。

### 四条硬约束（踩中会卡住联调）

1. **DEMO 与稻米是两种独立资产**。Demo 站「领取 10 Demo 积分」发的是 DEMO，只能买 Demo 站自己的「社区活动纪念卡 10 积分」；
   我们登记的收款积分是**稻米**，那 10 DEMO 用不了。
2. **付款人不能是订单的收款账号**（指南第 1 节明写）。我们的收款应用是用 `zbltest` 这个账号注册的，
   所以拿同一个账号去付自己应用的单会被拒 —— **D2 真实支付必须有一个第二个 xjdao 账号当付款人**。
3. **金额只接受正整数字符串**（`"1"`），`10`（JSON 数字）、`"010"`、`"10.0"`、`"-1"` 都无效。
4. **幂等范围 = 同一应用的 `external_order_id`**：同号同额返回同一支付订单；同号不同额返回 409 `idempotency_conflict`。

### 我们的实现与指南对照

| 指南要求 | 本项目对应 |
| --- | --- |
| `POST /v1/payment-intents`，201 返回 | [lib/rice.ts](../../lib/rice.ts) `createIntent` |
| 校验 `checkout_url` 的 origin 与 `/point-checkout/` 前缀 | `assertCheckoutUrl`（origin 必须是 `RICE_CHECKOUT_ORIGIN`） |
| 回跳带 `rice_order_id`，服务端再查单 | [app/rice/return/route.ts](../../app/rice/return/route.ts) → `reconcileOrder` |
| 五项核对（id / external / point_id / amount / status+transaction_id） | `verifyPaid` |
| 幂等交付、重复刷新只交付一次 | `deliveries` 表 + `reconcileOrder` |

指南第 8 节还附了一份**验收清单**（11 项，含 409、非法金额、跨应用查单、并发重复交付等），可以直接当 D2 的测试用例。

### 用本地 stub 覆盖「支付成功」路径（不产生真实扣款）

真实付款受限于「付款人不能是收款账号」且第二账号与测试环境不互通，因此用本地 stub 网关把**成功路径**先跑通，
证明我方代码在官方契约下行为正确：

```powershell
# 1) 起 stub 网关（实现 POST/GET /v1/payment-intents + 控制面）
node scripts\stub-rice.mjs --port 19500

# 2) 另起一个指向 stub 的实例（独立数据 db.stub.json，不影响真实测试库）
node scripts\run-real.mjs --port 3006 
  --set RICE_API_BASE_URL=http://127.0.0.1:19500 
  --set RICE_CHECKOUT_ORIGIN=http://127.0.0.1:19500 
  --set RICE_PAYMENT_KEY=stub-key --set RICE_POINT_ID=stub-point-rice 
  --set DB_FILE=db.stub.json

# 3) 跑链路验证（11 项）
node scripts\verify-rice-stub.mjs --app 3006 --stub 19500 --db db.stub.json
```

实测 **11/11 PASS**：建单 201、checkout_url origin 校验、外部单号/金额/积分 ID、
未支付不交付、置 succeeded 后订单 paid、连续回跳 3 次只交付 1 条、五项核对全绿、
同号同额复用意图（201）、同号改额 409 `idempotency_conflict`。

> 真实模式校验「上游必须 HTTPS」，本地回环（127.0.0.1 / localhost）是唯一例外，为 stub 联调留的通道。

---

## 十、暂停点与续测步骤（2026-11-30 10:45）

> 已按「先提交作品，之后再测试」暂停。代码已推送到 https://github.com/zbl1993/XJDao-Ecological-Alliance （分支 main）。

### 已完成并留证

| 项 | 结果 | 证据 |
| --- | --- | --- |
| 自检 | **15/15 PASS** | `verify-real.mjs`，含 `invalid_grant`（客户端身份通过） |
| D1 真实登录 | **通过** | 用户 `zbltest.web5.xjdao.net`（sub `3n3hkdfmadd7h`），会话已绑定，scope `identity profile posts:write` |
| 稻米通道 | **通过（未付款）** | 真实建单 `ord_ff48c3dbe68cb244dd507a35`，意图 `3n3ipbec6n47h`，`amount="1"`、运费 0，收银台域名/路径校验通过 |

### 待续两件事

1. **D2 真实支付**：订单 `ord_ff48c3dbe68cb244dd507a35`（1 稻米 / 0.10 元）已建好但未支付，收银台意图 `3n3ipbec6n47h` 已过期；
   重建一单即可。**前置条件：需要一个第二 xjdao 账号当付款人**（见第九节约束 2：付款人不能是收款账号）。
2. ~~**D3 真实发帖**~~ —— **已完成 11:34**，见第一节（uri / postUrl / 幂等均已验证）。

### 恢复步骤（3 步）

```powershell
$node = "C:\Users\zbl_1993\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\node\bin\node.exe"
cd D:\WorkSpace\生态联盟

# 1) 重开隧道（地址会变 → 需同步改 xjdao 后台两处回调/返回地址）
& $node scripts\real-tunnel.mjs --port 3005 --apply

# 2) 起真实实例（默认生产构建；改了代码加 --rebuild）
& $node scripts\run-real.mjs --port 3005

# 3) 浏览器登录后验证 / 发帖 / 建单
& $node scripts\real-check.mjs --me
& $node scripts\real-check.mjs --publish a1
& $node scripts\real-check.mjs --order p_test_1rice 1
```

> 支付完成后若浏览器没回到本站（返回地址过期），在本地触发同一套查单逻辑即可：
> `curl "http://127.0.0.1:3005/rice/return?rice_order_id=<意图ID>"`

### 备注

- 联调测试 SKU（`p_test_1rice` / `farm_test`）由 `INCLUDE_TEST_SKUS=1` 打开，只存在于真实实例，演示线 3000 不受影响。
- 密钥全部只在 `.qa/env/real.env`（gitignore），已确认没有任何密钥进入 git 历史。

---

## 十一、长期方向

临时隧道每 60 分钟换地址，每次都要改 xjdao 后台 + 重新登录。跑通 D2/D3 后建议换成**自有域名**
（`XJDAO_REDIRECT_URI` / `RICE_RETURN_URL` 一次固定），或者让代理放通 7844 后用 Cloudflare 命名隧道。
