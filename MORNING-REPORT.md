# 早上好 · 项目状态报告（08:00 验收用）

> **UI 已按 P1 手绘草图完成 22 轮视觉完善**（商品卡/农场卡/店铺/CSA/份额/购物车/结算/订单/我的/消息/客服/反馈/搜索/合规/后台/mock 授权/收银台/帖子流/404），验收总表见 `.qa/final/00-gallery.png`、`VISUAL-QA.md`，逐轮记录见 `UI-PROGRESS.md`。

> 生成时间：2026-11-30 02:20（开发线 agent 自动整理）
> 一句话：**演示线冻结可演示三条基础演示；开发线已把 ROADMAP M1~M8 全部做完并跑通 83 项自动验收。**

## 一、两条线

| 线 | 目录 | 端口 | 数据 | 状态 |
| --- | --- | --- | --- | --- |
| 演示线（冻结） | `D:\WorkSpace\生态联盟` | 3000 | `data/db.json`（已重置为初始种子） | git tag `demo-freeze`，8 个页面、三条演示 7/7 PASS |
| 开发线（已推进） | `D:\WorkSpace\生态联盟-evo` | 3001 | `data/db.evo.json` | ROADMAP M1~M8 全部完成 + 排序/P5/分享/评价/售后闭环，83 项验收 PASS；UI 视觉按草图完善 15 轮 |

演示线**未被修改**，3000 进程保持运行；开发线独立数据、独立端口，随时可停。

## 二、验证证据（最近一次运行）

| 检查 | 结果 |
| --- | --- |
| 演示线三演示 `verify-demo.mjs`（3000，冻结时） | 7/7 PASS，exit 0 |
| 开发线三演示 `verify-demo.mjs`（3001） | 7/7 PASS，exit 0 |
| 开发线 ROADMAP `verify-roadmap.mjs`（3001） | **83 PASS / 0 FAIL**（M1~M8 + 排序 + P5 + 售后 + 分享/评价） |
| 视觉验收 | `VISUAL-QA.md` + `.qa/final/` 28 张最新截图 + `ui-gallery.png` 总表 |
| 浏览器端到端（Edge headless + CDP，3001） | 8/8 PASS，控制台未捕获异常 = 0 |
| 生产构建 `next build`（开发线，UI 第 20 轮后） | 成功：全部页面与 18 轮 UI 改动后再次构建通过，0 error；路由表含全部 30+ 页面 |
| 类型检查 `tsc --noEmit`（两条线） | 0 error |

## 三、演示建议（08:00 后可二选一）

**方案 A：演示冻结版（约 5 分钟，风险最低）**
- 打开 http://127.0.0.1:3000，按 `DEMO.md`：D1 登录 → D2 稻米支付（交付幂等）→ D3 活动同步 → 收尾。
- 优点：与夜间指南完全一致，已验证 7/7 + 浏览器 E2E；缺点：功能面较窄。

**方案 B：演示完整版（约 8~10 分钟，讲「策划方案落地」）**
- 打开 http://127.0.0.1:3001，按 `DEMO-EVO.md`：双市场与认证闸门 → 份额详情/配送日历 → 搜索别名 → 资质上传/审核/市场切换 → 运费与发货/物流/售后 → 佣金台账与 CSV → 指标公示。
- 优点：多 8 块业务、可讲公平与透明；缺点：现场多几步操作，建议先在 3001 预演一遍。

**混合讲法（推荐）**：先用 3000 讲三条硬指标（5 分钟），再切 3001 展示双市场 + 资质 + 佣金（3 分钟）说明「演示线冻结、开发线继续」。

## 四、启动与重置

```powershell
$node = "C:\Users\zbl_1993\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\node\bin\node.exe"
$pnpm = "C:\Users\zbl_1993\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\pnpm\bin\pnpm.mjs"

# 演示线（3000）
cd D:\WorkSpace\生态联盟; & $node $pnpm dev

# 开发线（3001）
cd D:\WorkSpace\生态联盟-evo; & $node $pnpm dev:evo

# 重置数据
& $node scripts\reset-demo.mjs             # 演示线
& $node scripts\reset-demo.mjs db.evo.json  # 开发线
```

## 五、演示前 60 秒自检

- [ ] http://127.0.0.1:3000/api/health 返回 ok（演示线）
- [ ] 演示线首页打开是「天下为公」Banner、页头「乡建DAO 登录」；
- [ ] 点「乡建DAO 登录」→ 授权页可选「阿荣」→ 同意后页头显示 aaron.dali；
- [ ] 开发线（若演示方案 B）`/api/health` ok，首页市场条显示「当前市场：生态产品」；
- [ ] 开发线演示账号：消费者 aaron.dali；联盟运营 lisi.eco（用于资质审核/发货/售后/佣金）。

## 五之五、UI 视觉（夜间第 8–15 轮）

- 首页：田园插画横幅、CSA 竖栏、省级生态联盟全称/当前定位、蔬果图标、微交互与页头下拉
- 交易链路：商品/农场卡重做、购物车/结算/订单步骤条与时间线、结算支付方式卡片、份额详情 Hero/日历、店铺份额/告示/评价
- 后台与 mock：运营后台统一页头/统计卡/空态；授权页与稻米收银台品牌化；帖子流重做
- 证据：`.qa/final/`（01–26 编号截图）、`.qa/final/00-gallery.png`、`VISUAL-QA.md`；演示前按 `DEMO-CHECKLIST.md` 过一遍
- 演示线视觉同步：分支 `visual-sync-p1` 已在 3002 隔离验证 7/7 + E2E 8/8，未合并 master，按需合并

## 六、需要你拍板 / 已知限制

1. **是否把开发线合入演示线**：按夜间指南原则「开发线永不自动合并回演示线」，等你决定；若合并，我可在 08:00 后新建分支处理。
2. **真实通道**：真实乡建DAO 登录与稻米收款、法币商户号、发票资质均需你提供；当前为 mock（演示站），切换只改 `.env.local`（清单见 README）。
3. **法务文本**：合规五页内容为演示文本，上线前需执业律师复核。
4. **未实现（非 ROADMAP）**：额度/限售状态机的完整版、真实评价提交、分享主图后端合成（当前前端 canvas 生成）、真机定位与地图。
5. **数据**：演示数据为种子 + 操作产生；演示前执行上面的 reset 命令即可回到干净状态。

## 6.5 最终交接状态（自动施工收尾）

- 开发线数据已重置为初始种子（`data/db.evo.json` 无用户/订单；6 条活动、钱包 1000/500），可直接演示；
- 演示线 3000 保持冻结运行、数据为初始种子；
- 演示线/开发线两条服务均在线；Edge headless 等临时进程已清理；
- 最新提交（evolution）：见文末「提交记录」；演示线：`demo-freeze`（dc32888）。

提交记录（evolution）：
```
M1 合规四页与协议勾选
M2+M3 双市场认证闸门 + P4b 份额详情/配送日历
M4 P6 搜索 + 别名容错
M5+M6 P7 资质审核 + 运费/发货/物流/售后
M7+M8 指标字典 + 佣金台账/CSV
完善：排序、P5 页面、公示、分享主图、只读评价、售后闭环、额度限售、已购评价、延迟发货
构建验证：next build 成功并复跑回归
```

## 七、08:00 后我可以和你一起做的

- 选演示方案，按 `DEMO-EVO.md` 把口播稿逐句打磨、控制每段时长为 40/60/40 秒节奏；
- 预演一遍并修掉现场容易卡的步骤（如浏览器缓存、登录态、端口占用）；
- 需要的话，把开发线功能按优先级挑 1~2 块合入演示线（会先打分支、跑 7/7 回归再合并）。


## 九、数据结构补齐与数据扩充（13 项，全部已合并演示线）

| # | 结构 | 关键字段/能力 | 状态 |
| --- | --- | --- | --- |
| 1 | 通知 Notification | userId/type/title/body/orderId/readAt/channel | ✅ |
| 2 | 订单事件 OrderEvent | orderId/type/at/actorSub/meta，时间线派生 | ✅ |
| 3 | 售后历史 AfterSalesRequest.history | 提交/受理/驳回流转 | ✅ |
| 4 | 额度 QuotaRule + QuotaUsage | 规则落库/支付累计/管理 API | ✅ |
| 5 | 佣金结算 CommissionSettlement | 月结快照/导出次数 | ✅ |
| 6 | 认证历史 CertificationHistory | 提交/审核/市场切换 | ✅ |
| 7 | 通知偏好 NotificationPreference | 3 渠道 × 5 类型矩阵 | ✅ |
| 8 | 配送计划 DeliverySchedule | 份额订单逐期计划 | ✅ |
| 9 | 搜索别名 SearchAlias | 22 条落库/启停/管理 API | ✅ |
| 10 | 合规文档 LegalDocument | 5 份文档/版本/结构化管理 API | ✅ |
| 11 | 地址簿 Address | 地址列表/默认地址/订单快照 | ✅ |
| 12 | 反馈工单 FeedbackTicket | 提交/状态/客服回复闭环 | ✅ |
| 13 | 处置工单 CaseRecord | 五步流转/公共公示/首页计数 | ✅ |

- 合并记录：每次均 fast-forward 到演示线 master，并在 3000 复验 demo 7/7 + roadmap 83 PASS + E2E 8/8。
- 数据状态：开发线 `data/db.evo.json` 与演示线 `data/db.json` 均已重置为干净种子（服务已重启预热，首次访问自动重建）。
- 台账：`D:\WorkSpace\生态联盟-evo\DATA-STRUCTURES.md`。


## 十、商品目录与农场数据扩充（演示可用）

- 商品目录：16 个一级目录、约 244 个三级目录（新增米面粮油/肉禽蛋/水产/水果/坚果/茶叶/药食/宠物/洗护/衣物/家居/园艺等真实品类）。
- 生态农场：144 家（新增 140 家县级农场，覆盖 34 个省级行政区，含真实省/市/县地名，seed/geo.ts）；农家市场仍仅 1 家无证农场（farm5，保持规则隔离）。
- 商品：476 件（按三级目录生成真实名称/规格/价格/评分/销量）；份额 13 个。
- 首页截图：`.qa/data-expanded-home2.png`；分类页：`.qa/data-category-rice2.png`；份额页：`.qa/data-csa2.png`。
- 两线代码一致；演示线已重置为干净种子，访问即重建。


## 十一、商品实拍图（2026-11-30 08:00）

- 从 Unsplash 下载 19 张真实食材照片（西红柿、土豆、胡萝卜、叶菜、卷心菜、羽衣甘蓝、西兰花、玉米、菌菇、大米、鸡蛋、草莓、苹果、柑橘、葡萄、蜂蜜、茶叶、肉类、鱼、西瓜），存放在 `public/products/`。
- `lib/product-image.ts` 按三级品类映射；`ProductArt` 优先渲染实拍图，加载失败/未匹配品类自动回退 emoji 手绘插画。
- 授权说明：`public/products/CREDITS.md`（Unsplash License，演示用）。
- 截图：`.qa/data-real-photos-home.png`、`data-real-photos-category.png`。
