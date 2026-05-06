# Supabase CRUD 测试接口文档

**基础路径**: `http://localhost:3000/api/test`

---

## 目录

- [初始化](#1-初始化)
- [创建用户 (Create)](#2-创建用户-create)
- [查询用户列表 (Read List)](#3-查询用户列表-read-list)
- [查询用户详情 (Read Detail)](#4-查询用户详情-read-detail)
- [更新用户 (Update)](#5-更新用户-update)
- [删除用户 (Delete)](#6-删除用户-delete)
- [清空数据](#7-清空数据)
- [数据模型](#8数据模型)

---

## 1. 初始化

创建 `test_users` 表（如果不存在）。

### 请求

```
GET /api/test/init
```

### 响应

| 状态码 | 说明 |
|--------|------|
| 200 | 成功 |

```json
{
  "success": true,
  "message": "test_users 表已就绪"
}
```

### 表结构

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | SERIAL | PRIMARY KEY | 自增主键 |
| username | VARCHAR(50) | NOT NULL, UNIQUE | 用户名 |
| email | VARCHAR(100) | NOT NULL, UNIQUE | 邮箱 |
| age | INTEGER | DEFAULT 0 | 年龄 |
| status | VARCHAR(20) | DEFAULT 'active' | 状态 |
| created_at | TIMESTAMP | DEFAULT NOW() | 创建时间 |
| updated_at | TIMESTAMP | DEFAULT NOW() | 更新时间 |

---

## 2. 创建用户 (Create)

新增一条用户记录。

### 请求

```
POST /api/test/users
Content-Type: application/json
```

### 请求体

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| username | string | 是 | 用户名，唯一 |
| email | string | 是 | 邮箱，唯一 |
| age | integer | 否 | 年龄，默认 0 |

### 请求示例

```json
{
  "username": "zhangsan",
  "email": "zhangsan@example.com",
  "age": 25
}
```

### 响应

| 状态码 | 说明 |
|--------|------|
| 201 | 创建成功 |
| 400 | 缺少必填参数 |
| 409 | 用户名或邮箱已存在 |

**201 成功响应：**

```json
{
  "success": true,
  "data": {
    "id": 1,
    "username": "zhangsan",
    "email": "zhangsan@example.com",
    "age": 25,
    "status": "active",
    "created_at": "2026-05-06T09:00:00.000Z",
    "updated_at": "2026-05-06T09:00:00.000Z"
  }
}
```

**400 错误响应：**

```json
{ "error": "username 和 email 为必填项" }
```

**409 错误响应：**

```json
{ "error": "用户名或邮箱已存在" }
```

---

## 3. 查询用户列表 (Read List)

分页查询所有用户。

### 请求

```
GET /api/test/users?page=1&limit=10&status=active
```

### 查询参数

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| page | integer | 否 | 1 | 页码 |
| limit | integer | 否 | 10 | 每页数量 |
| status | string | 否 | - | 状态筛选 (active/inactive) |

### 响应

| 状态码 | 说明 |
|--------|------|
| 200 | 查询成功 |

```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "username": "zhangsan",
      "email": "zhangsan@example.com",
      "age": 25,
      "status": "active",
      "created_at": "2026-05-06T09:00:00.000Z",
      "updated_at": "2026-05-06T09:00:00.000Z"
    },
    {
      "id": 2,
      "username": "lisi",
      "email": "lisi@example.com",
      "age": 30,
      "status": "inactive",
      "created_at": "2026-05-06T08:30:00.000Z",
      "updated_at": "2026-05-06T08:30:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 50,
    "pages": 5
  }
}
```

### 分页参数说明

| 字段 | 类型 | 说明 |
|------|------|------|
| page | integer | 当前页码 |
| limit | integer | 每页条数 |
| total | integer | 总记录数 |
| pages | integer | 总页数 |

---

## 4. 查询用户详情 (Read Detail)

根据 ID 查询单个用户。

### 请求

```
GET /api/test/users/:id
```

### 路径参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | integer | 是 | 用户 ID |

### 响应

| 状态码 | 说明 |
|--------|------|
| 200 | 查询成功 |
| 404 | 用户不存在 |

**200 成功响应：**

```json
{
  "success": true,
  "data": {
    "id": 1,
    "username": "zhangsan",
    "email": "zhangsan@example.com",
    "age": 25,
    "status": "active",
    "created_at": "2026-05-06T09:00:00.000Z",
    "updated_at": "2026-05-06T09:00:00.000Z"
  }
}
```

**404 错误响应：**

```json
{ "error": "用户不存在" }
```

---

## 5. 更新用户 (Update)

根据 ID 更新用户信息（支持部分更新）。

### 请求

```
PUT /api/test/users/:id
Content-Type: application/json
```

### 路径参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | integer | 是 | 用户 ID |

### 请求体

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| username | string | 否 | 新用户名 |
| email | string | 否 | 新邮箱 |
| age | integer | 否 | 新年龄 |
| status | string | 否 | 新状态 (active/inactive) |

> 至少需要传入一个字段

### 请求示例

```json
{
  "username": "newname",
  "status": "inactive"
}
```

### 响应

| 状态码 | 说明 |
|--------|------|
| 200 | 更新成功 |
| 400 | 没有传入任何字段 |
| 404 | 用户不存在 |
| 409 | 用户名或邮箱已存在 |

**200 成功响应：**

```json
{
  "success": true,
  "data": {
    "id": 1,
    "username": "newname",
    "email": "zhangsan@example.com",
    "age": 25,
    "status": "inactive",
    "created_at": "2026-05-06T09:00:00.000Z",
    "updated_at": "2026-05-06T10:00:00.000Z"
  }
}
```

---

## 6. 删除用户 (Delete)

根据 ID 删除单个用户。

### 请求

```
DELETE /api/test/users/:id
```

### 路径参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | integer | 是 | 用户 ID |

### 响应

| 状态码 | 说明 |
|--------|------|
| 200 | 删除成功 |
| 404 | 用户不存在 |

**200 成功响应：**

```json
{
  "success": true,
  "message": "删除成功",
  "data": {
    "id": 1,
    "username": "zhangsan",
    "email": "zhangsan@example.com"
  }
}
```

---

## 7. 清空数据

清空 `test_users` 表中所有数据（保留表结构）。

### 请求

```
DELETE /api/test/clear
```

### 响应

| 状态码 | 说明 |
|--------|------|
| 200 | 清空成功 |

```json
{
  "success": true,
  "message": "所有测试数据已清空"
}
```

---

## 8. 数据模型

### User 对象

```typescript
interface User {
  id: number;
  username: string;
  email: string;
  age: number;
  status: 'active' | 'inactive';
  created_at: string;   // ISO 8601 格式时间戳
  updated_at: string;   // ISO 8601 格式时间戳
}
```

### Pagination 对象

```typescript
interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}
```

### 统一响应格式

```typescript
// 成功 - 单条数据
interface SuccessResponse<T> {
  success: true;
  data: T;
}

// 成功 - 列表数据（带分页）
interface SuccessListResponse<T> {
  success: true;
  data: T[];
  pagination: Pagination;
}

// 成功 - 操作消息
interface SuccessMessageResponse {
  success: true;
  message: string;
  data?: T;
}

// 错误
interface ErrorResponse {
  error: string;
}
```

---

## 快速测试命令

```bash
BASE="http://localhost:3000/api/test"

# 1. 初始化表
curl $BASE/init

# 2. 创建用户
curl -X POST $BASE/users \
  -H "Content-Type: application/json" \
  -d '{"username":"test","email":"test@test.com","age":20}'

# 3. 查询列表
curl "$BASE/users?page=1&limit=5"

# 4. 查询详情
curl $BASE/users/1

# 5. 更新用户
curl -X PUT $BASE/users/1 \
  -H "Content-Type: application/json" \
  -d '{"status":"inactive"}'

# 6. 删除用户
curl -X DELETE $BASE/users/1

# 7. 清空数据
curl -X DELETE $BASE/clear
```

---

## 错误代码速查

| HTTP 状态码 | 错误场景 |
|-------------|---------|
| 400 | 缺少必填参数 / 无有效字段 |
| 404 | 资源不存在（用户ID无效） |
| 409 | 数据冲突（唯一约束违反） |
| 500 | 服务器内部错误 |
