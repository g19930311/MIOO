# MIOO 修改纪要 006

- **项目：** MIOO
- **编号：** 006
- **修改日期：** 2026-12-18
- **目标分支：** `main`
- **修改范围：** 基于官方 Logo 参考图制定标准 VI 系统 002（V2.0）、优化官网 Logo / favicon / App 图标、线上同步发布
- **关联目录：** `brand/vi-002/`、`brand/MIOO-VI系统-002.md`、`mioo网站搭建2/`、`docs/mioo网站搭建2/`、`docs/brand/vi-002/`

## 1. 本次修改目的

用户提供了两张官方 Logo 图（竖版发光主标「MIOO 米欧」与 App 图标「米欧头像」）。据此：

1. 将官方 Logo 图形矢量化并补齐组合版本、单色/反白版本、App 图标与 favicon，形成标准 VI 系统 002（V2.0）。
2. 用新 Logo 替换官网页头 / 页脚 / 移动端抽屉 / favicon 中早期重建版 Logo，优化尺寸与比例。
3. 新增一页可在线浏览的 VI 展示板，并同步到 GitHub Pages。

## 2. 依据素材

- `brand/vi-002/ref-original-logo-glow.png`：深底紫色光晕竖版主标（MIOO 字标 + 米欧 + 双侧细线 + TM）。
- `brand/vi-002/ref-original-app-icon.png`：渐变圆角方 App 图标（白色丝带 M + 右上四芒星）。

## 3. 新增 / 修改文件

### 3.1 新增：VI 系统 002

- `brand/MIOO-VI系统-002.md`：标准 VI 规范（设计理念、标志系统、安全空间与最小尺寸、色彩系统、渐变、字体、辅助图形、图标与头像、应用规范、资产清单、待确认事项）。
- `brand/vi-002/`（22 个资产 + 展示板）：
  - 竖版主标：`mioo-logo-primary.svg`、`-dark.svg`、`-mono.svg`、`-white.svg`（1192×454）
  - 横版组合：`mioo-logo-horizontal.svg`、`-dark.svg`、`-mono.svg`、`-white.svg`（1586×283）
  - 英文标准字：`mioo-wordmark.svg`、`-ink.svg`、`-white.svg`（1139×283）
  - 图形符号：`mioo-symbol.svg`、`-mono.svg`、`-white.svg`（736×506）
  - App 图标：`mioo-app-icon.svg`、`mioo-app-icon-1024.png`、`-512.png`、`-180.png`
  - favicon：`mioo-favicon-64.png`、`mioo-favicon-32.png`
  - 参考原件：`ref-original-logo-glow.png`、`ref-original-app-icon.png`
  - `index.html`：VI 展示板（封面光晕主标、标志系统、安全区、色彩、字体、辅助图形、应用、禁用示例）

### 3.2 修改：品牌根目录

- `brand/mioo-logo-lockup.svg`：替换为 V2.0 竖版主标（基于官方参考图重建）。
- `brand/mioo-symbol.svg`：替换为 V2.0 渐变图形符号（丝带 M + 四芒星）。
- `brand/mioo-favicon.png`：替换为新 App 图标（180 px）。

### 3.3 修改：官网（mioo网站搭建2/）

- `assets/mioo-logo-lockup.svg`：替换为新横版组合（MIOO 渐变字标 + 米欧 + TM，1586×283）。
- `assets/mioo-symbol.svg`：替换为新图形符号。
- `assets/mioo-favicon.png`：替换为新 App 图标（180 px）。
- `assets/mioo-app-icon.png`：新增 1024 px App 图标。
- `css/styles.css`：Logo 尺寸适配——页头 42 px（≤480 px 为 34 px）、页脚反白 58 px、移动端抽屉 34 px（≤480 px 为 30 px）。
- `README.md`：补充 Logo 定稿与资产来源说明。

### 3.4 同步发布

- `docs/mioo网站搭建2/`：与 `mioo网站搭建2/` 同步（同一批 Git blob）。
- `docs/brand/vi-002/`：与 `brand/vi-002/` 同步，用于线上浏览 VI 展示板。

## 4. VI 系统要点

1. **标志构成**：M 为波浪丝带、I 为圆角竖条、第 1 个 O 为正圆环、第 2 个 O 为实心圆内嵌四芒星负形；下方「米欧」+ 双侧细线；右上 TM。
2. **色彩（官方图采样）**：星云洋红 `#E680FA`、灵感紫 `#B45BFB`、量子紫蓝 `#5A63FA`、晴空青 `#38BEFC`、深紫墨 `#3A1F6B`、米欧白 `#F8F7FD`；辅助色云朵薰衣草 `#D9C7F4`、透明晴蓝 `#CFE0F8`、晴空亮青 `#62DEFB`、深夜宇宙 `#120926`。
3. **标准渐变**：`linear-gradient(135deg, #E680FA 0%, #B45BFB 30%, #5A63FA 62%, #38BEFC 100%)`；图标渐变另含 `#A44CFB / #4F5DFB` 中间停靠点。
4. **安全空间**：X = 字标高度 H 的 1/4；最小尺寸：竖版主标 H ≥ 46 px、横版组合 H ≥ 24 px、图形符号 H ≥ 16 px。
5. **辅助图形**：四芒星、丝带 M、圆环、细线、深底光晕。
6. **应用**：官网页头 / 页脚 / 抽屉 / favicon、App 图标、社媒头像、名片、礼盒与印刷；含 8 项禁用示例。

## 5. 官网 Logo 优化细节

1. 页头改用新横版组合（渐变字标 + 深紫墨米欧），米欧白底 `#F8F7FD` 上对比度达标；Logo 高度 42 px，位于 64 px 页头垂直居中。
2. 移动端 390 px：横版 Logo 34 px 与「登录」按钮、菜单按钮无重叠、无横向溢出。
3. 页脚深紫墨 `#3A1F6B` 上使用反白横版组合（58 px），与 `footer-watermark` 巨型 M 呼应。
4. favicon 更新为新 App 图标（180 px PNG）；页头/页脚/抽屉均引用同一横版 SVG，便于维护。

## 6. 验证结果

1. 官网本地 1440 px：页头新 Logo 清晰、字号与导航对齐，无破图、无溢出；390 px：Logo 与登录/菜单不重叠。
2. VI 展示板本地 1440 px：封面、标志系统、色彩、应用、禁用示例截图核对通过。
3. 所有 SVG 可被浏览器正常渲染（含渐变与负形）；PNG 图标透明圆角导出为 1024/512/180/64/32。
4. 线上：`https://g19930311.github.io/MIOO/mioo网站搭建2/` 与 `https://g19930311.github.io/MIOO/brand/vi-002/` 发布后返回 200 且引用新 Logo。

## 7. 未完成事项与注意事项

1. CMYK 为采样近似值，正式印刷前需在目标纸张打样确认。
2. 官方参考图为位图，本版为按图重建的矢量版本；若后续取得官方 AI/SVG/PDF 源文件，应以官方源替换并复核字形。
3. 深底发光效果由渐变/投影近似，未固化为印刷素材。
4. 官网图片与视频素材仍为原复刻站资源，正式对外发布前请确认授权或替换。

## 8. 后续建议与约定

1. 每次修改继续新增 `MIOO-修改纪要-XXX.md` 并随改动同次提交推送；涉及官网时同步 `docs/` 镜像并核对线上可访问（延续 005 §7 约定）。
2. 如需对外印刷品，建议基于 `brand/vi-002/` 资产先完成字形轮廓化与实体打样。
3. 后续可由品牌负责人确认「米欧」字形与渐变端点色，再发布 VI 3.0 或补充包装/名片样例。
