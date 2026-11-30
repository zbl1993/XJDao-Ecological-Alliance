# 生态联盟 · 8 小时可演示站实现规格（夜间施工指南）

> 版本：v1.0 ｜ 写于 2026-11-29 23:10 ｜ 施工截止：**2026-11-30 08:00**
> 读者：执行施工的 DSH agent（无人值守，不得向用户提问）+ 早上验收的用户
> 上游：E:/ObFile/1. 创业灵感/生态联盟项目策划方案.md（v0.5，产品基准）；本文件只保留今晚做得完的部分
> 一句话：**先让三条演示跑通，再让页面好看，其余全部推迟。**

> **仓库说明（2026-11-30 收束）**：本文是当时的夜间施工设计稿，保留原始文件树、端口与命令；当前运行方式、目录结构与验收以根 [README.md](../../README.md) 与 [docs/README.md](../README.md) 为准。文中本地绝对路径与 worktree 分工属于历史记录。

---

## 0. 速览

### 0.1 今夜要交付的东西

一个跑在 http://127.0.0.1:3000 的网站，包含：首页、CSA 农园页、分类商品页、农场店铺页、购物车、结算页、支付结果页、我的页面；一套可信的 mock 乡建DAO + mock 稻米收银台；三条能当众点通的演示。

### 0.2 三条硬指标（其余全部可以让路）

| # | 演示 | 一句话验收 |
| --- | --- | --- |
| D1 | 乡建DAO 登录 | 点「乡建DAO 登录」→ 同意 → 回到站点，页头显示 handle，我的页面显示 sub；刷新不掉线；退出后接口 401 |
| D2 | 稻米交易 | 加购 → 结算 → 收银台确认 → 回跳，订单变已支付；刷新 3 次仍只交付 1 次 |
| D3 | 活动同步 | 首页「联盟动态」或农场页「农场活动」→ 发布到 xjdao → 拿到帖子链接 → 再点一次返回同一帖子 |

### 0.3 判据（08:00 前必须同时为真）

1. `curl -s http://127.0.0.1:3000/api/health` 返回 ok；
2. 浏览器能走完 D1/D2/D3，页面不白屏、控制台无未捕获异常；
3. `node scripts/verify-demo.mjs` 输出 7 个 PASS，退出码 0；
4. 断网（拔网线或禁用网卡）也能演示——所有图片、字体、接口都在本机；
5. `DEMO.md` 里有一份 5 分钟演示脚本，用户照着点即可。

### 0.4 时间轴（详见第 10 章）

~~~
23:00 S0 脚手架 ─ 23:40 ─ S1 页面可浏览 ─ 01:10 ─ S2 mock+登录
                                           ─ 02:30 ─ S3 支付
                                           ─ 04:00 ─ S4 发帖
                                           ─ 05:10 ─ S5 视觉
                                           ─ 06:30 ─ S6 验收
                                           ─ 07:30 ─ S7 冻结
~~~

### 0.5 怎么用这份文档

按章顺序读，第 2 章直接开工；第 6/7 章是三条演示的全部接口细节，写错一个字都会失败，请照抄；第 9 章先写脚本再写业务（验收驱动）；第 15 章只管 08:00 之后的事，施工期间不要看。

---

## 1. 与策划方案的关系：今夜保留什么、砍掉什么

| 策划方案章节 | 今夜的处置 | 理由 |
| --- | --- | --- |
| §4 站点地图（14 路由） | 保留 8 个页面 + 3 个 mock 页面 | 三条演示路径之外的全砍 |
| §5 目录树 16/12/79 | 保留，作为种子数据 | 首页好看全靠它 |
| §6.1~6.4 页面规格 | 保留布局骨架与必备文案，细节从简 | 可展示优先 |
| §6.4 P4b 份额详情 | 砍 | 三个月后才用得上 |
| §6.1 区域 6 省级级联、P6 搜索、P7 资质 | 砍（降级为静态占位） | 不服务三条演示 |
| §7 排序与限流 | 只保留「默认排序」一个键，排序逻辑写成纯函数 | 演示不需要对比排序 |
| §8 数据模型 | 保留字段命名，用 JSON 文件存储 | 不上数据库，省 2 小时 |
| §9 视觉规范 | 保留配色/字号/文案 | 演示的脸面 |
| §10.3 50 个接口 | 只实现 12 个 | 其余没有页面调用 |
| §14 乡建DAO 接入 | **全保留，改为 mock 优先 + 一键切真实** | 三条演示的核心 |
| §15~§19 履约/合规/指标/安全/测试 | 砍到附录一句话 | 08:00 之后做 |

> 砍掉的东西不是不要，是**08:00 之后按第 15 章 ROADMAP 继续**。今夜每砍一项，写进 PROGRESS.md 一行，别让用户以为漏了。

---

## 2. 技术栈、目录与命令

### 2.1 栈与版本

| 项 | 选择 | 说明 |
| --- | --- | --- |
| 运行时 | Node.js 24.21（已装：C:/Users/zbl_1993/.dsh/dsh-runtimes/dsh-primary-runtime/dependencies/node/bin/node.exe） | 用它，不要另装 |
| 包管理 | pnpm（同目录 pnpm/bin/pnpm.mjs） | `node <pnpm.mjs> install` |
| 框架 | Next.js（App Router）+ TypeScript + Tailwind | 脚手架后**锁定版本**，写进 package.json |
| 存储 | 单文件 JSON（data/db.json） | 原子写 + 进程内互斥 |
| 端口 | 3000（演示） / 3001（08:00 后的开发线） | 不占 80/5173 |

### 2.2 脚手架命令（S0 第一件事）

~~~powershell
$node = "C:\Users\zbl_1993\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\node\bin\node.exe"
$pnpm = "C:\Users\zbl_1993\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\pnpm\bin\pnpm.mjs"
cd D:\WorkSpace\生态联盟
$env:CI = "1"
& $node $pnpm create next-app@latest . --ts --tailwind --eslint --app --no-src-dir --import-alias "@/*" --use-pnpm --yes
& $node $pnpm install
~~~

失败处理：交互卡住 → 去掉 --yes 前先设 `$env:CI="1"`；仍失败 → 手工建 package.json（next/react/react-dom/typescript/tailwindcss/postcss/autoprefixer），`pnpm install` 后自建 app/layout.tsx 与 app/page.tsx。两次失败就启用第 11 章 Plan B。

### 2.3 目录树（施工目标）

~~~
生态联盟/
├─ app/
│  ├─ layout.tsx            全局壳：页头、页脚、悬浮条
│  ├─ page.tsx              P1 首页
│  ├─ csa/page.tsx          P2 CSA 农园
│  ├─ category/[cat3]/page.tsx   P3 分类商品
│  ├─ shop/[farmId]/page.tsx     P4 农场店铺
│  ├─ cart/page.tsx         购物车
│  ├─ checkout/page.tsx     结算
│  ├─ order/[orderId]/page.tsx  订单/结果
│  ├─ me/page.tsx           我的（D1 的验收入口）
│  ├─ rice/return/route.ts  Rice 回跳（GET）
│  ├─ point-checkout/[token]/page.tsx  mock 收银台（根路径，与真实校验一致）
│  ├─ mock-xjdao/
│  │  ├─ oauth/authorize/route.ts     同意页（GET 渲染 HTML）
│  │  ├─ oauth/approve/route.ts       同意（POST → 302 带 code）
│  │  ├─ api/oauth/token/route.ts     换码
│  │  ├─ api/oauth/userinfo/route.ts  身份
│  │  ├─ v1/payment-intents/route.ts  建单
│  │  ├─ v1/payment-intents/[id]/route.ts 查单
│  │  ├─ v1/posts/route.ts            发帖
│  │  ├─ feed/page.tsx                帖子列表（证明同步成功）
│  │  └─ faucet/route.ts              领稻米
│  └─ api/
│     ├─ health/route.ts
│     ├─ auth/start/route.ts          GET → 302 authorize
│     ├─ auth/xjdao/callback/route.ts GET 换码 + 建会话
│     ├─ auth/logout/route.ts
│     ├─ me/route.ts
│     ├─ catalog/route.ts
│     ├─ products/route.ts
│     ├─ farms/route.ts
│     ├─ activities/route.ts
│     ├─ activities/[id]/publish/route.ts
│     ├─ checkout/route.ts            下单 + 建稻米支付
│     └─ orders/[orderId]/route.ts
├─ lib/
│  ├─ db.ts                 读写 data/db.json
│  ├─ session.ts            cookie + 会话
│  ├─ xjdao.ts              OAuth 客户端（PKCE）
│  ├─ rice.ts               Rice 客户端（建单/查单/五项核验）
│  ├─ posts.ts              发帖客户端（幂等）
│  ├─ orders.ts             拆单、交付（幂等）
│  ├─ catalog.ts            目录树读取
│  └─ seed.ts               种子数据
├─ components/              页面组件（见第 4 章）
├─ seed/catalog.ts          16/12/79 目录
├─ seed/content.ts          5 农场 / 30 商品 / 3 份额 / 6 活动
├─ data/db.json             运行时数据（git 忽略）
├─ scripts/verify-demo.mjs  验收脚本
├─ .env.local               配置（git 忽略）
├─ .env.example             配置模板
├─ PROGRESS.md              每 30 分钟一行
├─ DEMO.md                  5 分钟演示稿
└─ README.md                启动说明
~~~

### 2.4 .env.local 全量（照抄；真实模式只改这里）

~~~ini
# 站点
APP_BASE_URL=http://127.0.0.1:3000
SESSION_SECRET=dev-only-change-me-32chars-min

# 模式：mock | real
XJDAO_MODE=mock

# 乡建DAO（mock 时指向本站 /mock-xjdao；真实时填 https://xjdao.net）
XJDAO_FRONTEND_ORIGIN=http://127.0.0.1:3000/mock-xjdao
XJDAO_API_ORIGIN=http://127.0.0.1:3000/mock-xjdao
XJDAO_CLIENT_ID=mock-client
XJDAO_CLIENT_SECRET=mock-secret
XJDAO_REDIRECT_URI=http://127.0.0.1:3000/api/auth/xjdao/callback
XJDAO_SCOPES=identity profile posts:write

# 稻米
RICE_API_BASE_URL=http://127.0.0.1:3000/mock-xjdao
RICE_CHECKOUT_ORIGIN=http://127.0.0.1:3000
RICE_PAYMENT_KEY=mock-rice-key
RICE_POINT_ID=mock-point-rice
RICE_RETURN_URL=http://127.0.0.1:3000/rice/return

# 演示开关
SHOW_DEBUG_PANEL=true
~~~

> 规则：**任何代码不得硬编码 origin/密钥**，一律读 env。`lib/xjdao.ts`、`lib/rice.ts`、`lib/posts.ts` 只认 env，mock 与真实共用同一套函数。

### 2.5 启动与自检

~~~powershell
& $node $pnpm dev            # 开发（演示用这个，别用 build）
curl.exe -s http://127.0.0.1:3000/api/health
~~~

`/api/health` 返回：`{"ok":true,"mode":"mock","time":"...","db":"ok"}`。S0 完成的标准就是这条命令返回 ok。

### 2.6 git 与进度

- `git init`；`.gitignore` 至少含 `node_modules/ .next/ data/ .env.local`；
- 每个冲刺结束 `git add -A; git commit -m "Sx: <一句话>"`；
- 每 30 分钟向 PROGRESS.md 追加一行：`2026-11-30 01:20 | S2 | 登录链路通 | 无 | 下一步：支付建单`；
- 任何降级/跳过都要在 PROGRESS.md 写明原因（早上用户只看这个判断哪没做）。

---

## 3. 数据模型与种子数据

### 3.1 data/db.json 形态

~~~json
{
  "users": [], "sessions": [], "orders": [], "paymentAttempts": [],
  "activities": [], "publishRecords": [],
  "mock": { "users": [], "tokens": [], "codes": [], "intents": [], "posts": [], "wallets": [] }
}
~~~

种子（目录/农场/商品/份额/活动）**不进 db.json**，放在 `seed/`，由 `lib/seed.ts` 读取；db.json 只存用户与交易。这样重跑演示只需删 data/db.json。

### 3.2 表字段

| 表 | 关键字段 | 说明 |
| --- | --- | --- |
| users | id, sub, handle, displayName, avatarHue, createdAt | sub 是乡建DAO 稳定 ID；mock 与真实同构 |
| sessions | id, userId, accessToken, scopes[], tokenExpiresAt, pendingState, codeVerifier, createdAt | 令牌只存服务端 |
| orders | id, userId, items[], amountCents, status(unpaid/paid/expired), ricePaymentId, transactionId, fulfillmentStatus, createdAt | 金额整数分 |
| paymentAttempts | id, orderId, externalOrderId, ricePaymentId, pointId, amountRice(string), status, transactionId, expiresAt | externalOrderId 应用内唯一 |
| activities | id, scope(alliance/farm), farmId, title, summary, startsAt, publish{status,key,uri,cid,postUrl,at,error} | 6 条种子 |
| mock.users | sub, handle, name, riceBalance | 两个测试账号 |
| mock.tokens | token, sub, scopes[], expiresAt | |
| mock.codes | code, sub, challenge, clientId, redirectUri, scopes[], used, expiresAt | |
| mock.intents | id, externalOrderId, amount, pointId, status, transactionId, expiresAt, token | |
| mock.posts | uri, cid, text, article, sub, createdAt, idemKey | |

### 3.3 目录种子（16 / 12 / 79）

一级（固定顺序，两列宫格）：米面粮油、南北干菜、蔬菜菌菇、肉禽蛋、水产品、时令水果、坚果干货、零食饮品、厨房调味、茶叶、药食养生、宠物食品、洗护用品、亲肤衣物、纺织家居、园艺农资。

蔬菜菌菇下的 12 个二级与 79 个三级（照抄，别改字）：

~~~
叶菜青菜类(16)：大白菜 小白菜 娃娃菜 菜心 油菜 芥菜 生菜 茼蒿菜 苋菜 茴香 苦菊 空心菜 木耳菜 菠菜 上海青 油麦菜
甘蓝类(5)：西兰花 花椰菜 卷心菜 羽衣甘蓝 紫甘蓝
根茎薯类(10)：萝卜 胡萝卜 芹菜 番薯 甜菜根 丕蓝 莴笋 土豆 芋头 山药
茄果类(9)：西红柿 茄子 青尖椒 甜椒 秋葵 玉米 红尖椒 朝天椒 丝椒
瓜类蔬菜(7)：黄瓜 西葫芦 南瓜 冬瓜 苦瓜 佛手瓜 丝瓜
豆类蔬菜(5)：豇豆 四季豆 扁豆 毛豆 豌豆
食用菌类(6)：平菇 杏鲍菇 香菇 金针菇 木耳 银耳
芽苗类(2)：黄豆芽 绿豆芽
水生蔬菜(3)：茭白 莲藕 水芹菜
多年生蔬菜(3)：香椿 芦笋 竹笋
野菜类(3)：马齿苋 婆婆丁 曲菜
葱姜蒜类(10)：香菜 洋葱 小葱 大葱 细香葱 大蒜 姜 蒜苔 韭菜 韭黄
~~~

其余 15 个一级目录各给 1~2 个二级、每二级 2~4 个三级即可（首页只展示选中目录的分区，演示默认选中「蔬菜菌菇」）。

### 3.4 内容种子（最少规模）

| 类型 | 数量 | 要点 |
| --- | --- | --- |
| 农场 | 5 | 大理 3 家、红河 1 家、楚雄 1 家；名称用真实感中文（梨阳生态农园、苍山脚下小院、洱海西岸菜园、无量山合作社、彝乡果园） |
| 商品 | 30 | 覆盖 6 个二级目录；单价 8.8~68 元；单位 500g/份/箱；好评率 4.5~4.9 |
| CSA 份额 | 3 | 季度蔬菜综合份额 398 元、月度叶菜份额 128 元、单品类份额（番茄）88 元 |
| 活动 | 6 | 联盟 3 条（如「冬储菜预订开始」「大理生态农场开放日」）+ 农场 3 条（如「本周新到：露天菠菜」） |
| 海报/图片 | 0 张外链 | 全部用 `ProductArt` 组件按 id 生成渐变 SVG |

商品卡必须能显示：主图、名称、价格、好评率；农场卡：图标、名称、地点、距离、好评率。

---

## 4. 页面规格与视觉

### 4.1 全局布局（≥1280px 固定三栏，不做响应式断点）

~~~
┌──────────────────────────────────────────────────────────────┐
│ 页头：Logo · 生态联盟 · 信任语 · 我的CSA份额 · 购物车 · [登录] │
│ 次行：守护边界，共同成长        搜索框      生态/农家 切换      │
├──────────┬────────────────────────────────────┬──────────────┤
│ 一级目录  │  Banner（天下为公）                 │ CSA 竖卡      │
│ 16 项     │  二级分区标题 + 三级图标网格         │ 省级列表      │
│ 两列宫格  │  ……                                │              │
├──────────┴────────────────────────────────────┴──────────────┤
│ 页脚：© 生态联盟 · 开源声明 · 乡建DAO 入口 · 演示环境标识       │
└──────────────────────────────────────────────────────────────┘
~~~

- 左栏 15%（min 220px），中栏自适应，右栏 240px；
- 右侧固定悬浮条：购物车 / 消息 / 联盟客服 / 反馈（点击给「演示中」提示）；
- 所有页面共用 `app/layout.tsx`；页头登录态由 `/api/me` 决定。

### 4.2 视觉令牌（Tailwind 里做成常量，别散落）

| 令牌 | 值 | 用途 |
| --- | --- | --- |
| 主色 | #2F7D4F | 按钮、选中态、价格 |
| 辅色 | #8C6A48 | 次级标题、分割线 |
| 强调 | #E08A2E | 联盟扶持角标、CTA |
| 底色 | #FBF8F2 | 页面背景（米白） |
| 卡片 | #FFFFFF + 0 2px 12px rgba(0,0,0,.06) | |
| 文字 | #23272E / 次级 #5F6672 / 禁用 #767C85 | |
| 字号 | 品牌 40/页标题 32/区块 20/正文 14/说明 12 | 用 px，不做 clamp |
| 字体 | system-ui, PingFang SC, Microsoft YaHei, sans-serif | 不加载外部字体 |

### 4.3 各页区块（只列必须出现的）

| 页面 | 必须出现 |
| --- | --- |
| P1 首页 | 页头信任语「您可以相信这里所有产品的安全问题」；Banner 叠字「天下为公」+ 副标「守护边界，共同成长」；16 项一级目录；12 个二级分区；右栏「星星之火，可以燎原」+ 省级列表（点省 → 市/县横滑条 → 确认 → 行下展开农场）；CSA 竖卡（竖排 C S A 份 额 农 园）；**联盟动态区（D3 入口）** |
| P2 CSA | 排序条（默认/产品力/距离/价格，只做默认）；农场卡片网格；右栏「CSA明星农场」单列 |
| P3 分类 | 面包屑；排序条；商品网格；右栏「附近相关的生态农场」单列 |
| P4 农场 | 店铺名 + 市场角标；店铺 Banner；「购买CSA份额」按钮；「分享Ta的农场」（弹出复制链接）；「去其他份额农园」；店内搜索；**农场活动区（D3 入口）**；门店告示横滑 |
| 购物车 | 明细、数量加减、小计、去结算 |
| 结算 | 收货信息（假数据即可）、商品清单、运费 0、应付、**「稻米支付（1 元 = 10 稻米）」**、提交按钮 |
| 结果 | 成功/待付/过期三态；订单号、金额、稻米数、支付流水号；「查看订单」 |
| 我的 | handle、sub、登录渠道（乡建DAO）、scope、最近订单、**开发自检面板**（显示 mock/real、token 过期时间、最近一次查单五项核验结果） |

### 4.4 组件清单（8 个就够）

`AppHeader`、`FloatingBar`、`CategorySidebar`、`HeroBanner`、`CategorySections`、`ProductCard`、`FarmCard`、`ActivityList`（带发布按钮）。`ProductArt` 是函数不是组件文件，按 `hash(id)` 取色相生成 SVG 渐变 + 商品名首字。

### 4.5 文案红线

- 不出现「有机」「绿色食品」「无公害」字样（无证不能用）；
- 页脚固定一行：**「演示环境 · 数据均为模拟 · 稻米为乡建DAO 积分」**；
- mock 相关页面顶部加「XJDAO 模拟环境」条，避免被误认为真实站点。

---

## 5. 路由与 API 契约

### 5.1 页面路由

| 路由 | 说明 |
| --- | --- |
| / | P1 首页 |
| /csa | P2 |
| /category/[cat3] | P3 |
| /shop/[farmId] | P4 |
| /cart /checkout | 购物车 / 结算 |
| /order/[orderId] | 订单与支付结果 |
| /me | 我的 + 自检面板 |
| /rice/return | 回跳入口（GET，302 到 /order/xxx?rice=...） |
| /point-checkout/[token] | mock 收银台（仅 mock 模式渲染） |
| /mock-xjdao/oauth/authorize | mock 同意页 |
| /mock-xjdao/feed | mock 帖子流 |

### 5.2 业务 API

所有响应 `{ok, data?, error?}`；鉴权用 httpOnly cookie `sid`；错误码 400/401/403/404/409/422/500。

**GET /api/health** → `{ok:true, mode, time, db}`

**GET /api/auth/start?next=/me** → 302 到 `{XJDAO_FRONTEND_ORIGIN}/oauth/authorize?client_id&redirect_uri&response_type=code&scope&state&code_challenge_method=S256&code_challenge`；同时把 state/verifier/next 存入一次性会话。

**GET /api/auth/xjdao/callback?code&state** → 校验 state（一次性、5 分钟内）→ 换码 → userinfo → upsert users → 建 session → 302 到 next（默认 /me）。失败 → 302 `/me?auth_error=...`。

**POST /api/auth/logout** → 清会话，200。

**GET /api/me** → 未登录 401；已登录 `{ok:true,data:{handle,sub,scopes,tokenExpiresAt,orders:[...]}}`。

**GET /api/catalog?cat1=蔬菜菌菇** → `{ok,data:{cat1:[...], sections:[{cat2, items:[{cat3, name, count}]}]}}`

**GET /api/products?cat3=西红柿** → `{ok,data:{items:[{id,title,priceCents,unit,rating,farmId,farmName}]}}`

**GET /api/farms?scope=csa|nearby|admin&adminCode=` → 农场卡数组。

**GET /api/activities?scope=alliance&farmId=** → 活动数组，含 `publish` 状态。

**POST /api/activities/[id]/publish**（登录）→ 若会话无 posts:write → `{ok:false,error:{code:'need_scope',authorizeUrl}}`；否则调 posts 客户端 → 200 `{ok,data:{uri,cid,postUrl}}`；失败 409/401/403 原样透传 message。

**POST /api/checkout** body `{items:[{productId,qty}], payWith:'rice'}` → 校验登录 → 算金额（分）→ 建 order(unpaid) → 建 paymentAttempt → 调 Rice 建单 → 保存映射 → `{ok,data:{orderId, redirectUrl}}`（前端 `location.href=redirectUrl`）。金额校验失败 422，未登录 401。

**GET /api/orders/[orderId]** → 登录且属主 → 订单 + 支付状态 + 枚举行（`{business,ricePaymentId,transactionId,checks:{id,external,point,amount,status}}`）。

### 5.3 mock API（路径必须与真实一致）

| 方法 | 路径 | 行为 |
| --- | --- | --- |
| GET | /mock-xjdao/oauth/authorize | 渲染同意页：应用名、请求的 scope、两个测试账号单选、同意/拒绝 |
| POST | /mock-xjdao/oauth/approve | 校验 client_id/redirect_uri；生成 code（10 分钟、一次性）；302 `redirect_uri?code=&state=` |
| POST | /mock-xjdao/api/oauth/token | 表单换码，校验 PKCE；返回 `{access_token,token_type:'Bearer',expires_in:900,scope}` |
| GET | /mock-xjdao/api/oauth/userinfo | Bearer → `{sub,handle}` |
| POST | /mock-xjdao/v1/payment-intents | Bearer 应用密钥；幂等（同 external+amount 返回同 id，不同额 409）；返回 `{data:{id,status:'pending',point_id,amount,expires_at,checkout_url}}` |
| GET | /mock-xjdao/v1/payment-intents/[id] | 返回当前状态（不含 checkout_url） |
| POST | /point-checkout/[token]（页面内表单） | 确认支付：余额够则扣减、置 succeeded、生成 transaction_id；不足则提示 |
| POST | /mock-xjdao/v1/posts | 需 Bearer 用户令牌且 scope 含 posts:write；需 Idempotency-Key；返回 201 `{uri,cid,post_url}` |
| GET | /mock-xjdao/feed | 帖子列表（人眼验收用） |
| POST | /mock-xjdao/faucet | 给当前 mock 账号 +100 稻米 |

> 关键：mock 的收银台放在**根路径** `/point-checkout/[token]`，因为真实校验要求 `checkout_url` 的 pathname 以 `/point-checkout/` 开头；若挂在 `/mock-xjdao/` 下，校验就永远过不了，等于没验证真实逻辑。

---

## 6. xjdao 集成规范（三条演示的全部细节）

> 所有调用都在服务端。浏览器只拿 cookie。三个客户端文件只读 env，mock/真实同一个函数。

### 6.1 通用：base URL 拼装

~~~ts
// lib/xjdao.ts
const FRONT = process.env.XJDAO_FRONTEND_ORIGIN!;  // 授权页 origin
const API   = process.env.XJDAO_API_ORIGIN!;       // 换码 / userinfo / 发帖
const CLIENT_ID = process.env.XJDAO_CLIENT_ID!;
const CLIENT_SECRET = process.env.XJDAO_CLIENT_SECRET!;
const REDIRECT = process.env.XJDAO_REDIRECT_URI!;
const SCOPES = process.env.XJDAO_SCOPES || 'identity profile posts:write';
~~~

### 6.2 D1：授权码 + PKCE（无 id_token，身份只走 userinfo）

~~~ts
import crypto from 'node:crypto';
const b64url = (buf: Buffer) => buf.toString('base64').replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');

export function newPkce() {
  const verifier = b64url(crypto.randomBytes(32));          // 43~128 字符
  const challenge = b64url(crypto.createHash('sha256').update(verifier).digest());
  const state = b64url(crypto.randomBytes(16));
  return { verifier, challenge, state };
}

export function authorizeUrl(state: string, challenge: string) {
  const u = new URL(FRONT + '/oauth/authorize');
  u.searchParams.set('client_id', CLIENT_ID);
  u.searchParams.set('redirect_uri', REDIRECT);
  u.searchParams.set('response_type', 'code');
  u.searchParams.set('scope', SCOPES);
  u.searchParams.set('state', state);
  u.searchParams.set('code_challenge_method', 'S256');
  u.searchParams.set('code_challenge', challenge);
  return u.toString();
}

export async function exchangeCode(code: string, verifier: string) {
  const body = new URLSearchParams({
    grant_type: 'authorization_code', client_id: CLIENT_ID, client_secret: CLIENT_SECRET,
    code, redirect_uri: REDIRECT, code_verifier: verifier,
  });
  const r = await fetch(API + '/api/oauth/token', {
    method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body,
  });
  if (!r.ok) throw new Error('token exchange failed: ' + r.status + ' ' + (await r.text()).slice(0,200));
  return await r.json(); // {access_token, token_type, expires_in, scope}
}

export async function userinfo(accessToken: string) {
  const r = await fetch(API + '/api/oauth/userinfo', { headers: { authorization: 'Bearer ' + accessToken } });
  if (!r.ok) throw new Error('userinfo failed: ' + r.status);
  return await r.json(); // {sub, handle}
}
~~~

**回调处理清单（逐条做，漏一条演示就会挂）**

1. `state` 必须与当前浏览器会话里的一次性记录完全一致，且只消费一次、5 分钟内有效；
2. 授权失败会带 `error=access_denied`，此时不要建会话，回 `/me?auth_error=denied`；
3. 换码超时/重复 → 回 `/me?auth_error=code_used`，提示重新登录；
4. 会话里保存 `accessToken / scopes / tokenExpiresAt`（now + expires_in*1000），**不下发浏览器**；
5. 按 `sub` upsert 用户（唯一键），handle 更新为最新值。

### 6.3 D2：稻米建单 / 跳转 / 回跳 / 查单 / 幂等交付

~~~ts
// lib/rice.ts
const RICE = process.env.RICE_API_BASE_URL!;
const KEY = process.env.RICE_PAYMENT_KEY!;
const POINT = process.env.RICE_POINT_ID!;
const CHECKOUT_ORIGIN = process.env.RICE_CHECKOUT_ORIGIN!;

export async function createIntent(externalOrderId: string, amountRice: string) {
  const r = await fetch(RICE + '/v1/payment-intents', {
    method: 'POST',
    headers: { authorization: 'Bearer ' + KEY, 'content-type': 'application/json' },
    body: JSON.stringify({ external_order_id: externalOrderId, amount: amountRice }),
  });
  const text = await r.text();
  if (r.status === 409) throw new Error('idempotency_conflict');
  if (!r.ok) throw new Error('create intent failed: ' + r.status + ' ' + text.slice(0,200));
  return JSON.parse(text).data;
}

export async function getIntent(id: string) {
  const r = await fetch(RICE + '/v1/payment-intents/' + encodeURIComponent(id), {
    headers: { authorization: 'Bearer ' + KEY },
  });
  if (!r.ok) throw new Error('get intent failed: ' + r.status);
  return (await r.json()).data;
}

export function assertCheckoutUrl(u: string) {
  const url = new URL(u);
  if (url.origin !== CHECKOUT_ORIGIN || !url.pathname.startsWith('/point-checkout/')) {
    throw new Error('unexpected checkout url');
  }
  return url.toString();
}

export function verifyPaid(intent: any, local: any) {
  const checks = {
    id: intent.id === local.ricePaymentId,
    external: intent.external_order_id === local.externalOrderId,
    point: intent.point_id === POINT,
    amount: String(intent.amount) === String(local.amountRice),
    status: intent.status === 'succeeded' && typeof intent.transaction_id === 'string' && intent.transaction_id.length > 0,
  };
  return { ok: Object.values(checks).every(Boolean), checks };
}
~~~

**建单前/后必须做的事**

1. 先落库：order(unpaid) + paymentAttempt(pending)，`externalOrderId = 'eco-' + orderId + '-' + attemptNo`；
2. 金额：`amountRice = String(Math.floor(amountCents / 10))`（1 元 = 10 稻米；必须 >0；**不许 Number 传参**）；
3. 调 createIntent；把 `ricePaymentId / pointId / amount / expiresAt` 写回 attempt；
4. `assertCheckoutUrl` 通过后，302 到 checkout_url；**原样跳转，不拼参数**；
5. 回跳 `/rice/return?rice_order_id=...`：先用本地映射找到 attempt（找不到就直接 302 到订单页报「未知支付」），再 `getIntent`；
6. `verifyPaid` 全 true 才在**一个事务**里：写 `order.transactionId`、`order.status='paid'`、`fulfillmentStatus='done'`、扣库存；
7. 幂等：若 `order.status==='paid'` 直接展示成功，不再交付；`transactionId` 上做唯一约束（JSON 文件里用 attempt 级标记 + 全局查重）；
8. 过期：intent 30 分钟；到期后「重新支付」生成 **新 externalOrderId**，沿用同一 order；
9. 兜底：`/api/orders/[id]` 在被打开时，若 attempt 仍 pending 且未过期，可再查一次单（后台恢复能力的最小实现）。

### 6.4 D3：发帖（活动/任务同步）

~~~ts
// lib/posts.ts
export async function publishActivity(activity: any, session: any) {
  if (!session.scopes.includes('posts:write')) {
    return { ok: false, code: 'need_scope' };
  }
  const key = activity.publish?.key || crypto.randomUUID();   // 每活动固定一个幂等键
  const text = truncateGraphemes(activity.title + '：' + activity.summary, 280);
  const body: any = { text };
  const publicBase = process.env.PUBLIC_SITE_URL || '';
  if (publicBase.startsWith('https://')) {
    body.article = { url: publicBase + '/activity/' + activity.id, title: activity.title, description: activity.summary.slice(0,120) };
  }
  const r = await fetch(process.env.XJDAO_API_ORIGIN + '/v1/posts', {
    method: 'POST',
    headers: { authorization: 'Bearer ' + session.accessToken, 'content-type': 'application/json', 'idempotency-key': key },
    body: JSON.stringify(body),
  });
  const txt = await r.text();
  if (r.status === 201) return { ok: true, data: JSON.parse(txt), key };
  return { ok: false, code: r.status, message: txt.slice(0,300), key };
}
~~~

**四条容易踩的坑**

1. `text` 最多 300 个字素：用 `Array.from(str)` 截断，不要用 `slice`；
2. `article.url` 必须是 **HTTPS**；本地 http 演示时**只发 text**，不要带 article（否则真实环境 422）；
3. 幂等键每个活动只生成一次并存进 activity，重试沿用同一个键；
4. 401（令牌失效）→ 引导重新登录；403（缺 scope）→ 走二次授权；409（同键不同内容）→ 提示「内容已改动，请重新发布」并换新键。

### 6.5 二次授权（缺 posts:write 时）

`GET /api/auth/start?next=<activity 页面>&scopes=identity profile posts:write` —— 复用同一套 start，只是 scope 不同；回调后回到正在发布的活动页，用户再点一次发布即可。

---

## 7. Mock 服务规格（自己写，但必须像真的）

### 7.1 测试账号与钱包

| sub | handle | 名称 | 初始稻米 |
| --- | --- | --- | --- |
| aaron | aaron.dali | 阿荣（大理） | 1000 |
| lisi | lisi.eco | 李思（生态联盟） | 500 |

钱包余额在 mock.wallets；余额不足时收银台显示「余额不足，去领稻米」并给 faucet 入口（+100）。

### 7.2 同意页（/mock-xjdao/oauth/authorize）

必须展示：应用名「生态联盟（演示）」、回调地址、请求的 scope 列表（identity / profile / posts:write，逐条中文解释）、两个账号单选、同意/拒绝两个按钮。表单 POST 到 `/mock-xjdao/oauth/approve`，携带全部 query 参数 + 选择的 sub + decision。

拒绝时 302 `redirect_uri?error=access_denied&state=...`。

### 7.3 收银台（/point-checkout/[token]）

页面显示：收银台样式（深色卡片）、订单号、**稻米数量**、当前余额、收款方「梨阳生态农园（演示）」、确认支付/取消。确认后：扣减余额 → intent.status='succeeded'、transaction_id='txn_'+随机 → 展示成功页与「返回应用」（`return_url?rice_order_id=...`）。

要点：**页面不会自动回跳**（与真实一致），必须用户点返回。

### 7.4 必须模拟的异常路径（verify-demo 会用到）

| 场景 | 触发方式 | 期望 |
| --- | --- | --- |
| 金额不符 | 建单后手工改本地 amount | 查单核验失败，不交付 |
| 过期 | 建单时传 `__expire=1`（mock 专用调试参数）或把 expires_at 改到过去 | 结果页显示「已过期」+ 重新支付 |
| 缺 scope | mock 发 token 时按请求 scope 签发；用只请求 identity 的链接登录 | 发布返回 need_scope + 授权链接 |
| 同键不同内容 | 用同一 Idempotency-Key 改 text 再发 | 409，前端提示重新发布 |

---

## 8. 三条演示的端到端剧本（照这个点，不要发挥）

### D1 乡建DAO 登录（约 40 秒）

1. 打开 `http://127.0.0.1:3000/`；页头右上显示「乡建DAO 登录」；
2. 点击 → 跳 `/mock-xjdao/oauth/authorize`（视觉上像第三方授权页）；
3. 看到应用名与三项权限；选「阿荣」→ 点「同意授权」；
4. 自动回到 `/me`；页面显示：`handle: aaron.dali`、`sub: aaron`、`登录方式: 乡建DAO`、`scope: identity profile posts:write`；
5. 刷新页面，信息仍在；
6. 点「退出」→ 再点登录 → 这次点「拒绝」→ 回站点显示「未授权」且未登录。

### D2 稻米交易（约 60 秒）

1. 未登录时直接去结算 → 被引导到登录（验证登录态边界）；
2. 首页选「蔬菜菌菇」→ 点「西红柿」→ 进 P3；
3. 两件商品加入购物车 → `/cart` 数量与小计正确；
4. `/checkout`：应付 ¥25.60 → **应付稻米 256**（1 元 = 10 稻米）；点「稻米支付」；
5. 跳 mock 收银台：余额 1000 → 确认支付 → 显示成功与「返回应用」；
6. 返回 `/order/xxx`：已支付、流水号、五项核验全绿（自检面板可见）；
7. **刷新 3 次**：交付记录仍只有 1 条（页面显示「交付次数：1」）；
8. （口播）过期场景：把系统时间或 mock 参数造一条过期单，点重新支付拿到新流水号。

### D3 活动同步（约 40 秒）

1. 首页「联盟动态」第 1 条「冬储菜预订开始」右侧有「发布到 xjdao」；
2. 点击（已登录且含 posts:write）→ 2 秒内变成「已同步 · 查看帖子」；
3. 点「查看帖子」→ 打开 `/mock-xjdao/feed`，能看到刚发的正文与作者 aaron.dali；
4. 回到首页再点一次「发布」→ 返回**同一个**帖子（uri 相同），不产生第二条；
5. 农场页「农场活动」同样操作一次；
6. （口播）缺 scope 时会出现「需要授权发帖」按钮，点一行即可补授权。

---

## 9. 验收脚本 verify-demo.mjs（先写它，再写业务）

### 9.1 运行方式

~~~powershell
node scripts/verify-demo.mjs               # 默认 http://127.0.0.1:3000
node scripts/verify-demo.mjs http://127.0.0.1:3001   # 08:00 后验开发线
~~~

输出格式（最后一行必须是这个）：

~~~
PASS 1/7 health
PASS 2/7 D1 login (state ok, handle=aaron.dali)
...
SUMMARY 7/7 PASS in 3.2s
~~~

失败则 `FAIL n/7 <name>: <原因>`，退出码 1。

### 9.2 七个 case

| # | 名称 | 断言 |
| --- | --- | --- |
| 1 | health | 200 且 body.ok === true |
| 2 | D1 login | 取 /api/auth/start 的 302 Location → 解析 state/challenge → 解析 authorize 页 → POST approve（选 aaron）→ 跟随 302 到 callback → 拿到 Set-Cookie → /api/me 200 且 data.handle 非空、data.sub === 'aaron' |
| 3 | D1 negative | 用错误 state 调 callback → 302 到 /me?auth_error= 且无新会话 |
| 4 | D2 pay | 登录取 cookie → POST /api/checkout（2 件商品）→ 拿 redirectUrl → 取收银台 → POST 确认 → GET /rice/return → GET /api/orders/:id 断言 status=paid、transactionId 非空、amountRice 为字符串整数 |
| 5 | D2 idempotent | 再 GET /rice/return 三次 → 订单仍然 paid 且「交付次数」== 1（API 返回 deliveryCount） |
| 6 | D2 negative | 把 attempts.amount 改错后触发回跳 → 订单不得变 paid，接口返回 verify_failed |
| 7 | D3 publish | 登录 → POST /api/activities/a1/publish → 200 且 uri 非空 → 再发一次 → uri 相同；mock feed 中该 uri 只出现一次 |

### 9.3 脚本要用的接口（缺哪个补哪个）

- `/api/auth/start` 需要能被 fetch 跟随手动重定向（`redirect:'manual'` 读 location）；
- 收银台确认接口：`POST /point-checkout/[token]?confirm=1` 返回 302 到 return_url（便于脚本跟）；
- 订单接口返回 `deliveryCount` 与 `checks`，供断言。

> 建议顺序：先写 health + 登录 2 个 case（S2），支付 2 个（S3），发帖 1 个（S4），负例最后补（S6）。脚本先跑红，再修到绿。

---

## 10. 夜间时间表（8 个冲刺，每冲刺结束必须可运行）

| 冲刺 | 时间窗 | 做什么 | DoD（做成什么样算完成） | commit |
| --- | --- | --- | --- | --- |
| S0 | 23:00–23:40 | 脚手架、tailwind、/api/health、db.ts、git init | health 200；能打开一个空首页 | S0: scaffold |
| S1 | 23:40–01:10 | 种子数据 + 页头/左栏/Banner/分区/卡片 + P1~P4 + 购物车 | 4 个页面能点开，目录 16/12/79 全显示，商品卡有图有价 | S1: pages |
| S2 | 01:10–02:30 | mock xjdao 全套 + D1 登录 + /me 自检面板 + verify case 1/2/3 | 登录后 /me 有 handle/sub；刷新不掉线；退出 401 | S2: login |
| S3 | 02:30–04:00 | 结算 + 建单 + 收银台 + 回跳 + 五项核验 + 幂等 + verify case 4/5 | 一笔单能变 paid；刷新 3 次交付次数仍 1 | S3: rice-pay |
| S4 | 04:00–05:10 | 活动列表 + 发布接口 + mock posts + feed + verify case 7 | 发布拿到 post_url；重复发布同 uri | S4: publish |
| S5 | 05:10–06:30 | 视觉打磨：间距、悬停、空态、加载态、文案、页脚、演示标识 | 首屏截图像成品；无外链资源 | S5: polish |
| S6 | 06:30–07:30 | 补齐负例 case 6、修 bug、`next build` 试跑一次（失败就回退 dev） | verify 7/7 PASS，退出码 0 | S6: verify-green |
| S7 | 07:30–08:00 | 冻结：打 tag、写 DEMO.md、README、PROGRESS 收尾、手工演练一遍 | 三条演示一次过；冻结点前 30 分钟不再改代码 | S7: freeze |

**止损规则（必须执行，不许硬扛）**

1. 任一冲刺超时 30 分钟：砍掉该冲刺里非 P0 的部分（视觉、空态、额外页面），保住三演示；
2. 超时 60 分钟：在 PROGRESS.md 写「Sx 超时：<原因>，降级为 <做法>」，跳到下一冲刺；
3. 某个集成接口连续失败 3 次（网络/签名/格式）：先把 mock 路径跑通并记录真实问题，绝不因此停摆；
4. 06:30 时若三演示还差一条：立刻降级为「可演示的半程」——只保 D1+D2，D3 改成「演示已有帖子 + 说明待接入」，并在 PROGRESS 与 DEMO.md 写清楚；
5. 07:30 后禁止重构。

---

## 11. 风险与降级

| 风险 | 概率 | 现象 | 处置 |
| --- | --- | --- | --- |
| create-next-app 交互卡住 | 中 | 没输出、停住 | 设 `$env:CI=1`；第二次失败改手工建 package.json |
| npm 不可达 | 低 | install 报 ENOTFOUND | 先重试 2 次；仍失败 → Plan C：零依赖 Node http 服务（见下） |
| Next 16 与 tailwind 配置不兼容 | 中 | 样式全丢 | 降 tailwind v3.4 + postcss 配置；或改用纯 CSS 变量 + 手写 class |
| `next build` 失败 | 中 | 构建报错 | 演示用 `next dev`，build 只作为 S6 的加分项，失败不阻塞 |
| mock 与真实行为不一致 | 中 | 切真实后挂 | 严格按第 6/7 章的路径与字段；mock 只放宽 HTTPS/域名，不放宽格式 |
| 时间不够 | 高 | 页面没做完 | 保 D1/D2/D3 的页面路径，砍 P2/P3 的完整度（可只放 6 个商品） |
| 端口 3000 被占 | 低 | EADDRINUSE | 换 3000→3005 并同步改 APP_BASE_URL/REDIRECT/RETURN 三处 |

**Plan C（零依赖兜底，只有在 npm 完全不可用时启用）**

用 `node:http` + 手写路由 + 服务端拼 HTML 字符串 + 内联 CSS/JS，仍实现同一套 API 契约（第 5 章）与三条演示；页面从 8 个降到 4 个（首页/结算/结果/我的）。启用时在 PROGRESS.md 注明「Plan C」，并在早上告诉用户页面数会少。

---

## 12. 切到真实 xjdao 的 10 分钟清单

**前置（只有用户能做）**

1. 用 xjdao 账号登录 https://xjdao.net/developer/oauth → 登记应用：名称「生态联盟」、HTTPS 回调 `https://<域名>/api/auth/xjdao/callback`、勾选 identity + profile + 发布公开帖子；拿到 client_id / client_secret；
2. 打开 https://xjdao.net/developer/payments → 注册收款应用：填 HTTPS 返回地址 `https://<域名>/rice/return`、选收款积分；拿到 RICE_PAYMENT_KEY 与积分 ID；
3. 准备公网 HTTPS：自有域名最稳；临时演示可用隧道（cloudflared/ngrok），隧道地址变化后需重填上面两处回调。

**切换（3 步）**

~~~ini
XJDAO_MODE=real
XJDAO_FRONTEND_ORIGIN=https://xjdao.net
XJDAO_API_ORIGIN=https://xjdao.net
XJDAO_CLIENT_ID=<你的>
XJDAO_CLIENT_SECRET=<你的>
XJDAO_REDIRECT_URI=https://<域名>/api/auth/xjdao/callback
RICE_API_BASE_URL=https://xjdao.net
RICE_CHECKOUT_ORIGIN=https://xjdao.net
RICE_PAYMENT_KEY=<你的>
RICE_POINT_ID=<你的积分ID>
RICE_RETURN_URL=https://<域名>/rice/return
APP_BASE_URL=https://<域名>
PUBLIC_SITE_URL=https://<域名>   # 只有它能让发帖带上 article
~~~

然后：重启服务 → 走一遍 D1（真实账号）→ 走一遍 D2（真实稻米，建议先用 1 稻米的小额商品）→ 走一遍 D3（真实帖子，确认 post_url 打开正常）。三步都不需要改代码。

---

## 13. 安全与禁止事项

1. 密钥只在 `.env.local` 与服务端；**前端 bundle、页面源码、日志里不得出现** RICE_PAYMENT_KEY / client_secret；
2. 不打印 `checkout_url` 令牌与 access_token；日志只允许打 orderId / externalOrderId / 状态；
3. 金额只由服务端从商品算，前端传金额一律丢弃；`amount` 传给 Rice 必须是字符串；
4. 不伪造支付成功：结果页只认服务端查单结果；
5. mock 页面必须明确标注「模拟环境」，不得伪装成真实 xjdao；
6. `.env.local`、`data/`、`node_modules/` 不进 git；
7. 不接入任何真实资金通道，不写真实银行卡/手机号；
8. 不改 `E:/ObFile` 下的任何文件（策划方案、草图都不动）。

---

## 14. 交付清单

| 文件 | 内容要求 |
| --- | --- |
| 站点 | 127.0.0.1:3000 可访问，三演示可点 |
| DEMO.md | 5 分钟演示稿：三段的点击顺序、预期画面、一句话讲解（模板见 14.1） |
| README.md | 3 条命令：install / dev / verify；端口；mock 与真实的切换入口 |
| PROGRESS.md | 每 30 分钟一行，含降级说明 |
| ROADMAP.md | 第 15 章的 M1~M8，勾选状态 |
| scripts/verify-demo.mjs | 7 case，退出码 0/1 |
| .env.example | 与 .env.local 同结构、无真实密钥 |

### 14.1 DEMO.md 模板

~~~markdown
# 生态联盟演示（5 分钟）
启动：node <pnpm> dev → 打开 http://127.0.0.1:3000

## 1. 登录（40s）
点右上「乡建DAO 登录」→ 同意 → 落到「我的」，指着 handle/sub 说：这是从乡建DAO 带过来的身份。
退出再登录一次，选「拒绝」，说明我们不会建立匿名会话。

## 2. 稻米支付（60s）
首页选「蔬菜菌菇」→ 西红柿 → 加两件 → 购物车 → 结算：应付 25.60 元 / 256 稻米。
点稻米支付 → 收银台确认 → 回站：已支付，流水号与五项核验。刷新三次，交付次数仍是 1。

## 3. 活动同步（40s）
首页「联盟动态」第一条 → 发布到 xjdao → 已同步 → 查看帖子（feed 里能看到）。
再点一次发布，还是同一帖。农场页重复一次。

## 4. 收尾（30s）
指页脚：演示环境、数据模拟、稻米为积分。说明下一步：切真实只需改 .env.local（第 12 章）。
~~~

---

## 15. 演示保护与 08:00 之后的 Goal 推进

### 15.1 冻结（S7 做，或三演示提前全绿时立刻做）

~~~powershell
git add -A; git commit -m "S7: demo freeze"; git tag demo-freeze
git branch evolution
git worktree add ..\生态联盟-evo evolution
~~~

- 演示线 = `D:\WorkSpace\生态联盟`（端口 3000，数据 data/db.json，**冻结后不再改**）；
- 开发线 = `D:\WorkSpace\生态联盟-evo`（端口 3001，数据 data/db.evo.json，素材同源）；
- 开发线**永不自动合并回演示线**；是否升级由用户看完演示决定；
- 开发线启动：`set PORT=3001` 后 `next dev -p 3001`，`.env.local` 里 APP_BASE_URL/REDIRECT/RETURN 同步改 3001。

### 15.2 回归门（每次提交前必跑）

~~~powershell
cd D:\WorkSpace\生态联盟-evo
node scripts/verify-demo.mjs http://127.0.0.1:3001
~~~

任何 case 变红 → `git reset --hard HEAD~1` 回滚，不继续。**三演示是硬约束，功能再多也不许弄红它们。**

### 15.3 ROADMAP（M1~M8，开工时创建 ROADMAP.md 并原样写入）

| M | 目标 | 验收 | 依赖 |
| --- | --- | --- | --- |
| M1 | 合规四页（用户协议/隐私/交易规则/社区规范）+ 下单与份额协议勾选 + 页脚链接 | 四页可访问；不勾选不能提交 | 无 |
| M2 | 双市场开关 + 认证闸门（种子认证数据） | 无证农场不出现在生态市场；切换有提示 | 无 |
| M3 | P4b 份额详情 + 配送日历（12 期可视化） | 从 P4 可进；日历可翻 | M1（协议勾选） |
| M4 | P6 搜索页 + 别名容错 | 搜「番茄」出西红柿 | 无 |
| M5 | P7 资质上传（本地存储）+ 运营审核最小页 | 上传→审核中→通过→市场可切 | M2 |
| M6 | 履约：运费模板、发货、物流单号、售后申请 | 订单详情出现运费与物流状态 | 无 |
| M7 | 指标字典公示页 + 「为什么排这里」解释 | /legal/rules 含五因子定义 | M1 |
| M8 | 佣金台账 + 月结 CSV（法币 3%、稻米 0%） | 导出文件与订单可核对 | 无 |
| Blocked | 真实分账/数字人民币/基金会接口/发票 | 写清楚「需用户提供资质」，不阻塞推进 | 外部 |

### 15.4 Goal 推进（如果环境支持 create_goal）

冻结后立刻建立：

~~~
objective = 在 D:\WorkSpace\生态联盟-evo 开发线按 ROADMAP.md 的 M1~M8 顺序实现策划方案剩余功能；每完成一项必须先跑 node scripts/verify-demo.mjs http://127.0.0.1:3001 且 7/7 PASS 才提交；不得修改演示线目录、不得停止或占用 3000 端口服务、不得修改 data/db.json；08:00-12:00 视为演示窗口，只做低 CPU 的编辑与测试；遇到需要外部资质/密钥的里程碑标记 blocked 并跳到下一项。
max_goal_rounds = 40
~~~

不支持 create_goal 时：每轮结束读 ROADMAP.md 的下一项继续，同样遵守上面的约束。

### 15.5 演示窗口硬规则

1. 08:00–12:00 不重启 3000 端口、不跑 `next build`、不批量生成图片；
2. 开发线的任何调试都打 3001；
3. 每次提交前跑回归；每晚 02:00 前把当天进度写进 PROGRESS.md；
4. 需要用户拍板的事（真实商户号、法务文本、基金会字段）只记录，不擅自决定。

---

## 16. 开工自检表（S0 前 3 分钟过一遍）

- [x] 我读过第 0、1、2 章，知道三条演示是什么； ✅ 2026-11-30
- [x] 我知道 08:00 是硬截止，S7 之后不许改代码； ✅ 2026-11-30
- [x] 我知道 mock 与真实只差 env，代码里不许出现 origin 常量； ✅ 2026-11-30
- [x] 我知道收银台必须挂在根路径 /point-checkout/，否则 origin+path 校验永远失败； ✅ 2026-11-30
- [x] 我知道 amount 必须是字符串、1 元 = 10 稻米； ✅ 2026-11-30
- [x] 我知道 article.url 在 http 环境下不能发； ✅ 2026-11-30
- [x] 我知道每冲刺必须 commit + 更新 PROGRESS； ✅ 2026-11-30
- [x] 我知道砍功能要写进 PROGRESS，不许静默省略； ✅ 2026-11-30
- [x] 我知道不许问用户，卡住就降级并记录。 ✅ 2026-11-30

> 全部勾选后，从 S0 开始。祝顺利。

