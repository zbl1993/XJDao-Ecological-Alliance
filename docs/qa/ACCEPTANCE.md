# 验收报告 · 生态联盟 8 小时演示站

> 历史验收记录：对应 2026-11-30 的演示线/开发线分工；当前仓库已收束为单线 3000，运行方式见根 [README.md](../../README.md)。文中绝对路径为当时环境。

- 验收对象：`D:\WorkSpace\生态联盟`，http://127.0.0.1:3000
- 依据：`docs/design/implementation-guide.md` §0.3 判据 + 第 9 章 verify-demo（7 case）
- 结论：**三条演示全部可点通；7/7 验收 PASS；浏览器端到端 8/8 PASS，控制台 0 异常。**

## 1. 判据核对（指南 §0.3）

| # | 判据 | 结果 | 证据 |
| --- | --- | --- | --- |
| 1 | `curl -s http://127.0.0.1:3000/api/health` 返回 ok | ✅ | `{"ok":true,"mode":"mock","time":"...","db":"ok"}` |
| 2 | 浏览器走完 D1/D2/D3，不白屏、控制台无未捕获异常 | ✅ | `node scripts/browser-e2e.mjs` → 8 PASS / 0 FAIL，console/page errors = 0 |
| 3 | `node scripts/verify-demo.mjs` 输出 7 个 PASS，退出码 0 | ✅ | `SUMMARY 7/7 PASS in 1.7s`，exit=0 |
| 4 | 断网也能演示（图片/字体/接口都在本机） | ✅ | 源码外链 0 条；渲染 HTML 外部资源引用 0 条；图片由 ProductArt 按 id 生成 CSS 渐变；字体 system-ui |
| 5 | `DEMO.md` 有 5 分钟演示脚本 | ✅ | DEMO.md（登录 / 支付 / 活动同步 / 收尾四段） |

## 2. verify-demo.mjs 七个 case（最近一次运行）

```
PASS 1/7 health (mode=mock)
PASS 2/7 D1 login (handle=aaron.dali, sub=aaron)
PASS 3/7 D1 negative (auth_error + 401)
PASS 4/7 D2 pay (order=ord_1f47d53638d7729435dd3b72, amountRice=256)
PASS 5/7 D2 idempotent (deliveryCount=1)
PASS 6/7 D2 negative (verify_failed, order=unpaid)
PASS 7/7 D3 publish (uri=xjdao://post/post_4ac9454692)
SUMMARY 7/7 PASS in 1.7s
```

## 3. 浏览器端到端（Edge headless + CDP，真实点击）

```
PASS D1 登录走通 (handle=aaron.dali)
PASS D1 刷新不掉线
PASS D1 退出后回到未登录
PASS D2 加购与小计正确 (¥25.60 / 256 稻米)
PASS D2 支付成功并交付 1 次
PASS D2 刷新 3 次仍只交付 1 次
PASS D3 发布到 xjdao 并能在 feed 看到
PASS 页面无未捕获异常 (console/page errors = 0)
BROWSER SUMMARY 8 PASS / 0 FAIL; console errors=0
```

截图（本地证据，git 忽略）：`.qa/e2e-home.png`、`e2e-checkout.png`、`e2e-order.png`、`e2e-me.png`、`e2e-feed.png`。

## 4. 三条演示逐条核对

### D1 乡建DAO 登录
- 页头「乡建DAO 登录」→ mock 授权页展示应用名 / 回调地址 / 三项 scope（identity、profile、posts:write）/ 两个测试账号；
- 选阿荣 → 同意 → 回到站点，页头显示 aaron.dali；/me 显示 handle=aaron.dali、sub=aaron、登录方式=乡建DAO、scope 三项、令牌过期时间；
- 刷新不掉线；退出后 /api/me=401；错误 state 回 /me?auth_error= 且不建会话。

### D2 稻米交易
- 未登录点结算 → 引导登录；登录后西红柿 ×2 → 购物车 ¥25.60 / 256 稻米；
- 稻米支付 → mock 收银台（深色卡片、模拟环境标识、收款方、余额）→ 确认 → 回跳 /order；
- 订单已支付、流水号、五项核验全绿、交付次数 1；刷新 3 次仍为 1；
- 篡改本地 amountRice 再回跳 → 核验失败、订单不交付；过期订单支持「重新支付」（新 externalOrderId，沿用同一订单）。

### D3 活动同步
- 首页「联盟动态」或农场页「农场活动」→ 发布到 乡建DAO → 显示「已同步 · 查看帖子」；
- 帖子在 /mock-xjdao/feed 可见（作者 aaron.dali）；重复发布返回同一 uri，不产生第二条；
- 缺 posts:write 时接口返回 need_scope + 授权链接，前端给「需要授权发帖」按钮。

## 5. 已知降级 / 未做（写给早上验收的人）

| 项 | 处置 | 原因 |
| --- | --- | --- |
| next build 未执行 | dev 模式交付 | 保护正在播放演示的 3000 进程；typecheck 0 error，指南称 build 仅加分项 |
| create-next-app 未使用 | 手工锁定 next 15.5.7 / react 19.1.0 / tailwind 3.4.18 | registry 下载速度极慢，按指南 §2.2 失败处理 |
| sharp 构建脚本被忽略 | 不安装 | 不使用 next/image，sharp 为可选依赖 |
| P5a~P5e、P6 搜索、P7 资质 | 静态占位 / 弹「演示中」 | 指南 §1 要求砍掉，不服务三条演示；/search 给占位页不白屏 |
| 其余 15 个一级目录 | 每级 1~2 二级、每二级 2~4 三级 | 指南 §3.3 允许；蔬菜菌菇按 16/12/79 全量照抄 |
| 真实 xjdao / 真实稻米 | 未接，mock 优先 | 需用户提供 HTTPS 回调域名、client_id/secret、收款 key；切换清单见 README |
| 双市场（生态/农家） | 仅保留切换 UI + 提示 | v0.5 的认证闸门属 ROADMAP M2；农家市场未开放 |
| next build / 生产部署 | 无 | 演示窗口内不跑 build（§15.5） |

## 6. 开发线（evolution / 3001）冒烟

按指南 §15.1~15.2 建立开发线并跑一次回归门：

```
D:\WorkSpace\生态联盟-evo   （git worktree，分支 evolution，端口 3001，DB_FILE=db.evo.json）
GET http://127.0.0.1:3001/api/health → {"ok":true,"mode":"mock","db":"ok"}
& $node scripts\verify-demo.mjs http://127.0.0.1:3001 → SUMMARY 7/7 PASS in 10.6s，exit=0
```

冒烟结束后已关闭 3001 与 headless Edge，只保留 3000 演示进程（遵守 §15.5 演示窗口硬规则）。

## 7. 复跑方式

```powershell
cd D:\WorkSpace\生态联盟
$node = "C:\Users\zbl_1993\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\node\bin\node.exe"
& $node scripts\verify-demo.mjs          # 7/7 PASS，退出码 0
# 可选：浏览器端到端（需先按 README 启动 Edge 调试端口）
& $node scripts\browser-e2e.mjs
```

重置演示数据：删除 `data\db.json`（mock 钱包回到 1000 / 500 稻米）。

## 8. P2 / P3 / P4 页面完成验收（2026-11-30 · 以 P1 首页为基准）

| 页面 | 交付要点 | 证据 |
| --- | --- | --- |
| P2 `/csa` | 栅格与页头/右侧栏对齐 P1（max-w-1600 + 右侧为悬浮条留 92px）；农场卡按「主图标·名称·地点·份额类型·好评率」重排，补稻米/信用/受限角标；4 个排序键可切换，价格按最低在售份额价并支持升降；受限农场「已达联盟约定销售量」置角标并硬性后移；右栏「CSA 明星农场」固定四维默认排序 | `.qa/final-p2b.png` |
| P3 `/category/:cat3` | 5 个排序键（联盟扶持只占位不改序）；商品卡 1:1 主图 + 名称/价格/好评率（评价数）/所属农场，联盟扶持右上、稻米左上；受限商品灰度后移，hover 与点击均给出「该份额农场已达联盟约定销售量，请选择其他商品购买。」；右栏「附近相关的生态农场」按距离单列并以 📍云南·大理 标注 | `.qa/final-p3.png`、`.qa/verify-p3-limited-hover.png` |
| P4 `/shop/:farmId` | 独立店铺页头（店名 50%→30px 缩放、市场角标、店内搜索、分享Ta的农场、去其他份额农园、我的CSA份额；隐藏市场切换）；左侧 16 项目录与中部二级/三级分区复用 P1 同一组件、数据限本店；Banner 商户 slogan + 主 CTA「购买CSA份额」；右栏商户 slogan + SLOGAN 竖条 + ≥3 张店铺告示（侧滑杆）；店内搜索只命中本店商品，点三级目录在本店筛选 | `.qa/final-p4.png`、`.qa/verify-shop-rural.png` |

- 校验：`npx tsc --noEmit` exit 0；`/`、`/csa`、`/category/:cat3`、`/shop/:farmId`、`/shop/:farmId?q=`、`/csa?market=rural` 均 200；三页控制台 0 未捕获异常。
- 交互抽查：店铺页点「菠菜」→「本店 · 菠菜」1 件；`?q=菠菜` → 1 件；`/csa?sort=price&order=desc` 受限农场仍在末位（[398,398,128,88,228]）；P3 `?sort=support` 顺序与默认一致。

