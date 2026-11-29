# PROGRESS · 夜间施工

> 格式：时间 | 冲刺 | 结果 | 降级 | 下一步。施工期间每 30 分钟追加一行。
> 说明：本次施工由 DSH agent 连续完成，S0~S7 在一个会话内推进；提交按施工阶段汇总，详见文末。

- 2026-11-29 23:53 | S0 | 开工自检通过：三条演示、08:00 硬截止、mock/真实只差 env、收银台根路径、amount 字符串、http 不发 article 均已确认 | 无 | 脚手架 + /api/health
- 2026-11-29 23:56 | S0 | Next.js 15.5.7 + React 19.1.0 + TS 5.9.3 + Tailwind 3.4.18 手工锁定版本；app/layout + /api/health + lib/db（原子写 + 进程内互斥）就绪 | 降级：create-next-app 交互脚手架因 registry 下载极慢未使用，按指南 §2.2 失败处理走手工 package.json | pnpm install
- 2026-11-30 00:04 | S1 | 目录种子 16/12/79（蔬菜菌菇 12 组全量照抄）、5 农场 / 30 商品 / 3 份额 / 6 活动；P1~P4 + 购物车 + 8 组件 + 视觉令牌落盘 | 无 | 联调页面
- 2026-11-30 00:07 | S2 | mock 乡建DAO 全套（authorize / approve / token / userinfo / posts / feed / faucet）+ PKCE S256 + state 一次性 + cookie 会话；D1 登录、/me 自检面板可用 | 无 | 登录链路回归
- 2026-11-30 00:10 | S3 | 结算 / 建单 / mock 收银台 / 回跳 / 五项核验 / 幂等交付 / 金额篡改不交付 / 过期重新支付；外链校验 origin+pathname | 无 | 支付链路回归
- 2026-11-30 00:13 | S4 | 活动列表 + 发布接口 + mock posts（Idempotency-Key）+ feed 页；重复发布同 uri；need_scope 返回授权链接 | 无 | 发帖链路回归
- 2026-11-30 00:16 | S5 | 视觉打磨：统一页头/页脚/悬浮条、目录售空置灰后移、空态/加载态、模拟环境标识、文案红线检查（无「有机/绿色食品/无公害」） | 无 | 截图走查
- 2026-11-30 00:19 | S6 | `node scripts/verify-demo.mjs` → **7/7 PASS，退出码 0**；新增 Edge headless + CDP 浏览器 E2E → **8/8 PASS，控制台 0 异常**；tsc --noEmit 0 error | 降级：next build 未执行（保护 3000 demo dev 进程；指南称 build 仅加分项）；sharp 可选构建脚本忽略 | 冻结
- 2026-11-30 00:22 | S6 | 修复浏览器实测发现的跨 host 回跳丢 cookie 缺陷（回跳改用请求 Host，不再用 Next dev 的 localhost origin）；修正商品-三级目录映射后重跑全绿 | 无 | 冻结
- 2026-11-30 00:26 | S7 | 冻结：git commit + tag `demo-freeze`；创建 evolution 分支与 `..\生态联盟-evo` worktree（3001，data/db.evo.json）；DEMO/README/ROADMAP/ACCEPTANCE 交付 | 无 | 08:00 演示
- 2026-11-30 00:29 | S7 | 开发线冒烟：3001 启动成功（DB_FILE=db.evo.json），回归门 `node scripts/verify-demo.mjs http://127.0.0.1:3001` → **7/7 PASS**；随后关闭 3001 与 headless Edge，只保留 3000 演示进程 | 无 | 交给 08:00 验收

## 与指南的差异（均已在 ACCEPTANCE.md 记录）

1. create-next-app 未用，手工锁定版本（网络原因）。
2. next build 未跑（演示用 dev；typecheck 通过；build 属 S6 加分项）。
3. P5a~P5e、P6、P7 按 §1 降级为占位/提示；/search 给占位页避免 404。
4. 真实 xjdao / 真实稻米未接（需外部资质与 HTTPS 域名），切换只改 .env.local。
5. 商品覆盖 6 个二级目录（指南 §3.4 允许），蔬菜菌菇目录全量 16/12/79。

## 开发线进展（evolution / 3001）

> 冻结后按 ROADMAP M1~M8 推进；每项先跑 `node scripts/verify-demo.mjs http://127.0.0.1:3001` 7/7 PASS 再提交。

- 2026-11-30 00:41 | M1 | 合规四页 /legal/terms、/legal/privacy、/legal/trade、/legal/rules + /about；页脚协议链接；结算页协议勾选（前端禁用 + 后端 422 强制），协议版本写入订单；回归门 7/7 PASS | 无 | M2 双市场开关 + 认证闸门

- 2026-11-30 00:47 | M2 | 双市场 + 认证闸门：Farm 增加认证/信用/产能字段；farm5 认证过期→仅农家；无证农场不进生态市场；市场 cookie、顶部市场条与「已切换」提示；目录按市场统计并隐藏无供给分区；CSA 农家市场关闭；API 全量按市场过滤 | 无 | M3
- 2026-11-30 00:52 | M3 | P4b 份额详情 /shares/[shareId]：包含内容、配送范围与方式、12 期配送日历（可翻月）、退改规则、份额电子协议勾选；份额可作为订单行结算（协议版本入单）；P4/CSA 可进；回归 7/7 + roadmap 19 PASS | 无 | M4

- 2026-11-30 00:58 | M4 | P6 搜索页 /search：商品/店铺/目录分组结果、市场内过滤、别名容错（番茄→西红柿、马铃薯→土豆等）、「另一市场命中 N 条」入口；头部搜索保持当前市场；roadmap 25 PASS | 无 | M5

- 2026-11-30 01:12 | M6 | 履约：运费模板（云南首件 8 元/满 99 包邮，其他地区 12 元/满 199 包邮）、按农场拆单计费、结算页运费明细；运营发货台 /admin/orders（承运商+物流单号→已发货→签收）；订单详情展示运费/物流/售后；售后申请 API 与展示；回归 7/7 + roadmap 45 PASS | 无 | M7

- 2026-11-30 01:28 | M7 | 指标字典公示：/legal/rules 五因子定义 + 权重公式；P4「为什么这家农场排在这里」展开浮层（因子值×权重）；P3 排序条跳转指标说明；roadmap 51 PASS | 无 | M8
- 2026-11-30 01:35 | M8 | 佣金台账 + 月结：法币 mock 通道（下单即支付、记录 fiat 流水）、结算页双通道选择、/admin/commission 台账（按农场拆行、运费分摊不计佣金）、CSV 导出可逐行核对（法币 3%、稻米 0%）；roadmap 59 PASS（M1~M8 全绿） | 无 | 演示前润色

- 2026-11-30 01:52 | 完善 | P2/P3 真实排序（产品力/距离/价格升/降 + 联盟扶持接口占位）、五因子默认分；P5a~P5e 页面（我的CSA份额/消息/客服/反馈）与悬浮条/页头入口；首页「联盟公示」栏；购物车与结算页运费估算；浏览器 E2E（含运费与协议勾选）8/8、控制台 0 异常；roadmap 70 PASS | 无 | 生产构建验证

- 2026-11-30 02:05 | 构建 | `next build` 生产构建成功（13 页静态生成 + 全部动态路由，0 error）；构建后重启 3001 dev，roadmap 70 PASS、demo 7/7 复跑通过 | 无 | 演示物料

- 2026-11-30 02:18 | 完善 | 售后审核闭环（受理→退款中→订单回写处理说明）、农场分享主图（联盟+农场+天下为公，可下载）、商品页只读评价（线上/线下）、稻米/信用徽章、店内 shopScore 排序、我的份额合并已购份额、市场切换二次确认；roadmap 76 PASS、demo 7/7、E2E 8/8 | 无 | 早上验收
