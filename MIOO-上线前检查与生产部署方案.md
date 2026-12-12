# MIOO 上线前检查与生产部署方案

最后核查时间：2026-12-12（北京时间）

核查基准：GitHub `g19930311/MIOO` 的 `main` 分支，当前提交 `cad8d37`。代码目录为 `~/workspace/mioo-github/`。

## 结论

MIOO 当前可以作为演示站或预约登记站部署，但不具备正式收款上线条件。支付接口返回的是演示结果，创作页没有接入照片到玩偶的 AI 生成链路，礼品页会在真实支付发生前直接创建礼品码。

前端生产构建和 Node 生产启动已经验证通过。Dockerfile 和 Compose 文件具备基础容器化结构，但当前核查环境没有 Docker，镜像构建和容器启动尚未实测。

正式上线前应先完成支付、订单状态、AI 预览、礼品领取、隐私与售后页面，以及生产安全和备份。只要网站仍然展示“支付后生成礼品码”并实际在支付前生成礼品码，就不应开放正式订单入口。

## 一、当前实现核查

### 1. 支付模块现状

支付入口有两条：普通定制页调用 `POST /api/checkout`，礼品页调用 `POST /api/gift-orders`。

普通定制支付在 `server/src/index.js:101-118` 中只是重新计算金额，然后返回以下演示字段：

- `amount`：后端根据尺寸和数量计算的金额。
- `payMethod`：前端传入的 `alipay` 或 `wechat`，没有严格的白名单校验。
- `payee: '待设置'`。
- `demo: true`。
- `note`：说明不会产生真实扣款。

该接口没有创建订单记录，没有调用支付宝或微信支付 SDK，没有生成支付链接或二维码，也没有支付回调、签名校验、支付状态查询、退款或关单逻辑。

礼品页的 `handlePay()` 在 `client/src/pages/Gift.tsx:38-52` 调用 `createGiftOrder()`。后端 `server/src/index.js:75-92` 收到请求后直接插入 `gift_orders` 并返回礼品码。这个动作发生在真实支付之前，所以当前礼品码只是“创建订单即发码”，不是“支付成功后发码”。

数据库里的礼品订单只有 `created` 默认状态，见 `server/src/db.js:39-53`。没有支付订单号、支付渠道订单号、支付时间、支付回调原文、退款状态或幂等键。

正式支付应改成以下顺序：

1. 后端校验商品、数量、优惠码、收件信息和支付方式。
2. 创建本地订单，状态为 `pending`，保存后端重算金额。
3. 调用对应支付渠道创建预支付订单。
4. 前端展示支付链接或二维码。
5. 只接受经过官方签名校验的异步回调。
6. 在数据库事务中把订单从 `pending` 改为 `paid`，并用唯一支付流水号保证幂等。
7. 普通定制订单进入制作队列。
8. 礼品订单在 `paid` 后生成或激活礼品码，并触发邮件发送。

支付宝和微信商户信息不能写死在代码中。正式配置应通过服务器密钥管理或环境变量注入。收款主体、商户号、应用私钥、公钥证书和回调地址由项目实际商户资料确定，不能用占位值上线。

### 2. AI 生成模块现状

当前没有 AI 生成模块，也没有对应的后端 API、任务表、模型配置、任务状态或图片存储流程。

`client/src/pages/Create.tsx:14-44` 只在浏览器中保存本地状态。用户选择照片后，代码通过 `URL.createObjectURL(file)` 生成本地预览。文件没有上传到后端，也没有发送给 AI 服务。

`client/src/pages/Create.tsx:130-159` 的“预览工作室”只对当前图片做以下浏览器端效果：

- CSS 旋转。
- CSS 缩放。
- 切换背景颜色。
- `hue-rotate` 色相调整。
- 重置参数。

“换个感觉试试”只改变色相参数，不会重新生成图片。文字描述模式也只保存 `desc` 状态，没有提交给任何服务。

要达到项目已经确定的“上传照片或写描述，免费预览，无限微调，满意后再付款”，至少要新增：

- 图片和文字输入的后端接收接口。
- 文件类型、大小、尺寸和内容安全校验。
- AI 生成任务和状态查询接口。
- 生成结果的对象存储或受控本地存储。
- 前端的等待、成功、失败、重试和重新生成状态。
- 微调参数或修改描述的版本记录。
- 生成结果与后续订单的关联。
- 生成图片的隐私保留和删除策略。

AI 供应商和模型尚未确定。部署方案不预设具体供应商，接入时应把模型调用封装在后端，避免浏览器直接暴露模型密钥。

### 3. 其他已发现的上线缺口

| 项目 | 当前状态 | 上线影响 | 优先级 |
| --- | --- | --- | --- |
| 礼品邮件 | 只收集邮箱和发送时间，没有发送服务 | 礼品卡无法按计划发送，也没有订单确认 | P0 |
| 礼品收货地址 | 查询结果仍提示“领取页填写地址（演示）”，没有地址表和提交接口 | 礼品流程无法闭环 | P0 |
| 订单模型 | 只有礼品订单，普通定制没有订单记录 | 无法对账、制作、售后或退款 | P0 |
| 评价 | `server/src/seed.js:37-42` 仍是“示例用户” | 不能作为真实口碑宣传 | P0 |
| 作品墙 | 代码和页面仍含示例/创作者内容 | 需要替换为有授权的真实内容 | P0 |
| 后台初始密码 | 首次启动可随机生成，是否已改无法从仓库确认 | 生产后台可能仍使用临时凭证 | P0 |
| 隐私与数据处理 | 未看到照片上传后的正式保留、删除和授权流程 | 用户照片属于高敏感业务数据 | P0 |
| 退款、售后、隐私条款页 | README 有部分文案，未形成完整独立页面和确认流程 | 付款前信息不完整 | P0 |
| Docker 构建 | Dockerfile 已写，当前环境无 Docker | 不能证明容器能启动 | P1 |
| HTTPS 与反向代理 | README 只建议 Nginx，仓库没有配置 | 不能直接安全暴露 4000 端口 | P0 |
| 访问限流 | `server/src/index.js` 没有登录、上传和支付接口限流 | 暴力登录和资源滥用风险 | P1 |
| CORS | `app.use(cors())` 允许默认跨域 | 正式域名环境权限过宽 | P1 |
| 404、SEO、OG | 未做专项验证 | 影响搜索、分享和错误访问体验 | P1 |
| 移动端真机 | 代码做过适配，但未做真实设备回归 | 影响核心下单流程 | P1 |
| 图片压缩与懒加载 | 未做专项验证 | 影响首屏速度和流量 | P1 |
| 备份恢复演练 | 仅有 SQLite 卷，没有备份任务 | 磁盘损坏会导致订单和内容丢失 | P0 |
| 生产监控 | 只有 `/api/health` | 故障发现和定位能力不足 | P1 |

### 4. 已验证项目

本次核查执行了以下验证：

- `npm ci` 成功。
- `npm run build` 成功，Vite 生成生产前端产物。
- 使用临时数据库和临时管理员配置执行 `npm start` 成功。
- `GET /api/health` 返回 `ok: true`。
- 生产模式首页返回 HTTP 200，并由 Express 托管 `client/dist`。
- `npm audit --omit=dev` 结果为 0 个生产依赖漏洞。
- 当前环境没有 `docker` 命令，因此没有完成 Docker 镜像和 Compose 验证。

## 二、上线前待办清单与优先级

### P0：正式收款前必须完成

1. **重做统一订单模型。**
   - 新增普通定制订单表。
   - 为礼品订单增加支付订单号、渠道流水号、支付状态、支付时间、领取状态和幂等键。
   - 统一订单状态，例如 `pending_payment`、`paid`、`processing`、`shipped`、`completed`、`cancelled`、`refunded`。

2. **接通支付并完成回调闭环。**
   - 确认支付宝和微信支付商户主体。
   - 申请正式商户号、密钥和证书。
   - 实现创建预支付订单、展示支付凭证、异步回调验签、主动查单、关闭订单和退款。
   - 所有金额由后端计算。
   - 所有回调必须幂等。
   - 支付失败、超时、重复回调和退款都要有可追踪状态。

3. **修正礼品码生成时机。**
   - 创建礼品订单时只返回待支付信息。
   - 支付回调确认成功后再生成或激活礼品码。
   - 未支付、已关闭和已退款订单不能查询到可领取状态。

4. **实现 AI 生成最小可用闭环。**
   - 确定模型供应商和预算上限。
   - 后端代理模型调用，密钥不进入浏览器。
   - 支持提交、排队、成功、失败和重试。
   - 保存每次生成版本，并把最终版本绑定到订单。
   - 增加单用户或单 IP 的生成频率和成本限制。

5. **完成礼品领取闭环。**
   - 礼品码查询只返回必要信息。
   - 收礼人提交收货地址、手机号和隐私同意。
   - 地址写入订单并锁定领取状态。
   - 防止礼品码重复领取。
   - 对礼品码查询和领取接口做限流，避免枚举。

6. **接入邮件服务。**
   - 支付成功通知。
   - 礼品码发送和定时发送。
   - 订单确认、发货和异常通知。
   - 发送失败重试和后台查看发送状态。

7. **完成法律与数据处理页面。**
   - 隐私政策。
   - 用户照片和 AI 生成图的使用、保存和删除说明。
   - 服务协议。
   - 定制商品退款、破损补发和售后规则。
   - 支付前明确展示制作周期、价格、配送和不可无理由退换事项。

8. **替换所有示例内容。**
   - 取得真实买家评价和作品展示授权。
   - 替换 `server/src/seed.js` 中的示例评价。
   - 检查所有图片的肖像、作品和商标授权。
   - 保留并排除带有 Doodles / TOY FACTORY 商标盒子的图片。

9. **完成生产安全基线。**
   - 设置高强度 `ADMIN_PASS` 和随机 `JWT_SECRET`。
   - 首次登录后立即更换后台账号密码。
   - 生产域名只通过 HTTPS 访问。
   - 限制 CORS 到正式域名。
   - 对登录、上传、生成、支付和礼品码接口限流。
   - 设置上传文件大小、图片尺寸和扩展名白名单。
   - 不在日志中打印密码、支付密钥或用户照片地址。

10. **完成备份和恢复演练。**
    - 备份 SQLite 数据库及上传目录。
    - 备份至少保留多个时间点。
    - 将备份放到与应用服务器不同的存储位置。
    - 实际恢复到临时目录，确认订单、后台内容和图片可用。

### P1：上线首周应完成

1. Docker 镜像构建、启动、升级和回滚实测。
2. Nginx 或 Caddy 反向代理与 HTTPS 自动续期。
3. 真实手机和常见浏览器回归测试。
4. 404 页面、页面标题、描述、Canonical、OG 图片、`robots.txt` 和 `sitemap.xml`。
5. 图片懒加载、压缩和缓存头。
6. 统一表单校验、错误提示、键盘操作和图片替代文本。
7. 登录失败、支付失败、AI 失败、邮件失败和数据库异常的结构化日志。
8. 监控 `/api/health`、CPU、内存、磁盘、数据库大小和错误率。
9. `npm audit` 纳入发布前检查。
10. 为支付、礼品码、后台权限和文件上传补充自动化 API 测试。

### P2：有真实订单后迭代

1. 后台订单处理看板和状态流转。
2. 制作素材下载和生产备注。
3. 发货单号、物流状态和自动通知。
4. 退款审批和售后工单。
5. AI 生成成本、转化率和失败率统计。
6. 多管理员、角色权限和操作审计日志。
7. 对象存储和 CDN，替代单机上传目录。

## 三、推荐生产架构

### 架构组成

推荐使用一台 Linux VPS 运行 Docker Compose，前面放 Nginx 或 Caddy：

```text
用户浏览器
    │ HTTPS 443
    ▼
Nginx / Caddy
    │ 内网反代
    ▼
MIOO Node/Express 容器 :4000
    ├── React 静态页面
    ├── API
    ├── SQLite 数据库卷
    └── 上传文件卷

备份任务 ──> 独立对象存储或另一台备份服务器
AI 服务、支付服务、邮件服务由后端通过 HTTPS 调用
```

第一阶段可继续使用 SQLite，适合订单量较小的单机部署。数据库、上传文件和备份必须分开管理。应用容器不应依赖容器可写层保存业务数据。

当订单量、后台人员或 AI 任务量上升时，再把订单数据库迁移到 PostgreSQL，把用户上传和生成图片迁移到对象存储。

### 目录布局

```text
/opt/mioo/
├── app/                  # Git checkout 或发布包
├── data/                 # SQLite 数据库，宿主机持久化
├── uploads/              # 后台上传图片，宿主机持久化
├── backups/              # 本机短期备份，另需异地同步
├── .env                  # 仅 root 可读
└── compose.prod.yml
```

建议使用独立部署用户运行 Compose。`.env` 权限设为 `600`，不要放进 Git，不要通过前端变量暴露。

## 四、Docker 容器化方案

### 1. 当前 Docker 文件评价

当前 `Dockerfile` 使用 Node 20 slim 多阶段构建，并安装 `better-sqlite3` 所需的编译工具。运行阶段仍保留 `python3`、`make` 和 `g++`，镜像可以进一步缩小。

当前 `docker-compose.yml` 使用两个 named volume 保存数据库和上传图片，能避免容器删除时直接丢数据。它将 4000 端口直接发布到宿主机，没有反向代理、HTTPS、资源限制或健康检查。生产环境建议改用宿主机 bind mount，并由反向代理对外提供 443。

`Dockerfile` 中的 `npm install` 可以改为 `npm ci`，并在构建阶段和运行阶段分别使用锁文件。`npm rebuild better-sqlite3 --workspace=server || true` 不应静默忽略失败，构建失败时应直接终止。

### 2. 推荐生产 Compose

下面的配置保留当前 Node/Express 单容器结构。它不直接把 4000 端口开放到公网，反向代理容器或宿主机 Nginx 通过宿主机端口访问。

```yaml
services:
  mioo:
    build:
      context: .
      dockerfile: Dockerfile
    image: mioo:${MIOO_VERSION:-latest}
    container_name: mioo
    env_file:
      - .env
    environment:
      NODE_ENV: production
      PORT: 4000
      DATABASE_PATH: /app/server/data/mioo.db
      UPLOAD_DIR: /app/server/uploads
    expose:
      - "4000"
    ports:
      # 如果 Nginx/Caddy 在宿主机运行，使用 127.0.0.1；不要写 0.0.0.0
      - "127.0.0.1:4000:4000"
    volumes:
      - ./data:/app/server/data
      - ./uploads:/app/server/uploads
    restart: unless-stopped
    init: true
    security_opt:
      - no-new-privileges:true
    healthcheck:
      test: ["CMD", "node", "-e", "require('http').get('http://127.0.0.1:4000/api/health', r => process.exit(r.statusCode === 200 ? 0 : 1)).on('error', () => process.exit(1))"]
      interval: 30s
      timeout: 5s
      retries: 3
      start_period: 20s
```

配套 `.env` 至少包括：

```dotenv
MIOO_VERSION=2026-12-12-01
ADMIN_USER=改成实际后台账号
ADMIN_PASS=长度足够且随机的强密码
JWT_SECRET=至少32字节的随机密钥
```

支付、AI 和邮件接通后，再增加对应的服务端密钥。密钥名称应按实际 SDK 文档确定。支付私钥和证书文件应通过服务器秘密管理或只读挂载注入，不要写入镜像。

### 3. Dockerfile 建议

正式构建前应完成以下调整：

- 使用 `npm ci`，保证构建结果严格来自锁文件。
- 将 `npm install` 的编译依赖限制在构建阶段，运行阶段只保留运行所需内容。
- 不使用 `|| true` 掩盖 `better-sqlite3` 编译失败。
- 增加非 root 运行用户，并确保 `/app/server/data` 和 `/app/server/uploads` 可写。
- 增加 `.dockerignore`，排除 `.git`、`node_modules`、数据库、上传目录、`.env` 和日志。
- 构建完成后执行 `npm audit --omit=dev` 和健康检查。

建议新增 `.dockerignore`：

```text
.git
node_modules
client/node_modules
server/node_modules
client/dist
server/data
server/uploads/*
!server/uploads/.gitkeep
.env
*.db
*.log
MIOO-上线前检查与生产部署方案.md
```

### 4. 首次部署步骤

```bash
sudo mkdir -p /opt/mioo/{app,data,uploads,backups}
sudo chown -R "$USER":"$USER" /opt/mioo
cd /opt/mioo

git clone https://github.com/g19930311/MIOO.git app
cd app
cp .env.example /opt/mioo/.env
chmod 600 /opt/mioo/.env
# 编辑 /opt/mioo/.env，至少填写 ADMIN_USER、ADMIN_PASS、JWT_SECRET

cp docker-compose.yml /opt/mioo/compose.prod.yml
# 按本方案调整 compose.prod.yml
cd /opt/mioo

docker compose -f compose.prod.yml --env-file .env config
docker compose -f compose.prod.yml --env-file .env build --pull
docker compose -f compose.prod.yml --env-file .env up -d

docker compose -f compose.prod.yml ps
curl -fsS http://127.0.0.1:4000/api/health
```

首次启动后应立即：

1. 使用明确设置的管理员账号登录后台。
2. 在后台再次修改管理员账号和密码。
3. 确认数据库和上传目录均写入宿主机。
4. 确认 `/api/health` 返回正常。
5. 确认首页、创作页、礼品页和后台页均能打开。
6. 在支付接通前确认前端仍明确标注演示状态，或关闭正式下单按钮。

### 5. 升级与回滚

发布前先做数据库和上传目录快照：

```bash
cd /opt/mioo
stamp=$(date +%Y%m%d-%H%M%S)
mkdir -p "backups/$stamp"
cp data/mioo.db "backups/$stamp/mioo.db"
cp -a uploads "backups/$stamp/uploads"
```

升级时固定版本号，不要长期使用 `latest`：

```bash
cd /opt/mioo/app
git fetch origin
git checkout <已验证的提交号>
cd /opt/mioo
docker compose -f compose.prod.yml --env-file .env build --pull
docker compose -f compose.prod.yml --env-file .env up -d
curl -fsS http://127.0.0.1:4000/api/health
```

如果健康检查失败，先查看日志：

```bash
docker compose -f compose.prod.yml logs --tail=200 mioo
```

回滚时切回上一提交，重新构建并启动。涉及数据库结构变更时，必须先做备份，并为迁移准备反向方案。不要通过删除数据库卷解决启动问题。

## 五、反向代理和 HTTPS

如果 Nginx 在宿主机运行，代理配置可按以下方向设置：

```nginx
server {
    listen 80;
    server_name mioo.example.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name mioo.example.com;

    # 证书配置由 Certbot 或现有证书管理流程生成
    ssl_certificate     /etc/letsencrypt/live/mioo.example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/mioo.example.com/privkey.pem;

    client_max_body_size 10m;

    location / {
        proxy_pass http://127.0.0.1:4000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

支付回调地址必须使用正式 HTTPS 域名，并在支付宝和微信商户后台登记。部署完成后要从公网验证证书链、回调可达性和请求体大小。

## 六、上线验收顺序

### 环境验收

- 服务器只开放 SSH、HTTP 和 HTTPS 必需端口。
- `.env` 不在 Git 仓库和镜像层中。
- 应用容器使用非 root 用户运行。
- 数据库和上传目录为持久化目录。
- HTTPS 和域名解析正常。
- `/api/health` 可被监控访问。

### 核心业务验收

- 7.6 cm、10 cm、钥匙扣价格都由后端重算。
- 非法尺寸、非法数量和非法支付方式会被拒绝。
- 支付前订单状态为 `pending`，支付成功后才变为 `paid`。
- 重复支付回调不会重复生成订单、礼品码或邮件。
- 支付失败不会生成可领取礼品码。
- 礼品码只能领取一次。
- 收货地址提交后后台可见，并且敏感信息不出现在公开查询接口。
- AI 生成失败可以重试，生成结果可以关联订单。
- 邮件发送失败有记录并可重试。
- 后台修改内容、图片和密码后，重启容器数据仍保留。

### 灾备验收

- 删除并重新创建应用容器后，订单、后台内容和上传图片仍存在。
- 从备份恢复后，首页内容、管理员登录和礼品订单均可读取。
- 回滚到上一版本不影响数据库文件。
- 磁盘空间不足、AI 服务不可用、支付回调延迟时，用户能看到明确状态。

## 七、建议的发布闸门

在支付和 AI 仍未完成前，允许部署的形态只有“展示 + 预览演示 + 留资/预约”。应关闭或明确标记正式下单、真实支付和支付后礼品领取，不要让用户误以为已经完成付款。

正式开放收款前，必须通过 P0 清单中的订单、支付回调、AI 预览、礼品领取、邮件、隐私条款、安全和备份验收。Docker 部署还要在真实目标服务器上完成一次构建、启动、升级、恢复和回滚演练。

## 附：本次核查涉及的关键代码位置

- 支付演示接口：`server/src/index.js:101-118`
- 礼品订单直接创建：`server/src/index.js:75-92`
- 礼品订单表：`server/src/db.js:39-53`
- 前端支付调用：`client/src/pages/Create.tsx:46-59`
- 前端礼品下单调用：`client/src/pages/Gift.tsx:38-52`
- 前端本地图片预览：`client/src/pages/Create.tsx:34-44`
- 演示预览控制：`client/src/pages/Create.tsx:130-159`
- 示例评价种子：`server/src/seed.js:37-42`
- 管理员初始化：`server/src/seed.js:90-110`
- 当前容器构建：`Dockerfile`
- 当前容器编排：`docker-compose.yml`
