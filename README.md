# Express Supabase Direct

基于 Express 框架的 Web 应用，集成 Supabase 数据库直连（Direct Connection / Transaction Pooler 模式）。

## 技术栈

| 技术           | 版本    | 用途                       |
| -------------- | ------- | -------------------------- |
| **Express**    | ~4.16.1 | Web 框架                   |
| **Jade (Pug)** | ~1.11.0 | 模板引擎                   |
| **Supabase**   | -       | 云端 PostgreSQL 数据库服务 |
| **pg**         | ^8.20.0 | PostgreSQL 数据库驱动      |
| **dotenv**     | ^17.4.2 | 环境变量管理               |
| **Nodemon**    | ^3.0.2  | 开发时热更新               |

## 已实现功能

- ✅ Supabase 数据库直连（Transaction Pooler 模式）
- ✅ 数据库连接模块封装（单例模式、自动重连）
- ✅ 健康检查接口 `/health`
- ✅ CRUD 测试接口（增删改查完整示例）
- ✅ 开发环境热更新（nodemon）
- ✅ 启动时打印端口地址
- ✅ 接口文档（api-docs）

## 项目结构

```
express-supabase-direct/
├── api-docs/
│   └── supabase-crud.md      # 接口文档
├── bin/
│   └── www                   # 启动入口（含端口打印）
├── config/
│   └── db.js                 # 数据库连接模块
├── public/
│   └── stylesheets/          # 静态资源
├── routes/
│   ├── index.js              # 首页路由
│   ├── users.js              # 用户路由
│   └── test-supabase.js      # Supabase CRUD 测试接口
├── views/                    # 视图模板
├── app.js                    # 应用主文件
├── .env                      # 环境变量配置
├── nodemon.json              # 热更新配置
├── package.json              # 项目配置
└── README.md                 # 项目文档
```

## 安装依赖

```bash
npm install
```

### 依赖说明

**生产依赖 (dependencies)：**

| 包名          | 版本    | 说明                             |
| ------------- | ------- | -------------------------------- |
| express       | ~4.16.1 | Web 框架核心                     |
| jade          | ~1.11.0 | 模板引擎                         |
| pg            | ^8.20.0 | PostgreSQL 驱动（Supabase 直连） |
| dotenv        | ^17.4.2 | .env 环境变量加载                |
| cookie-parser | ~1.4.4  | Cookie 解析中间件                |
| debug         | ~2.6.9  | 调试工具                         |
| http-errors   | ~1.6.3  | HTTP 错误处理                    |
| morgan        | ~1.9.1  | 日志中间件                       |

**开发依赖 (devDependencies)：**

| 包名    | 版本   | 说明                    |
| ------- | ------ | ----------------------- |
| nodemon | ^3.0.2 | 文件变化监听 + 自动重启 |

## 快速开始

### Step 1: 配置环境变量

复制或创建 `.env` 文件：

```bash
# Supabase 直连连接字符串（Transaction Pooler 模式）
DATABASE_URL=postgresql://用户名:密码@主机:6543/postgres
```

> ⚠️ 密码中的特殊字符（如 `@`）需要 URL 编码为 `%40`

### Step 2: 启动开发服务器（支持热更新）

```bash
npm run dev
```

启动后会显示：

```
====================================
  Server is running!
  Local:   http://localhost:3000
====================================
```

### Step 3: 启动生产服务器

```bash
npm start
```

## 命令说明

| 命令          | 说明                                 |
| ------------- | ------------------------------------ |
| `npm run dev` | 开发模式启动，支持代码修改后自动重启 |
| `npm start`   | 生产模式启动                         |

## 接口列表

### 基础接口

| 方法 | 路径      | 说明                           |
| ---- | --------- | ------------------------------ |
| GET  | `/`       | 首页                           |
| GET  | `/users`  | 用户页面                       |
| GET  | `/health` | 服务器健康检查（含数据库状态） |

### Supabase CRUD 测试接口

基础路径：`/api/test`

| 方法   | 路径                  | 说明                     |
| ------ | --------------------- | ------------------------ |
| GET    | `/api/test/init`      | 初始化 test_users 表     |
| POST   | `/api/test/users`     | 创建用户                 |
| GET    | `/api/test/users`     | 查询用户列表（分页）     |
| GET    | `/api/test/users/:id` | 查询用户详情             |
| PUT    | `/api/test/users/:id` | 更新用户（支持部分更新） |
| DELETE | `/api/test/users/:id` | 删除用户                 |
| DELETE | `/api/test/clear`     | 清空所有测试数据         |

详细接口文档请查看：[api-docs/supabase-crud.md](./api-docs/supabase-crud.md)

## 环境变量

| 变量名         | 必填  | 说明                    | 示例                                  |
| -------------- | ----- | ----------------------- | ------------------------------------- |
| `DATABASE_URL` | ✅ 是 | Supabase 直连连接字符串 | `postgresql://user:pass@host:6543/db` |
| `PORT`         | 否    | 服务端口，默认 3000     | `3000`、`8080`                        |

通过环境变量配置端口：

```bash
PORT=8080 npm run dev
```

## 数据库配置

### 连接方式：Supabase Transaction Pooler（直连模式）

```
协议:     postgresql
端口:     6543 (Transaction Pooler)
SSL:      必须开启
超时时间: 10秒
```

### config/db.js 模块功能

```
导出方法:
├── connectDB()      - 连接数据库（单例模式，全局共享）
├── query(sql, params) - 执行 SQL 查询（参数化防注入）
├── checkHealth()    - 健康检查（查询数据库当前时间）
├── closeDB()        - 关闭数据库连接
└── getClient()      - 获取数据库客户端实例
```

**特性：**

- 单例模式（全局共享一个连接，避免连接泄漏）
- 自动 URL 解析和密码解码
- SSL 安全连接
- 连接超时 10 秒
- 进程退出时自动关闭连接（SIGINT 处理）

### 使用示例

在路由中使用数据库：

```javascript
var db = require("../config/db");

router.get("/example", async function (req, res, next) {
  try {
    const result = await db.query("SELECT * FROM users WHERE status = $1", [
      "active",
    ]);
    res.json({ success: true, data: result.rows });
  } catch (error) {
    next(error);
  }
});
```

## 热更新配置

项目使用 `nodemon` 实现开发时热更新：

**监听目录：**

- `bin/` - 启动入口
- `routes/` - 路由文件
- `views/` - 视图模板
- `config/` - 配置文件
- `app.js` - 主应用文件

**监听文件类型：** `.js`, `.json`, `.jade`, `.css`

**忽略目录：** `node_modules/`, `*.log`, `.git`

**重启延迟：** 1秒（避免频繁修改导致多次重启）

修改以上任意文件后，服务器会自动重启。

## 开发指南

### 添加新路由

1. 在 `routes/` 目录下创建新的路由文件
2. 在 `app.js` 中引入并注册路由

```javascript
// app.js
var newRouter = require("./routes/new");
app.use("/new", newRouter);
```

### 修改端口

方式一：通过环境变量

```bash
PORT=8080 npm run dev
```

方式二：修改 `bin/www` 中的默认值

```javascript
var port = normalizePort(process.env.PORT || "8080");
```

### 测试数据库连接

```bash
# 方式一：访问健康检查接口
curl http://localhost:3000/health

# 方式二：初始化测试表并创建数据
curl http://localhost:3000/api/test/init
curl -X POST http://localhost:3000/api/test/users \
  -H "Content-Type: application/json" \
  -d '{"username":"test","email":"test@test.com"}'
curl http://localhost:3000/api/test/users
```

## Apipost 接口测试

项目已生成完整的接口文档，可直接导入 Apipost 进行测试。

详细配置请查看：[api-docs/supabase-crud.md](./api-docs/supabase-crud.md)

**快速导入步骤：**

1. 打开 Apipost → 新建项目
2. 手动添加接口（参考 api-docs 文档中的每个接口配置）
3. 设置环境变量 `base_url` 为 `http://localhost:3000`
4. 按推荐顺序测试：init → create → list → detail → update → delete
