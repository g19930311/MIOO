#!/usr/bin/env bash
# MIOO 一键部署脚本（阿里云轻量应用服务器 · 中国香港 · Ubuntu）
# 在服务器上执行：bash deploy-aliyun.sh
# 支付与 AI 密钥留空（后续开发），不影响网站运行。
set -e
cd "$(dirname "$0")"

# 1. 安装 Docker（轻量服务器选了 Docker 镜像可跳过）
if ! command -v docker >/dev/null 2>&1; then
  echo "正在安装 Docker..."
  apt-get update -y && apt-get install -y ca-certificates curl gnupg
  install -m 0755 -d /etc/apt/keyrings
  curl -fsSL https://download.docker.com/linux/ubuntu/gpg | gpg --dearmor -o /etc/apt/keyrings/docker.gpg
  chmod a+r /etc/apt/keyrings/docker.gpg
  echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo $VERSION_CODENAME) stable" > /etc/apt/sources.list.d/docker.list
  apt-get update -y && apt-get install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin
fi

# 2. 环境变量：没有 .env 就从示例复制，并生成随机管理员密码与密钥
if [ ! -f .env ]; then
  cp .env.example .env
  ADMIN_PASS=$(openssl rand -hex 12)
  JWT_SECRET=$(openssl rand -hex 32)
  sed -i "s/^ADMIN_PASS=.*/ADMIN_PASS=$ADMIN_PASS/" .env
  sed -i "s/^JWT_SECRET=.*/JWT_SECRET=$JWT_SECRET/" .env
  echo "管理员账号：admin"
  echo "管理员密码：$ADMIN_PASS（请立即保存，登录后在后台改掉）"
fi

# 3. 公网地址（用于支付回调，支付未接通前不影响使用）
PUBLIC_IP=$(curl -fsSL https://ifconfig.me || echo "")
if [ -n "$PUBLIC_IP" ]; then
  sed -i "s|^PUBLIC_BASE_URL=.*|PUBLIC_BASE_URL=http://$PUBLIC_IP:4000|" .env
  sed -i "s|^PAYMENT_RETURN_URL=.*|PAYMENT_RETURN_URL=http://$PUBLIC_IP:4000/#/payment-result|" .env
fi

# 4. 构建并启动
docker compose up -d --build

# 5. 等待并检查
sleep 5
curl -fsSL http://localhost:4000/api/health && echo
 echo "部署完成，访问地址：http://$PUBLIC_IP:4000"
