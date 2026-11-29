# 演示前 5 分钟检查清单（08:00）

> 适用范围：演示线 3000（冻结版）/ 开发线 3001（完整版）/ 3002（视觉同步预览，仅按需）
> 详细视觉验收见 `VISUAL-QA.md`，截图归档在 `.qa/final/`。

## 1. 服务与端口（30 秒）

- [ ] http://127.0.0.1:3000/api/health 返回 `{"ok":true,...}`
- [ ] http://127.0.0.1:3001/api/health 返回 `{"ok":true,...}`
- [ ] 3000 首页：插画横幅「天下为公」、页头「乡建DAO 登录」（演示线冻结版，勿重启）
- [ ] 3001 首页：市场条「当前市场：生态产品」、插画横幅、CSA 竖栏
- [ ] 如桌面开了旧标签页，Ctrl+F5 强刷一次，避免旧 JS 缓存

## 2. 数据与账号（30 秒）

- [ ] 演示线数据干净：`node scripts\reset-demo.mjs`（在 `D:\WorkSpace\生态联盟`）
- [ ] 开发线数据干净：`node scripts\reset-demo.mjs db.evo.json`（在 `D:\WorkSpace\生态联盟-evo`）
- [ ] 账号：消费者 `aaron.dali`（阿荣）、联盟运营 `lisi.eco`（李思）
- [ ] 资质样本：`.qa/demo-cert.png`（P7 上传用）
- [ ] 若上一轮演示登录着，先「退出登录」清 cookie

## 3. 演示脚本（选一套）

- [ ] **方案 A（5 分钟，最稳）**：3000 按 `DEMO.md`：D1 登录 → D2 稻米支付幂等 → D3 活动同步
- [ ] **方案 B（8–10 分钟，完整）**：3001 按 `DEMO-EVO.md`：双市场 → 份额 → 搜索 → 资质审核 → 履约售后 → 佣金/指标
- [ ] **混合（推荐）**：3000 讲三条硬指标（5 分钟）→ 3001 补双市场/资质/佣金（3 分钟）
- [ ] 现场网络断开也能演示（全部本地资源，无外链图片）

## 4. 视觉与字号（30 秒）

- [ ] 浏览器缩放 100%，窗口 ≥1440×900（推荐 1600×1000），F11 全屏
- [ ] 关掉 Edge 的「首个运行」提示/开发浮标（.qa 截图里的 N 标不影响演示）
- [ ] 悬浮条位于右侧中部；「回到顶部」仅滚动后出现
- [ ] 页头搜索占位为「搜索商品 / 店铺 / 目录…」
- [ ] 若用 3002 同步预览：不要同时开 3000 同端口；验证完即停

## 5. 验证命令（可选，演示前 30 秒）

```powershell
# 在开发线目录
node scripts/warm-routes.mjs http://127.0.0.1:3001
node scripts/verify-roadmap.mjs http://127.0.0.1:3001   # 期望 83 PASS / 0 FAIL
node scripts/verify-demo.mjs http://127.0.0.1:3001      # 期望 7/7
node scripts/browser-e2e.mjs http://127.0.0.1:9222 http://127.0.0.1:3001  # 期望 8/8
```

## 6. 演示线视觉同步（可选）

- 分支：`visual-sync-p1`（worktree `D:\WorkSpace\生态联盟-ui`），已隔离验证 7/7 + E2E 8/8
- 合并方式：
  ```powershell
  git -C "D:\WorkSpace\生态联盟" merge visual-sync-p1
  # 重启 3000：cd D:\WorkSpace\生态联盟; node scripts\reset-demo.mjs; & $node $pnpm dev
  # 再跑 verify-demo + browser-e2e
  ```
- 不合并也不影响 3000/3001 演示；分支可随时丢弃

## 7. 现场卡点预案

- 3000 打不开：检查端口占用 `netstat -ano | findstr :3000`；演示线服务在后台运行时不要重复启动
- 登录后页头无 handle：刷新一次；仍是旧页面则强刷
- 收银台「余额不足」：mock 钱包初始 1000 稻米，若被消耗可重启服务或重置数据
- 同步帖看不到：回首页再点一次「发布到乡建DAO」（幂等，不会重复）
- 需要展示后台：用 `lisi` 登录 → `/admin/orders` 或从「我的 → 运营工具」进入
