#!/usr/bin/env bash
# MIOO 仓库瘦身一键脚本（2026-12-24 更新版）
# 在 MIOO 仓库的本地克隆根目录运行：bash apply-slim.sh
# 做四件事：0) 拉取最新 main  1) 删除源目录重复拷贝 mioo网站搭建2/
#           2) 用压缩版替换 docs 里的三个大文件  3) 提交并推送
set -e
cd "$(dirname "$0")"
if [ ! -d "docs/mioo网站搭建2/assets" ]; then
  echo "错误：请在 MIOO 仓库根目录运行（没找到 docs/mioo网站搭建2/assets）"; exit 1
fi
echo "==> 0/4 拉取最新 main"
git pull
echo "==> 1/4 删除源目录重复拷贝 mioo网站搭建2/"
git rm -r --quiet "mioo网站搭建2" || echo "（源目录已不存在，跳过）"
echo "==> 2/4 替换三个大文件为压缩版"
cp assets-compressed/comm-ivan.mp4 "docs/mioo网站搭建2/assets/comm-ivan.mp4"
cp assets-compressed/comm-rose.mp4 "docs/mioo网站搭建2/assets/comm-rose.mp4"
cp assets-compressed/brand-story.gif "docs/mioo网站搭建2/assets/brand-story.gif"
echo "==> 3/4 提交并推送"
git add -A
git commit -m "MIOO-016: 仓库瘦身——删除 mioo网站搭建2 源目录重复拷贝（87MB），压缩 comm-ivan/comm-rose/brand-story 三个大文件"
git push
echo "完成。打开 https://g19930311.github.io/MIOO/ 验证演示站，并把结果告诉 Muse 复测。"
