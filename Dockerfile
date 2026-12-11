# syntax=docker/dockerfile:1
# ---- 构建阶段：安装依赖并构建前端 ----
FROM node:20-slim AS build
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends python3 make g++ \
  && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json* ./
COPY client/package.json ./client/
COPY server/package.json ./server/
RUN npm install --workspaces --include-workspace-root
COPY . .
RUN npm run build

# ---- 运行阶段：只带后端 + 构建产物 ----
FROM node:20-slim
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends python3 make g++ \
  && rm -rf /var/lib/apt/lists/*
ENV NODE_ENV=production
COPY package.json package-lock.json* ./
COPY client/package.json ./client/
COPY server/package.json ./server/
RUN npm install --workspaces --include-workspace-root --omit=dev \
  && npm rebuild better-sqlite3 --workspace=server || true
COPY --from=build /app/client/dist ./client/dist
COPY server ./server
RUN mkdir -p server/data server/uploads
VOLUME ["/app/server/data", "/app/server/uploads"]
EXPOSE 4000
CMD ["npm", "start"]
