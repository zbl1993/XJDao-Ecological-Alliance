# 文档索引

根 [README](../README.md) 是运行入口；这里按设计、演示、验收与历史记录分类。

## 设计

- [实现设计与夜间施工指南](design/implementation-guide.md) — 2026-11-29 的夜间施工设计稿，保留数据契约、接口设计与 Mock 方案；其中的文件树、端口、场景分工属于当时方案。
- [数据结构](design/DATA-STRUCTURES.md) — 文件型数据库的实体、字段与关系。
- [路线图](design/ROADMAP.md) — M1~M8 里程碑与完成状态。
- [演进记录](design/EVOLUTION.md) — 双市场、认证闸门等设计演进。
- [真实连接接入](design/real-connection.md) — 接真实乡建DAO 的报告与手册：D1 登录、D3 发帖已通过真实环境验证；含自检 15 项、stub 支付链路 11 项、踩坑记录与 D2 阻塞原因。

## 演示

- [5 分钟演示稿](demo/DEMO.md) — 登录、稻米支付、联盟动态同步三段。
- [演示前检查清单](demo/DEMO-CHECKLIST.md) — 服务、数据、首页轮播与验证命令。

## 验收

- [验收报告](qa/ACCEPTANCE.md) — 7/7 验收与浏览器 E2E 的判据、证据与已知降级（历史记录）。
- [视觉验收总表](qa/VISUAL-QA.md) — 页面清单与设计基准；截图保存在本地 `.qa/`，未纳入仓库。

## 历史记录

- [施工记录](archive/PROGRESS.md)
- [UI 迭代记录](archive/UI-PROGRESS.md)
- [交付晨报](archive/MORNING-REPORT.md)
- [开发线演示稿](archive/DEMO-EVO.md)

> `archive/` 与部分设计/验收文档保留当时的 worktree、端口与本地绝对路径，仅作追溯。当前仓库已收束为单线演示（3000），运行方式以根 README 为准。
