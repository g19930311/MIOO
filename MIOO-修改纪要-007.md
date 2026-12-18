# MIOO 修改纪要 007

- **项目：** MIOO 米欧
- **编号：** 007
- **修改日期：** 2026-12-18
- **目标分支：** `main`
- **修改范围：** 基于用户新提供的两张参考图（品牌名片 + 品牌总览）创作发散**方案 B「星伴计划」**——角色 IP、品牌四动作、马卡龙色板、品牌口号、VI 展示板与官网概念页，并同步线上发布
- **关联目录：** `brand/plan-b/`、`mioo网站搭建2/plan-b.html`、`docs/brand/plan-b/`、`docs/mioo网站搭建2/`

## 1. 本次修改目的

用户发来两张新的品牌参考图（含星伴熊角色、马卡龙配色、Dream/Create/Object/Together 四动作图标、口号「让图片成为有趣的礼物。」与「让想象力拥有真实的形状。」），要求发散思维做一版**方案 B**，与已上线的方案 A（VI-002 标准 · 极简科技紫）形成可选方向。

## 2. 新增 / 修改文件

### 2.1 方案 B 品牌资产（新增）

- `brand/plan-b/index.html`：方案 B VI 展示板（封面、概念、品牌四动作、色板、星伴熊、Logo 用法、应用 mock、A/B 对比）。
- `brand/plan-b/MIOO-方案B-品牌视觉方案.md`：方案 B 品牌视觉方案文档（定位、四动作、色板、口号、角色规则、应用、清单）。
- `brand/plan-b/assets/plan-b-bear.png`：星伴熊概念插画（按参考图描述 AI 生成）。
- `brand/plan-b/assets/icon-dream.svg`、`icon-create.svg`、`icon-object.svg`、`icon-together.svg`：品牌四动作图标（四芒星 / 丝带 M / 圆环 / 爱心）。
- `brand/plan-b/assets/mioo-logo-horizontal*.svg`、`mioo-logo-primary*.svg`、`mioo-symbol.svg`、`mioo-app-icon*.png`：官网 Logo 资产副本。

### 2.2 官网方案 B 概念页（新增）

- `mioo网站搭建2/plan-b.html`：方案 B 官网首页概念稿（首屏星伴熊 + 四动作浮动标签 + 大标题「让图片成为有趣的礼物。」；品牌四动作、四步玩法、灵感作品、他们的故事、承诺、渐变 CTA、返回方案 A 链接）。
- `mioo网站搭建2/assets/plan-b-bear.png`、`icon-dream.svg`、`icon-create.svg`、`icon-object.svg`、`icon-together.svg`。
- 方案 A 的标准版页面（含 `index.html` 等 9 个页面）**未被修改**。

### 2.3 线上同步

- `docs/brand/plan-b/`：与 `brand/plan-b/` 同步，GitHub Pages 可在线浏览展示板。
- `docs/mioo网站搭建2/`：整体重新同步（包含新增 `plan-b.html` 与 5 个 assets）。

## 3. 方案 B 核心内容

1. **定位：** 方案 A = 标志先行（极简、科技、主站标准）；方案 B = 角色先行（温暖、陪伴、礼赠与社媒限定）。
2. **品牌角色：** 星伴熊 MIOO Bear——穿宇航服的小熊抱着发光星星坐在云上；主视觉居右/居下，左侧留给标题，永远与星星一起出现。
3. **品牌四动作：** 灵感 Dream（四芒星）→ 创造 Create（丝带 M）→ 物质 Object（圆环）→ 陪伴 Together（爱心）。
4. **色板（参考图采样）：** 星云紫 `#A35EFB`、薰衣草 `#DABBFD`、晴空蓝 `#B8DFFD`、薄荷绿 `#DAECE1`、樱花粉 `#FED6DE`、蜜桃橙 `#FEDDC0`；文字星夜紫 `#46218C`、底色奶白 `#FBFAFF`；主渐变 `linear-gradient(135deg,#A35EFB 0%,#7F7BFB 45%,#5AB7FD 100%)`。
5. **口号系统：** 主口号「让图片成为有趣的礼物。」品牌句「让想象力拥有真实的形状。」英文句 `IMAGINATION BECOMES OBJECT.`。
6. **应用：** 展示板含浅底/深底 Logo、名片 mock（占位姓名，未使用参考名片上的真实个人信息）、圆形封口贴、手机首屏 mock；官网概念页为完整落地示例。

## 4. 验证结果

1. 本地 1440px：VI 展示板与 `plan-b.html` 截图核对通过，无破图、无横向溢出；展示板 0 控制台报错。
2. 本地 390px：`plan-b.html` 移动端首屏与导航正常，无重叠、无溢出。
3. 品牌四动作 4 个 SVG 图标均可渲染；星伴熊插画与 Logo 引用正常。
4. 线上：`https://g19930311.github.io/MIOO/brand/plan-b/` 与 `https://g19930311.github.io/MIOO/mioo网站搭建2/plan-b.html` 发布后返回 200。

## 5. 未完成事项与注意事项

1. 星伴熊为 AI 生成的概念插画，用于方向提案；正式采用前需要插画师精修或替换为官方角色三视图。
2. 参考名片上的姓名、电话、邮箱属于个人真实信息，未复制到仓库或线上页面；展示板用占位文案替代。
3. 方案 B 是发散提案，未替换方案 A 的任何正式页面与 VI-002 规范；需品牌负责人拍板 A/B 的取舍与分层方式。
4. 方案 B 色板为参考图采样值，未做印刷打样；CMYK 在正式印刷前确认。

## 6. 后续建议

1. 选择路径：A 独用（保持现状）/ A 主站 + B 限定皮肤（推荐）/ 以 B 全面替换 A。
2. 若采用 B：补全星伴熊动作库（至少 4 个姿态）+ 包装贴纸刀模 + 社媒模板。
3. 下一次修改继续新增 `MIOO-修改纪要-008.md`，并同次同步线上镜像（延续 005 §7 约定）。
