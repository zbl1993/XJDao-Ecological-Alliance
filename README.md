# 生态联盟 · 8 小时可演示站

消费者端演示站：生态农产品、CSA 份额农园、稻米支付（mock 乡建DAO + mock 稻米收银台）、联盟动态同步发帖。

- 演示线：`D:\WorkSpace\生态联盟`（端口 3000，数据 `data/db.json`，已打 tag `demo-freeze`）
- 开发线：`D:\WorkSpace\生态联盟-evo`（端口 3001，数据 `data/db.evo.json`，见 ROADMAP.md M1~M8）

## 3 条命令

```powershell
# 1) 安装依赖（Node 24 已装，pnpm 与 node 均用 DSH 自带运行时）
$node = "C:\Users\zbl_1993\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\node\bin\node.exe"
$pnpm = "C:\Users\zbl_1993\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\pnpm\bin\pnpm.mjs"
cd D:\WorkSpace\生态联盟
& $node $pnpm install

# 2) 启动（演示用 dev，不要用 build）
& $node $pnpm dev

# 3) 验收（另开一个窗口；7 个 case，退出码 0）
& $node scripts\verify-demo.mjs
```

打开 http://127.0.0.1:3000 。

## 另外两个自检

```powershell
# 类型检查
& $node node_modules\typescript\bin\tsc --noEmit

# ROADMAP 里程碑验收（开发线 3001；当前 70 PASS）
& $node scripts\verify-roadmap.mjs http://127.0.0.1:3001

# 浏览器端到端（可选；需先启动带调试端口的 Edge）
$edge = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
& $edge --headless=new --disable-gpu --remote-debugging-port=9222 --user-data-dir="$env:TEMP\edge-e2e" about:blank
& $node scripts\browser-e2e.mjs
```

浏览器 E2E 覆盖：D1 登录/刷新/退出、D2 加购/结算/收银台/回跳/刷新 3 次仍交付 1 次、D3 发布并在 feed 看到、控制台未捕获异常=0。

## 端口

- 演示线：**3000**（`data/db.json`），dev 启动；
- 开发线：3001（`data/db.evo.json`），`& $node $pnpm dev:evo`。

## mock 与真实的切换入口

只改 `.env.local`，代码零改动：

| 变量 | mock（默认） | real |
| --- | --- | --- |
| XJDAO_MODE | mock | real |
| XJDAO_FRONTEND_ORIGIN | http://127.0.0.1:3000/mock-xjdao | https://xjdao.net |
| XJDAO_API_ORIGIN | http://127.0.0.1:3000/mock-xjdao | https://xjdao.net |
| XJDAO_CLIENT_ID / SECRET | mock-client / mock-secret | 你在 xjdao 申请的值 |
| XJDAO_REDIRECT_URI | http://127.0.0.1:3000/api/auth/xjdao/callback | https://<域名>/api/auth/xjdao/callback |
| RICE_API_BASE_URL | http://127.0.0.1:3000/mock-xjdao | https://xjdao.net |
| RICE_CHECKOUT_ORIGIN | http://127.0.0.1:3000 | https://xjdao.net |
| RICE_PAYMENT_KEY / RICE_POINT_ID | mock-rice-key / mock-point-rice | 你的收款应用值 |
| RICE_RETURN_URL | http://127.0.0.1:3000/rice/return | https://<域名>/rice/return |
| APP_BASE_URL | http://127.0.0.1:3000 | https://<域名> |
| PUBLIC_SITE_URL | （空，http 环境不发 article） | https://<域名> |
| DB_FILE | db.json（默认） | 按需 |

切换后重启服务，按指南第 12 章走一遍 D1/D2/D3 即可。

## 目录速览

- `app/` 页面与 API（App Router）：首页 / csa / category/[cat3] / shop/[farmId] / cart / checkout / order/[orderId] / me / search 占位 / mock-xjdao / point-checkout/[token] / rice/return / api/*
- `components/` 8 个演示组件 + ProductArt（按 id 生成渐变占位图，无外链图片）
- `lib/` db / session / xjdao / rice / posts / orders / fulfill / catalog / base
- `seed/` 目录树（16/12/79）与内容种子（5 农场 / 30 商品 / 3 份额 / 6 活动）
- `data/db.json` 运行时数据（git 忽略；删掉即重置演示）
- `scripts/verify-demo.mjs` 7 个验收 case；`scripts/browser-e2e.mjs` 浏览器端到端

## 交付文档

- `DEMO.md` 5 分钟演示稿
- `ACCEPTANCE.md` 验收报告（判据逐条证据 + 已知降级）
- `ROADMAP.md` M1~M8（08:00 后在开发线推进）
- `PROGRESS.md` 施工记录

## 重置演示数据

```powershell
& $node scripts\reset-demo.mjs            # 演示线
& $node scripts\reset-demo.mjs db.evo.json # 开发线
```
刷新页面后自动按种子重建（mock 钱包回到 1000 / 500 稻米）。
