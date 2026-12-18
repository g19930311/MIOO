# MIOO 米欧 · 官网（中文版）

把任意照片变成 MIOO 原创画风的全彩 3D 打印手办 / 钥匙扣的 DTC 营销官网，基于 Doodles Toy Factory 页面结构做 1:1 复刻，并完成 **MIOO 米欧品牌 VI 替换 + 全站中文化**。

> 纯前端静态站点，无需构建，离线可运行。

## 本地预览

```bash
# 方式一：直接双击 index.html
# 方式二：起一个本地静态服务器
python -m http.server 8124
# 打开 http://127.0.0.1:8124/index.html
```

## 页面结构

| 文件 | 说明 |
|---|---|
| `index.html` | 首页：Hero 轮播、数据背书、按场景选购、社区评价、订阅、三步流程、本周最佳、对比表、规格配置、品牌故事、万物皆可成手办、用户评价、承诺、钥匙扣 + 组合购、FAQ、礼品卡、最终 CTA、页脚 |
| `create.html` | 定制手办：上传照片 / 文字描述 → 生成预览 → 选规格 → 加入购物车（演示） |
| `explore.html` | 作品画廊：吸顶分类 Tab、本周最佳 24 图、7 个分类横滑画廊 |
| `best-of-the-week.html` | 本周最佳：24 张作品卡 + 底部 CTA |
| `gift.html` | 礼品卡：两种礼品卡类型切换 + 个性化表单（演示） |
| `faq.html` | 常见问题：13 题手风琴 |
| `gallery.html` | 我的手办（未登录空态） |
| `terms.html` / `privacy.html` | 服务条款 / 隐私政策 |

## 目录

```
mioo网站搭建2/
├── index.html … 9 个 HTML 页面
├── css/styles.css        # 全部样式与设计 Token
├── js/main.js            # 轮播、弹窗、Tab、手风琴、表单、上传、Cookie、移动菜单
└── assets/               # 字体（Gilroy）、图片、视频、SVG、favicon（全部本地化）
```

## 品牌与内容

- 品牌标识：MIOO 米欧官方 VI —— 横向锁定 Logo `assets/mioo-logo-lockup.svg`（页头）、反白锁档（移动端抽屉 / 页脚）、favicon `assets/mioo-favicon.png`、图形符号 `assets/mioo-symbol.svg`
- 品牌色：MIOO 深紫 `#3A1F6B`、灵感紫 `#A978FB`、梦幻靛蓝 `#5C71F4`、物质天蓝 `#43B9E8`、米欧白 `#F8F7FD`、云朵薰衣草 `#D9C7F4`、透明晴蓝 `#CFE0F8`；主按钮与 Hero 使用 MIOO 品牌渐变
- 品牌字体：官网沿用 Gilroy（拉丁）+ 系统中文黑体（PingFang SC / Microsoft YaHei）
- Logo 定稿：基于 2026-12 提供的官方 Logo 图重建的矢量资产（`brand/vi-002/`），官网页头使用横版组合 `assets/mioo-logo-lockup.svg`，favicon 使用 App 图标 `assets/mioo-favicon.png`

- 主语言：简体中文（`<html lang="zh-CN">`），保留美元价格 `$` 与品牌名 `MIOO`、社交媒体名等专有名词
- 页面文案：已做中文化改写；客服邮箱使用占位地址 `hello@mioo.example`，上线前请替换为真实邮箱
- 素材：字体、图片与视频来自原站本地化文件，仅用于复刻演示；正式发布前请确认品牌与素材授权

## 已实现的交互

- 首页 Hero 7 组文案 + 图片轮播（自动 4.5s、箭头 / 圆点 / 悬停暂停）
- 媒体背书弹窗（Forbes / Variety / Vogue）
- 社区评价视频点击播放
- 商品规格 Tab：3 英寸 / 4 英寸 / 钥匙扣，联动标题、价格、卖点与视频
- 订阅表单状态、FAQ 手风琴、Cookie 同意条、滚动入场动画
- `/create`：图片拖拽 / 选择（最多 2 张，JPG/PNG）或文字描述 → 生成预览
- `/gift`：礼品卡类型切换 → 个性化表单
- 移动端（390px）：汉堡菜单全屏抽屉、Hero 单列布局、无横向溢出

## 说明

AI 生成、登录、购物车结算与支付为前端演示状态，不含后端。
