# 生态联盟 · 消费者端演示站

生态农产品、CSA 份额农园与稻米积分支付的消费者端演示。首页主宣传图是可翻页的 6 页轮播：3 张联盟宣传页 + 每条联盟动态独立一页；动态可从轮播页直接发布到乡建DAO（mock），幂等复用同一帖子。

![首页：主宣传图轮播与联盟动态入口](docs/assets/home.png)

> 演示项目：商品、农场、支付、OAuth、稻米均为模拟数据，不构成真实交易、认证或承诺。

## 功能

- **双市场**：生态产品（持联盟参与式认证）/ 农家产品（未经认证的持照农家），目录、搜索、CSA 入口随市场切换。
- **商品与交易**：16 个一级目录、三级分类、商品卡、搜索别名、购物车、结算、稻米支付、订单详情、售后、评价。
- **CSA 份额**：份额详情、配送日历、份额协议、农场店铺。
- **联盟动态**：主宣传图 6 页轮播（3 宣传 + 3 动态），左右两侧/底部箭头与圆点翻页；每条动态独立一页，可发布到乡建DAO，已同步可查看帖子。
- **会员与运营**：我的、认证资质、消息、客服、反馈、合规五页；认证审核、发货、售后、佣金台账等运营后台。
- **Mock 基础设施**：乡建DAO OAuth 授权页与帖子流、稻米收银台，全部本地可跑，断网也能演示。

![联盟动态独立页](docs/assets/activity-page.png)

## 技术栈

- Next.js 15（App Router）+ React 19 + TypeScript
- Tailwind CSS 3
- 文件型 JSON 数据层：`data/db.json`，首次启动自动从 `seed/` 播种
- 无外部图片依赖，商品图/插画均在本仓库

## 快速开始

要求：Node.js 20+、pnpm 9+。

```bash
git clone https://github.com/<your-account>/eco-alliance.git
cd eco-alliance
pnpm install
pnpm dev
```

打开 <http://127.0.0.1:3000>。

mock 模式无需 `.env.local`；首次启动会自动创建 `data/db.json` 并写入演示数据。需要连接真实乡建DAO / 稻米收银台时，复制 `.env.example` 为 `.env.local` 填写配置后重启；真实模式说明见 [设计文档第 12 章](docs/design/implementation-guide.md)。

## 演示账号

在 mock 授权页选择测试账号：

| 账号 | handle | 角色 | 初始稻米 |
| --- | --- | --- | --- |
| 阿荣（大理） | `aaron.dali` | 消费者 | 1000 |
| 李思（生态联盟） | `lisi.eco` | 联盟运营 / 后台 | 500 |

## 常用脚本

| 命令 | 说明 |
| --- | --- |
| `pnpm dev` | 开发服务，端口 3000 |
| `pnpm build` / `pnpm start` | 生产构建 / 启动 |
| `node scripts/verify-demo.mjs` | 7 个验收 case（需服务已启动） |
| `node scripts/reset-demo.mjs` | 删除 `data/db.json`，刷新后按种子重建 |
| `node scripts/browser-e2e.mjs` | 浏览器 E2E（需 Edge + 9222 调试端口） |
| `node scripts/verify-roadmap.mjs` | 路线图里程碑检查 |
| `node scripts/verify-real.mjs` | 真实模式配置契约自检（15 项；0 全过 / 1 有失败 / 2 只剩待填凭证） |

### 真实乡建DAO 接入（可选）

| 命令 | 说明 |
| --- | --- |
| `pnpm real:tunnel` | 起公网隧道（自动选 provider：cloudflared → pinggy 回落），回填 `.qa/env/real.env` |
| `pnpm real:dev` | 起真实模式实例（3005，生产构建 + 独立数据 `db.real.json`；`--dev` 可切开发模式） |
| `pnpm real:verify` | 真实连接 15 项自检 |
| `node scripts/real-check.mjs --me` | 用已登录会话查身份 / `--publish a1` 发帖 / `--order p_test_1rice 1` 建单 |
| `node scripts/stub-rice.mjs` + `node scripts/verify-rice-stub.mjs` | 本地 Rice 网关 stub + 支付链路 11 项验证（不涉真实扣款） |

配置在本地 `.qa/env/real.env`（不提交）。**接入报告、复现步骤、踩过的坑与 D2 阻塞原因**见
[docs/design/real-connection.md](docs/design/real-connection.md)（D1 登录与 D3 发帖已通过真实环境验证）。

## 目录结构

```
app/                 App Router 页面与 API
  (site)/            首页、分类、店铺、购物车、结算、订单、我的、后台、合规
  api/               登录、结算、订单、活动发布、后台等接口
  mock-xjdao/        mock OAuth / 帖子流 / 支付意图
  point-checkout/    mock 稻米收银台
components/          前端组件（HeroBanner、HeroActivityPage、ProductCard 等）
lib/                 数据层、会话、市场、搜索、订单、履约、佣金、乡建DAO/稻米适配
seed/                目录树、农场、商品、活动、合规文本种子
scripts/             验收、预热、重置、真实模式与 E2E 脚本
docs/                设计、演示、验收与历史记录（见下）
public/              本地图片与图标
data/                运行时数据（git 忽略；首次启动自动生成）
```

> **工作区说明**：本目录是仓库的**主工作区**（唯一带 `.git` 目录、唯一推送源，分支 `master` → GitHub `main`）。
> 同级的 `生态联盟-evo`、`生态联盟-ui` 是同一仓库的**历史 worktree**（分支 `evolution` / `visual-sync-p1`，
> 来自夜间并行的三条线），内容均已落后于 master（`evolution` 已合并）。**请勿在那两个目录里改代码**，
> 否则要手工合回 master。确需清理时用 `git worktree remove`，不要直接删目录。

## 文档

- [文档索引](docs/README.md)
- [数据结构](docs/design/DATA-STRUCTURES.md)
- [设计稿：夜间施工指南](docs/design/implementation-guide.md)（历史设计，文件树/端口以当前 README 为准）
- [5 分钟演示稿](docs/demo/DEMO.md) · [演示检查清单](docs/demo/DEMO-CHECKLIST.md)
- [验收报告](docs/qa/ACCEPTANCE.md) · [视觉验收总表](docs/qa/VISUAL-QA.md)
- [路线图](docs/design/ROADMAP.md) · [演进记录](docs/design/EVOLUTION.md)

## 数据与重置

`data/db.json` 是运行时文件，已在 `.gitignore` 中忽略；删除后刷新页面即按 `seed/` 重建。需要多条演示数据线时，用 `DB_FILE=db.xxx.json` 指定不同文件，互不污染。

## 说明与边界

- 本项目是产品/交互演示，不是生产系统：无真实支付、无实名/资质核验、无风控与审计。
- 生态认证为联盟内规演示，不等同国家认证；农家市场商品未经认证。
- 稻米为乡建DAO 积分演示，不具备法币价值。
- mock OAuth、支付回跳与帖子流均在本地 `app/mock-xjdao` 内实现，仅用于演示。
