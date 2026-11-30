# 视觉验收总表（参考 P1 手绘草图）

> 历史视觉验收记录。截图保存在本地 `.qa/`（已被 `.gitignore` 忽略，未纳入仓库）；本文保留验收清单与结论。

> 生成：UI Round 7 · 2026-11-30 · 开发线 3001
> 截图目录：`.qa/final/`（编号归档，33 项；1600 宽，关键页 1280/1366/1920 校验）· 拼图 `.qa/final/00-gallery.png`（同时保留 `.qa/ui-gallery.png`）

## 设计基准（与草图对齐后统一）

| 项 | 取值 |
| --- | --- |
| 底色 | 米白 `#FBF8F2` / 卡片纯白 `#FFFFFF` |
| 主色 | 生态绿 `#2F7D4F`；辅助暖棕 `#8C6A48`；提示橙 `#E08A2E` |
| 圆角 | 卡片 8px；图片 10px；大容器/弹层 12–16px；圆形徽标 |
| 阴影 | 卡片 `0 8px 20px rgba(35,39,46,.06)`；Hero/后台页头更深 |
| 字体 | 标题 28–34px 600；区块标题 20px 600（左侧 3px 绿色竖条）；正文 13–15px；辅助 11–12px |
| 图标 | 前台商品/目录：蔬果 emoji（离线）；功能入口：线性 SVG（铃铛/悬浮条）；后台/头像：首字母渐变徽章 |
| 结构 | 前台三栏（目录 / 内容 / 省份+公示）+ 右侧悬浮条；交易页最大 900–1000px 居中；后台统一页头 |

## 页面清单

| # | 页面 | 状态 | 截图 | 说明 |
| --- | --- | --- | --- | --- |
| 1 | P1 首页 | ✅ | ui9-home.png / ui20-activity.png | 插画横幅（天下为公）、16 目录、CSA 竖栏、省级生态联盟（云南置顶）、蔬果图标、联盟动态卡片 |
| 2 | P2 CSA 份额农园 | ✅ | ui2-csa.png | 农场卡渐变头图、信用徽章、明星农场、配送/退款/认证说明 |
| 3 | P3 分类商品页 | ✅ | ui3-category.png | 商品卡（emoji 大图/角标/价格/好评）、排序条、同目录推荐、CSA 推广条 |
| 4 | P4 农场店铺 | ✅ | ui12-shop.png / ui19-shop-bottom.png | 店铺 Banner（头像/徽章/插画）、商品网格、本店份额卡、彩色告示、评价头像卡 |
| 5 | 份额详情 | ✅ | ui14-share.png | 农场色 Hero（徽章/插画/农场链接）、渐变价格卡、协议勾选、配送日历 |
| 6 | 搜索结果 | ✅ | ui7-search.png | 搜索 Hero、热门词、结果筛选条、空态 |
| 7 | 购物车 | ✅ | ui5-cart.png / ui9-cart-empty.png | 步骤条、结算摘要、推荐；空态插图 |
| 8 | 结算 | ✅ | ui6-checkout.png | 支付方式卡片、协议区、吸顶摘要、禁用按钮对比度 |
| 9 | 订单详情 | ✅ | ui9-order.png | 四步进度条、状态时间线、五项核验、评价/售后 |
| 10 | 我的 | ✅ | ui5-me.png | 身份卡、统计、订单列表、运营工具入口 |
| 11 | 我的农场资质 | ✅ | ui10-me-cert.png | 商户中心 Hero、认证状态、市场切换 |
| 12 | 消息 | ✅ | ui7-messages.png | 分类筛选、图标卡片、订单跳转 |
| 13 | 联盟客服 | ✅ | ui7-support.png | Hero、渠道卡、手风琴 FAQ |
| 14 | 反馈 | ✅ | ui7-feedback.png | 双栏表单 + 处理流程 |
| 15 | 合规五页 | ✅ | ui7-rules.png | 文档头（版本/日期/律师复核）、右侧目录、阅读版式 |
| 16 | mock 授权页 | ✅ | ui6-authorize.png | 品牌头、应用⇄账号、权限卡、账号选中态 |
| 17 | 稻米收银台 | ✅ | ui6-cashier.png | 深色渐变、余额卡、大金额、状态提示 |
| 18 | 乡建DAO 帖子流 | ✅ | ui10-feed.png | 品牌头、统计胶囊、帖子卡、幂等标记、空态 |
| 19 | 运营后台 ×4 | ✅ | ui8-admin-*.png / ui18-admin-cert-empty.png | 统一页头/导航/操作人/统计卡；空态插图与说明；资质、发货、售后、佣金 |
| 20 | 404 / 空态 | ✅ | ui9-404.png | 保留页头页脚 + 快捷入口 |
| 21 | 1280 宽校验 | ✅ | ui8-home-1280.png | 三栏无溢出 |

## 一致性检查项

- [x] 所有区块标题统一「3px 绿色竖条 + 20px 加粗」
- [x] 所有卡片统一圆角/边框/阴影；可点击卡片 hover 浮起或描边
- [x] 商品/目录图标离线可用（无外链图片请求）
- [x] 空态均有插图 + 文案 + 下一步入口（购物车/搜索/消息/feed/后台）
- [x] mock 环境标识：页头「mock-xjdao」、收银台「模拟环境」、footer 演示声明
- [x] 禁用态按钮与只读提示对比度可读
- [x] 1280 宽三栏布局无横向溢出
- [ ] 搜索输入联想（二期）
- [ ] 悬浮条在低分辨率高度（<800）下吸顶位置（当前 top 240px）

## 回归证据

> 改完代码后先跑 `node scripts/warm-routes.mjs http://127.0.0.1:3001` 预热 31 条路由（含 /api/me、/api/products 等 API 探针），再跑 verifier；若 E2E 首次仍报 `Connection closed`（Next dev RSC 编译产物），重跑一次即可（已验证）。

- `scripts/verify-roadmap.mjs`（3001）：83 PASS / 0 FAIL
- `scripts/verify-demo.mjs`（3001）：7/7 PASS
- `scripts/browser-e2e.mjs`：8/8 PASS，console/page errors = 0
- `tsc --noEmit`：0 error
- `next build`（UI 完成后）：成功，0 error
- 宽屏校验：1920×1080 首页 / 1280×900 分类页（截图 `.qa/final/28-home-1920.png`、`29-category-1280.png`）

## 本轮修复

- 页头搜索占位改为中文「搜索商品 / 店铺 / 目录…」
- 「我的农场资质」加商户中心 Hero（名下农场/已认证数/即时审核提示）
- 后台发货台补「仅展示最新 20 笔」说明
- E2E 在 /me 等待「身份信息」而非页头 handle，修复新页面下误判
- 全站截图拼图：`.qa/ui-gallery.png`

## 演示线同步（分支，未合并 master）

- 分支：`visual-sync-p1`（worktree `D:\WorkSpace\生态联盟-ui`），基于冻结提交 `dc32888` 的 P1 视觉子集：插画横幅 + FieldIllustration、CSA 竖栏、省级生态联盟全称/当前定位、蔬果 emoji、微交互 CSS。
- 隔离验证（端口 3002，预热后）：demo `verify-demo` 7/7 PASS；`browser-e2e` 8/8 PASS，console errors 0。
- 分支另含：富 ProductCard/FarmCard（五星+价格层级+徽章）、分类页浅绿 Hero + CSA 推广条、页头搜索中文占位；截图 `.qa/ui16-sync-category.png`。
- master 未改动；演示线 3000 仍为冻结版。需要切换时：`git -C "D:\WorkSpace\生态联盟" merge visual-sync-p1` 并重启 3000，再跑 7/7 + E2E。
- 截图：`.qa/ui15-demo-sync-home.png`
