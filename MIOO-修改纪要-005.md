# MIOO 修改纪要 005

- **项目：** MIOO
- **编号：** 005
- **修改日期：** 2026-12-17
- **目标分支：** `main`
- **修改范围：** MIOO 米欧官网中文版（`mioo网站搭建2/`）上线、品牌 VI 替换、全站中文化、GitHub Pages 线上预览
- **关联文件：** `mioo网站搭建2/`（13 项）、`docs/mioo网站搭建2/`（线上发布目录，同内容）

## 1. 本次修改目的

在 Doodles Toy Factory 复刻站的基础上，按 MIOO 米欧官方 VI 完成品牌替换与全站中文化，形成独立官网目录 `mioo网站搭建2/`，并接入 GitHub Pages 生成可直接访问的线上预览链接。

## 2. 新增文件与目录

- `mioo网站搭建2/index.html`：首页（Hero 轮播、数据背书、按场景选购、社区评价、订阅、三步流程、本周最佳、对比表、规格配置、品牌故事、万物皆可成手办、用户评价、承诺、钥匙扣 + 组合购、FAQ、礼品卡、最终 CTA、页脚）
- `mioo网站搭建2/create.html`：定制手办（上传照片 / 文字描述 → 预览 → 规格 → 加购，前端演示）
- `mioo网站搭建2/explore.html`：作品画廊（吸顶分类 Tab + 24 图本周最佳 + 7 个分类横滑画廊）
- `mioo网站搭建2/best-of-the-week.html`：本周最佳 24 张作品卡 + 底部 CTA
- `mioo网站搭建2/gift.html`：礼品卡（两种礼品卡切换 + 个性化表单）
- `mioo网站搭建2/faq.html`：常见问题 13 题
- `mioo网站搭建2/gallery.html`、`terms.html`、`privacy.html`
- `mioo网站搭建2/css/styles.css`、`mioo网站搭建2/js/main.js`
- `mioo网站搭建2/assets/`：105 个本地素材（含 MIOO 官方 Logo/favicon/symbol、字体、图片、视频）
- `mioo网站搭建2/README.md`
- `docs/mioo网站搭建2/`：GitHub Pages 发布镜像（与本目录内容一致，复用同一批 Git blob）
- `MIOO-修改纪要-005.md`：本说明文件

## 3. 品牌 VI 与内容改动

1. 品牌标识：页头使用 MIOO 官方横向锁定 Logo `mioo-logo-lockup.svg`；移动端抽屉与页脚使用反白版；favicon 使用官方 `mioo-favicon.png`；新增 `mioo-symbol.svg` 备用。
2. 品牌色：替换为官方色板——深紫 `#3A1F6B`、灵感紫 `#A978FB`、梦幻靛蓝 `#5C71F4`、物质天蓝 `#43B9E8`、米欧白 `#F8F7FD`、云朵薰衣草 `#D9C7F4`、透明晴蓝 `#CFE0F8`。
3. 视觉：Hero、主按钮、礼品卡插画改用 MIOO 品牌渐变 `#A978FB → #7855F1 → #5C71F4 → #43B9E8`；标题高亮下划线同步换色；页头改为浅底深紫字。
4. 品牌名统一为「MIOO 米欧」；页面语言设为 `zh-CN`；全部标题、导航、正文、FAQ、条款、alt/aria 文案已中文化，`Doodle/Doodles` 残留为 0。
5. 交互保持可用：Hero 7 组轮播、媒体弹窗、评价视频、规格 Tab、订阅表单、FAQ 手风琴、Cookie、移动菜单、定制页生成流程、礼品卡选项表单。

## 4. 线上预览

- GitHub Pages（沿用仓库既有 `main` / `docs` 发布源，`.nojekyll` 已存在）：
  - 官网线上地址：https://g19930311.github.io/MIOO/mioo网站搭建2/
  - 首页：https://g19930311.github.io/MIOO/mioo网站搭建2/index.html
- 原 `docs/index.html` 站点保持不变，新站点作为子目录发布，不互相影响。

## 5. 验证结果

1. 本地 1440px 视口：官方 Logo 正常加载（naturalWidth 300）、无破图、无横向溢出（docW 1425 < 1440）；移动端 390px：Logo 与标题不遮挡、无溢出。
2. 9 个页面标题均为中文；HTML 中 `Doodle/Doodles` 及旧 `logo.svg` 引用为 0；`node --check js/main.js` 通过。
3. 远端目录校验：`mioo网站搭建2/` 13 项顶层内容、`assets/` 105 项；仓库根目录原 README 等文件不受影响。
4. GitHub Pages 发布后访问线上地址返回 200，页面标题为「MIOO 米欧」。

## 6. 未完成事项与注意事项

1. 客服邮箱使用占位地址 `hello@mioo.example`，上线前替换为真实邮箱。
2. 图片 / 视频素材来自原复刻站，仅用于演示；正式对外发布前请确认授权或替换。
3. 纯前端静态站：AI 生成、登录、购物车结算与支付为前端演示状态，不含后端。
4. MIOO 官方 Logo 锁档为可编辑 `<text>` SVG，依赖客户端字体（Plus Jakarta Sans / Noto Sans SC / 系统字体）渲染。

## 7. 变更流程约定（自本次起长期执行）

1. 每次修改都新增一份 `MIOO-修改纪要-XXX.md`（顺延编号，置于仓库根目录），写明：修改目的、新增 / 修改文件清单、功能与视觉变化、验证结果、未完成事项与后续建议。
2. 修改说明文件必须与本次代码 / 素材改动放在**同一次提交**中推送，保持改动与说明一一对应。
3. 推送后同步更新本次修改涉及的线上预览，并核对线上可访问。
