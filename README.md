# MIOO 米欧 — 让想象力拥有真实的形状

**IMAGINATION BECOMES OBJECT.**

AI 驱动的个性化实体创作与艺术潮玩品牌：一张照片 → 一个专属形象 → 一个真实玩偶。上传照片或写一段描述，免费看预览、反复微调，满意了再下单；也可以把玩偶做成礼品卡送出去，对方凭礼品码自己填收货地址领取。

- 投资人演示站（GitHub Pages）：https://g19930311.github.io/MIOO/ （`docs/index.html`，全站前端模拟，已标注「演示 / 模拟」）
- 项目总览与文档导航：[项目管理/00-项目总览.md](项目管理/00-项目总览.md)
- 进度记录：[项目管理/01-进度记录.md](项目管理/01-进度记录.md) ｜ 文件分类：[项目管理/02-文件分类.md](项目管理/02-文件分类.md) ｜ 路线图：[项目管理/03-路线图.md](项目管理/03-路线图.md) ｜ 演示与路演：[项目管理/04-演示与路演.md](项目管理/04-演示与路演.md)

> 状态（2026-12-15）：官网全栈版已建成，支付与 AI 接口已接入代码、密钥待配置，尚未正式上线运营；正式部署方案为阿里云香港轻量服务器，暂停中。

> 声明：本站灵感来自 Doodles Toy Factory 的礼品流程，但品牌、文案、插画与图片均为 MIOO 原创，不使用任何第三方商标与原图。

## 功能

- 首页：Hero、按场景选购（宝宝 / 情侣 / 家庭 / 时尚 / 父母 / 爸爸 / 婚礼 / 宠物）、尺寸对比、每周最佳作品墙、实拍展示墙、评价、FAQ 搜索
- 定制页：上传照片（JPG / PNG / WebP）、文字描述模式、OpenAI Images API 真实生成、AI 额度、尺寸选择实时改价、预览工作室（旋转 / 缩放 / 换背景）
- 礼品流程（4 步）：选礼品卡（个性化 / 空白卡）→ 选尺寸 / 套装 → 填写收礼人、祝福语、发送时间 → 结算；支付后生成礼品码，收礼人凭码领取
- 结算：支付宝电脑网站支付 / 微信支付 V3 Native 二维码支付，支付成功以服务端异步回调确认
- 后台管理：登录后可改全站文字、价格、礼品套装价、FAQ 与评价，上传 / 替换 25 个图片位并恢复默认，查看礼品订单，修改后台账号密码

## 价格（人民币）

| 规格 | 价格 |
| --- | --- |
| 7.6 cm 玩偶 | ¥569 |
| 10 cm 玩偶 | ¥835 |
| 钥匙扣（约 5 cm） | ¥279 |

礼品套装 ¥319–¥1649；礼品优惠码 `GIFT20` 可享礼品 8 折。制作周期 5–8 个工作日，节假日高峰期 10–12 个工作日；定制商品为按需制作，不支持无理由退换，破损 / 发错请在收货 14 天内联系客服补发。

## 本地运行

需要 Node.js ≥ 20。

```bash
npm install
cp .env.example .env   # 按需修改，见下
npm run dev
```

- 前端：http://localhost:5173
- 后端 API：http://localhost:4000/api/health

生产运行（先构建前端，后端同时提供 API 与静态页面）：

```bash
npm run build
npm start
# 打开 http://localhost:4000
```

## 环境变量（`.env`）

| 变量 | 说明 | 默认 |
| --- | --- | --- |
| `PORT` | 后端端口 | `4000` |
| `ADMIN_USER` | 后台管理员账号 | `admin` |
| `ADMIN_PASS` | 后台管理员密码 | 未设置时首次启动随机生成并打印到终端，**登录后请立即修改** |
| `JWT_SECRET` | 登录 token 签名密钥 | 未设置时随机生成（重启后登录失效） |
| `DATABASE_PATH` | SQLite 数据库文件路径 | `server/data/mioo.db` |
| `UPLOAD_DIR` | 后台上传图片存放目录 | `server/uploads` |
| `PUBLIC_BASE_URL` | 对外 HTTPS 根地址，用于支付回调 | 无 |
| `ALIPAY_*` | 支付宝应用、私钥、公钥配置 | 未设置 |
| `WECHAT_*` | 微信支付 V3 商户、证书和 APIv3 密钥 | 未设置 |
| `OPENAI_API_KEY` | OpenAI 图片生成密钥 | 未设置 |
| `OPENAI_IMAGE_MODEL` | 图片模型 | `gpt-image-2` |
| `AI_FREE_CREDITS` | 每个客户端初始 AI 额度 | `10` |

> 安全提醒：仓库里**没有任何真实密码**。不要把 `.env` 提交到 Git（已在 `.gitignore` 中排除）。首次登录后请立即去后台「账号设置」修改账号和密码；修改后其他会话会被登出。

## Docker 部署

```bash
cp .env.example .env   # 填好 ADMIN_USER / ADMIN_PASS / JWT_SECRET
docker compose up -d --build
# 打开 http://localhost:4000
```

数据库与上传图片保存在 Docker volume `mioo-data` 中，升级时不会丢失。想换端口，改 `docker-compose.yml` 里的映射即可。

## Node 部署（服务器）

```bash
git clone https://github.com/<你的账号>/MIOO.git
cd MIOO
npm install
cp .env.example .env
npm run build
PORT=4000 ADMIN_USER=admin ADMIN_PASS=<强密码> JWT_SECRET=<随机长字符串> npm start
```

建议用 pm2 / systemd 托管进程，并用 Nginx 反代 4000 端口、配置 HTTPS。

## 支付

支付已接入服务端真实下单和异步回调代码，但必须完成商户配置后才能使用。支付宝使用电脑网站支付跳转，微信使用 V3 Native 二维码支付。支付回调会验签、校验订单金额并幂等更新本地订单状态；礼品码只在支付成功后生成。

正式启用前需要配置 `PUBLIC_BASE_URL`、支付宝应用私钥与公钥、微信支付 V3 商户证书与 APIv3 密钥，并在对应商户平台登记 HTTPS 回调地址。没有完整商户配置时，`POST /api/checkout` 和礼品下单接口会返回配置错误，不会生成演示支付结果。

## 模拟支付（仅演示 / 测试）

在未申请到真实商户号之前，可用模拟支付完整走通下单流程：

1. `.env` 里设置 `MOCK_PAYMENT=true`（默认 `false`，`.env.example` 里也是 `false`）。
2. 未配置真实商户密钥时，下单接口不再报错，而是返回 `{ mock: true, mockToken }`；前端弹出“模拟支付收银台”，点“模拟支付成功”即调用 `POST /api/mock-pay/confirm`，服务端用现有的幂等逻辑把订单标为已支付，礼品码随之生成（与真实支付回调同一条路径）。
3. 已配置真实商户密钥时，模拟开关不起作用，始终走真实支付。
4. **生产环境硬拦截**：`NODE_ENV=production` 时即使误开 `MOCK_PAYMENT` 也直接拒绝模拟支付。模拟订单在数据库 `orders.is_mock` 打标记，后台列表显示「模拟单」，不计入真实订单。模拟凭证（`mockToken`）只在服务端校验，不应泄露给无关人员。
5. 订单/礼品码公开查询有 IP 限流（同一 IP 10 分钟最多 20 次），查不到统一报错；后台制作状态只能往前推进，填了快递单号才能置已发货。

AI 生成使用服务端 OpenAI Images API。照片使用图片编辑接口，文字描述使用图片生成接口。每个客户端默认获得 `AI_FREE_CREDITS` 次额度，每次生成先扣除额度；生成失败会自动退回。生成文件保存在 `AI_STORAGE_DIR` 或上传目录的 `generations` 子目录，记录保存在 `ai_generations` 表。

## 目录结构

```
MIOO/
├── client/                 # Vite + React + TypeScript + Tailwind 前端
│   ├── public/assets/      # 23 张实拍图（按场景命名）
│   └── src/
│       ├── pages/          # Home / Create / Gift / Admin
│       ├── components/     # Header / Footer
│       ├── api.ts          # 后端接口封装
│       └── data.ts         # 价格、场景、作品墙等默认数据
├── server/                 # Node + Express + SQLite 后端
│   ├── src/
│   │   ├── index.js        # API 路由、静态托管
│   │   ├── db.js           # SQLite 建表与连接
│   │   └── seed.js         # 种子数据（价格、FAQ、评价、图片位）
│   └── uploads/            # 后台上传的图片（不提交）
├── Dockerfile
├── docker-compose.yml
└── README.md
```

## 评价与数据说明

站内评价、作品墙署名均标注为「示例」或「创作者」，在替换为真实买家内容之前请勿作为真实销量 / 口碑宣传。后台可以随时替换这些内容。

## License

MIT
