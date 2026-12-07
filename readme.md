# somewherein2027

27 届的照片墙。前端 React + Vite，后端 Express，照片文件、点赞记录和管理员接口都由后端提供。

## 目录结构

- `client/` 前端源码，构建产物在 `client/dist/`（已提交，部署时不用再构建）
- `server/` 后端，同时托管 `client/dist` 里的静态文件
- `server/uploads/` 运行时上传的照片
- `server/data/photos.json` 运行时写入的数据

## 本地运行

```bash
npm install          # 根目录
npm run install:all  # 安装前后端依赖

npm run dev          # 开发模式，前端 5173、后端 3001
```

生产模式（用构建好的 dist）：

```bash
npm run build
npm start            # http://localhost:3001
```

## 环境变量

- `PORT` 服务端口，默认 3001
- `ADMIN_PASSWORD` 管理员密码，部署时务必设置

## 页面

- `/` 首页
- `/wall` 照片墙
- `/admin` 管理后台

## 线上部署（Cloudflare Workers）

`worker/` 是线上用的后端，前端仍用 `client/dist` 里的构建产物。照片存 R2，照片记录和点赞存 D1。

```bash
cd worker
npm install

npx wrangler login                 # 浏览器授权
npx wrangler r2 bucket create somewhere27-photos
npx wrangler d1 create somewhere27 # 把输出的 database_id 填进 wrangler.jsonc
npx wrangler d1 execute somewhere27 --remote --file=./schema.sql
npx wrangler secret put ADMIN_PASSWORD
npx wrangler deploy
```

本地预览（不消耗线上额度）：

```bash
cd worker
npx wrangler d1 execute somewhere27 --local --file=./schema.sql
npx wrangler dev --var ADMIN_PASSWORD:你的本地密码
```

`server/` 是早期的 Express 版本，只用于本机开发和留档，线上不跑它。