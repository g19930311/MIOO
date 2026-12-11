# MIOO — 照片定制涂鸦风玩偶

把一张照片，变成一个可以摆在桌上的专属玩偶。

MIOO 是一个中文全栈小店：上传照片或写一段文字描述，免费看预览、可以无限微调，满意了再下单；也可以把玩偶做成礼品卡送给别人，对方凭礼品码自己填收货地址领取。所有图片均为原创涂鸦风素材与用户上传的实拍图。

> 声明：本站灵感来自 Doodles Toy Factory 的礼品流程，但品牌、文案、插画与图片均为 MIOO 原创，不使用任何第三方商标与原图。

## 功能

- 首页：Hero、按场景选购（宝宝 / 情侣 / 家庭 / 时尚 / 父母 / 爸爸 / 婚礼 / 宠物）、尺寸对比、每周最佳作品墙、实拍展示墙、评价、FAQ 搜索
- 定制页：上传照片（JPG / PNG）、文字描述模式、6 张时尚示例、尺寸选择实时改价、预览工作室（旋转 / 缩放 / 换背景）
- 礼品流程（4 步）：选礼品卡（个性化 / 空白卡）→ 选尺寸 / 套装 → 填写收礼人、祝福语、发送时间 → 结算；支付后生成礼品码，收礼人凭码领取
- 结算：支付宝 / 微信支付（**收款人：待设置**，见下方「支付」）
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

支付宝 / 微信支付目前为**流程演示**：下单页可选择支付方式并看到应付金额，但收款商户尚未接入，收款人显示为「待设置」。

正式收款需要：开通支付宝商户 / 微信支付商户号，把商户号与密钥填入环境变量并在 `server/src/index.js` 的结算接口中接入对应 SDK（已预留 `POST /api/checkout` 的接入点，见代码注释）。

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
