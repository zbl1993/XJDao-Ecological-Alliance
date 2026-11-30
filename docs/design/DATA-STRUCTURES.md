# 数据结构完善/补齐台账（完整版 → 演示线）

> 目标：逐项补齐完整版各业务域的数据结构；每完成一项：tsc/预热/回归（83 PASS + 7/7 + E2E 8/8）→ **fast-forward 合并到演示线 master** → 在 3000 复验 → 记录本台账。
> 合并方式：`git -C "D:\WorkSpace\生态联盟" merge --ff-only evolution`，随后重置/回填演示线数据并复验。

## 完成项

| # | 数据域 | 结构 | 状态 | 合并 | 证据 |
| --- | --- | --- | --- | --- | --- |
| 10 | 合规文档 | `LegalDocument`（slug/title/version/updatedAt/effectiveAt/status/intro/sections/updatedBy/createdAt）+ `Db.legalDocuments` | ✅ | 已合并 master `b14b34b` | 5 份文档迁移落库；合规页/关于页改为读 DB；`GET /api/legal/[slug]` 公共读取、`GET/POST /api/admin/legal` 版本/状态管理；修复客户端误引 node:fs 的构建错误（协议版本改从 seed/legal 读取）。lisi 实测 5 文档 6/6/7/4/6 节。 |
| 9 | 搜索别名 | `SearchAlias`（alias/targets/weight/enabled/updatedAt）+ `Db.searchAliases` | ✅ | 已合并 master `e16e78e` | 迁移时从 seed 落库 22 条；搜索扩展改为读 DB；`GET/POST /api/admin/search-aliases` 可启停/维护。实测关闭「番茄」别名后搜不到露天西红柿，恢复后恢复命中。 |
| 8 | 配送计划实例 | `DeliverySchedule`（userId/orderId/shareId/farmId/periodIndex/plannedDate/plannedAt/actualAt/status/note）+ `Db.deliverySchedules` | ✅ | 已合并 master `8a1eda9` | 份额支付成功（稻米核验/法币）自动生成逐期计划（与份额详情日历同源）；订单详情新增「配送计划（N 期）」卡片；实测 s1 生成 12 期（2026-12-04 起）。截图 `.qa/data-delivery-schedule.png` |
| 7 | 通知偏好 | `NotificationPreference`（userId/channel/type/enabled/updatedAt）+ `Db.notificationPreferences` | ✅ | 已合并 master `9232c10` | 3 渠道 × 5 类型矩阵；消息页开关 UI；`GET/POST /api/notifications/preferences`；appendNotification 写入前读取偏好（类型优先于 all，默认开启）。实测关闭 payment/inbox 后下单，通知数不变 118→118。截图 `.qa/data-notification-prefs.png` |
| 6 | 认证历史 | `CertificationHistoryEntry`（farmId/requestId/action/at/actorSub/snapshot/note/meta）+ `Db.certificationHistory` | ✅ | 已合并 master `6d72f32` | 提交认证/审核通过/驳回/市场切换自动留痕；后台审核台「认证变更历史」与我的资质页展示；旧库从 certRequests 迁移回填。截图 `.qa/data-cert-history.png` |
| 5 | 佣金结算 | `CommissionSettlement`（month/generatedAt/generatedBy/rows/totals/exportedAt/exportCount）+ `Db.commissionSettlements` | ✅ | 已合并 master `4186fb7` | POST/ GET /api/admin/commission/settlement；导出 CSV 前生成/刷新快照并记录导出次数；后台增加月结快照卡与最近快照列表；刷新快照覆盖同月并保留导出记录。截图 `.qa/data-commission-settlement.png` |
| 4 | 额度/限售 | `QuotaRule`（farmId/cat3/limit/period）+ `QuotaUsage`（periodKey/used）落库 | ✅ | 已合并 master `08ed06a` | 规则由 seed 迁移进 DB；支付成功累计用量（稻米核验/法币）；分类/结算校验读 DB 规则 + 订单实时用量；`GET /api/admin/quota` 返回规则/镜像用量/订单对账三方数据。quotaUsages 迁移时从已支付订单重建。 |
| 3 | 售后处理历史 | `AfterSalesRequest.history`：每次提交/审核追加 {status,at,actorSub,reply} | ✅ | 已合并 master `41f1af7` | 提交时写 pending、审核时追加 approved/rejected；订单页售后卡与后台处理台展示「处理流转」；旧库 migrate 自动补 1 条历史。截图 `.qa/data-as-history.png` |
| 2 | 订单状态事件 | `OrderEvent` + `Db.orderEvents`：orderId/type/at/actorSub/meta；下单/支付/支付失败/过期/发货/延迟/签收/退款/售后/评价全事件 | ✅ | 已合并 master `453e8fb` | API 返回 events；订单页时间线改由事件派生 + 可展开「订单事件记录」；旧库 migrate 自动回填（开发线 16 条/7 单，演示线回填 34 条；演示线通知 24 条）。3000 复验：demo 7/7 / roadmap 83 PASS / E2E 8/8。截图 `.qa/data-order-events.png` |
| 1 | 通知 / 站内信 | `Notification` + `Db.notifications`：userId/sub/type/title/body/orderId/readAt/createdAt/channel/meta | ✅ | 2026-11-30 | 支付/发货/延迟/签收/售后提交/售后审核自动写入；`GET/POST /api/notifications`；消息页改为读结构 + 全部标记已读；悬浮条未读数；旧库 migrate 自动回填。截图 `.qa/data-ntf-messages.png` |


| 12 | 反馈工单 | `FeedbackTicket`（userId/sub/type/content/orderId/contact/status/createdAt/updatedAt/handledAt/replies[]）+ `Db.feedbackTickets` | ✅ | 已合并 master `da2ae5b` | 反馈表单落库 + 工单号回显；`GET/POST /api/feedback`、管理列表/状态回复 PATCH；反馈页「我的反馈工单」展示状态与客服回复。实测提交→lisi 标记已回复并回复→用户端可见。截图 `.qa/data-feedback-tickets.png` |
| 11 | 地址簿 | `Address`（userId/receiverName/phone/province/city/district/detail/isDefault）+ `Db.addresses`；订单快照 `deliveryAddress` | ✅ | 已合并 master `50be267` | `GET/POST /api/addresses`、`POST /api/addresses/[id]/default`；结算页地址卡可选/默认标记，下单写入订单地址快照；订单详情展示收货地址。实测创建地址→下单→订单快照一致。截图 `.qa/data-address-checkout.png` |

## 待补齐（按顺序）

| # | 数据域 | 计划结构 | 说明 |
| --- | --- | --- | --- |

| 3 | 售后处理历史 | `AfterSalesRequest.history: {status,at,actorSub,reply}[]` | 保留多次流转，而非只存最终状态 |








## 合并与回滚

- 演示线 master 与 evolution 同源，可 fast-forward；每次合并后在 3000 跑：
  `node scripts/warm-routes.mjs http://127.0.0.1:3000` → `verify-demo` → `verify-roadmap` → `browser-e2e`。
- 数据结构新增一律带 migrate 默认值/回填，确保旧 `data/db.json` 可直接升级。
- 回滚：`git -C "D:\WorkSpace\生态联盟" reset --hard <上一提交>`，重启 3000。


## 完成情况

- 13 项数据结构全部完成，逐项 fast-forward 合并演示线 master，并在 3000 复验 demo 7/7 + roadmap 83 PASS + E2E 8/8。
- 两条线数据已重置为干净种子；服务健康（3000/3001 = 200）。
- 合并要点：新增集合均带初始种子 + migrate 默认值/回填；演示线旧数据可自动升级。


## 商品目录 / 农场数据扩充（2026-11-30）

- 目录：16 个一级目录；非蔬菜类新增 48 个二级目录、92 个真实三级品类，三级目录合计约 244 个（覆盖米面粮油、肉禽蛋、水产、水果、坚果、茶叶、药食、宠物、洗护、衣物、家居、园艺等）。
- 农场：新增 140 家县级生态农场，覆盖 34 个省级行政区、包含真实省/市/县地名（seed/geo.ts），生态市场合计 144 家；farm5 仍为唯一无证农家市场农场（保持隔离规则）。
- 商品：按三级目录自动生成 2 件商品（跳过已有商品的三级目录与苹果），生态市场商品由 33 件增至 476 件；价格/规格/评分/销量按品类生成。
- 份额：新增 10 个份额（CSA 农场）。
- 验证：3001 上 roadmap 83 PASS、demo 7/7、E2E 8/8；演示线合并后同源。
