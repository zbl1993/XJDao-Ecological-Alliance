# 部署成固定公网链接

> 目标：得到一个**不会每天变**的地址，例如 https://eco-alliance.onrender.com
> 本项目是 **Next.js（Node）** 应用，**不能部署到 PythonAnywhere**（那里 Web App 只跑 Python WSGI/ASGI，Node 只能用于控制台构建/测试）。
> 代码已内置平台域名推导：部署到 Render / Railway / Fly 时**不需要手填 mock 回调地址**，登录与支付会自动使用平台域名。

## 方案 A：Render（免费，约 5 分钟，推荐）

1. 打开 https://dashboard.render.com/ → 用 GitHub 登录 → **New → Blueprint**；
2. 选择仓库 `zbl1993/XJDao-Ecological-Alliance`（分支 main）→ Render 自动读取根目录的 `render.yaml`；
3. 点 **Apply**。首次构建约 3~6 分钟（`pnpm install && next build`）；
4. 构建完成后拿到地址 `https://eco-alliance.onrender.com`（若名字被占用会变成 `eco-alliance-xxxx.onrender.com`，两种都能用）；
5. 打开 `https://<你的地址>/api/health`，应返回 `{"ok":true,"mode":"mock",...}`；
6. 按 `DEMO.md` 走三条演示（登录 / 稻米支付 / 活动同步）。

> 免费实例 15 分钟无访问会休眠，首次打开等 30~60 秒；构建若因内存失败，把 `plan: free` 改成 `starter`。

**自定义环境变量**（Blueprint 已带默认值，一般不用改）：
| 变量 | 值 | 说明 |
| --- | --- | --- |
| XJDAO_MODE | mock | 用内置 mock 乡建DAO；填 real 则走真实 xjdao（需 client_id 等） |
| SESSION_SECRET | 自动生成 | 会话签名 |
| APP_BASE_URL | 留空 | 留空时自动取 Render 注入的域名；手填则必须与访问域名一致 |

## 方案 B：Railway

1. https://railway.app/ → New Project → Deploy from GitHub repo；
2. Settings → Build：`corepack enable && pnpm install --frozen-lockfile && pnpm build`；
3. Settings → Deploy：`node_modules/.bin/next start -p $PORT`；
4. Variables：`XJDAO_MODE=mock`、`SESSION_SECRET=<随机串>`；
5. Networking → Generate Domain（固定 https://xxx.up.railway.app）。

## 方案 C：Fly.io（Docker）

```bash
fly auth login
cd 生态联盟
fly launch --no-deploy --name eco-alliance   # 使用仓库里的 Dockerfile
fly secrets set XJDAO_MODE=mock SESSION_SECRET=$(openssl rand -hex 24)
fly deploy
```

## 数据持久化

`data/db.json` 是运行期数据（订单/会话）。免费实例重启会回到种子数据——演示够用；要长期保留就挂持久卷并把应用目录下的 `data/` 指到卷上（Render Disk / Railway Volume / Fly Volume，挂载路径 `/app/data`）。

## 切真实乡建DAO

把 `XJDAO_MODE` 改成 `real`，并填 `XJDAO_CLIENT_ID` / `XJDAO_CLIENT_SECRET` / `XJDAO_REDIRECT_URI=https://<域名>/api/auth/xjdao/callback`，以及 `RICE_*` 四项。注意：真实回调必须在 xjdao 后台登记为同一个 HTTPS 地址。

## 验收

```bash
curl -s https://<域名>/api/health
node scripts/verify-demo.mjs https://<域名>
```


---

## 已上线：Netlify（固定地址，电脑关机也能访问）

- 地址：**https://xjdao-ecological-alliance.netlify.app**
- 站点名：`xjdao-ecological-alliance`（Netlify team `zbl1993's team`）
- 仓库：`zbl1993/XJDao-Ecological-Alliance`，分支 `main`，push 即自动构建部署
- 构建：Netlify 云端跑 `pnpm build`，Next.js Runtime 插件自动生成函数
- 存储：Netlify Blobs（`lib/db.ts` 双后端：本地文件 / 云端 Blobs，自动识别）
- 环境变量（Netlify Site configuration → Environment variables）：
  - `XJDAO_MODE=mock`
  - `SESSION_SECRET=<随机 48 位 hex>`
  - `DB_BACKEND=blobs`
  - `DEBUG_STATE_KEY=<随机串，仅用于远程验收脚本读取云端状态>`

### 验收（远程模式）

```powershell
node scripts/verify-demo.mjs https://xjdao-ecological-alliance.netlify.app
```

脚本会自动识别远程部署，通过受保护的 `/api/probe?act=state&key=...` 读取云端数据库快照；
密钥从环境变量 `VERIFY_STATE_KEY` 或仓库根目录的 `.verify-state-key`（已 gitignore）读取。
