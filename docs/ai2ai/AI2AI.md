# AI 工作记录

> 最后更新：2026-04-09

---

## 工作总结

### Phase 1 - 项目初始化与基础架构 (已完成)

**完成时间**：2026-04-09

#### 1.1 项目脚手架搭建

- 后端项目初始化：Express + TypeScript + Prisma + Redis
- 前端项目初始化：Vue 3 + Vite + Element Plus + Pinia + Vue Router
- 项目目录结构按架构文档分层设计搭建
- `.gitignore` 配置完成

#### 1.2 数据库设计与初始化

- Prisma Schema 定义了 6 张核心数据表：
  - `users` - 用户表（含角色/状态枚举）
  - `rooms` - 会议室表（含状态/可用时段）
  - `room_facilities` - 会议室设施表（含设施类型枚举）
  - `reservations` - 预约表（含预约状态枚举）
  - `notifications` - 通知表
  - `notification_logs` - 通知日志表（含渠道/状态枚举）
- 种子数据：1个管理员(admin@example.com/admin123)、1个普通员工(employee@example.com/employee123)、3间示例会议室

#### 1.3 后端基础架构

- Express 路由系统：按模块组织（user routes）
- 中间件：CORS / Helmet / body-parser / 全局错误处理 / 请求日志
- Prisma 数据库连接
- Redis 客户端封装
- Winston 日志配置（console + file）
- 环境变量配置（.env.example）

#### 1.4 前端基础架构

- Vue 3 + Composition API
- Vite 配置（代理 / 别名 / Element Plus 按需导入）
- Pinia 状态管理（user store）
- Vue Router 路由配置 + 守卫（未登录重定向、已登录禁止访问登录页）
- Axios 请求封装（Token 注入、401 自动刷新、请求队列）

#### 1.5 基础认证功能

- 用户注册 API：POST /api/users/register
- 用户登录 API：POST /api/users/login（返回双 Token）
- 用户登出 API：POST /api/users/logout（Token 黑名单 + Redis 清除）
- Token 刷新 API：POST /api/users/refresh-token
- 获取当前用户 API：GET /api/users/me
- JWT 双 Token 机制：Access Token 15分钟 + Refresh Token 7天
- bcryptjs 密码加密/比对
- Zod 请求校验
- 前端登录/注册页面 + 登录状态管理

---

## 重要文件

| 文件 | 说明 |
|------|------|
| `backend/prisma/schema.prisma` | 数据库模型定义 |
| `backend/src/app.ts` | Express 应用入口 |
| `backend/src/server.ts` | HTTP 服务启动 |
| `backend/src/api/index.ts` | 路由注册汇总 |
| `backend/src/service/user/user.service.ts` | 用户业务逻辑 |
| `backend/src/shared/utils/jwt.util.ts` | JWT 工具 |
| `frontend/src/api/request.ts` | Axios 封装 |
| `frontend/src/stores/user.ts` | 用户状态管理 |
| `frontend/src/router/index.ts` | 路由配置 |

---

## 关键决策

1. **Prisma 字段映射**：数据库字段使用 snake_case，TypeScript 侧通过 `@map` 映射
2. **Redis Token 存储**：Refresh Token 存 Redis（key: `refresh_token:{userId}`，TTL: 7天）
3. **Token 黑名单**：登出时将 Access Token 加入 Redis 黑名单，TTL 为 Token 剩余有效期
4. **Axios 401 刷新**：使用请求队列机制，避免并发请求时多次刷新
5. **Element Plus 按需导入**：通过 unplugin-auto-import + unplugin-vue-components 实现

---

## 开发环境配置说明

> **重要**：以下为开发环境的临时配置，生产部署时需切换回标准配置。

### 数据库：SQLite（开发）vs MySQL（生产）

| 环境 | 数据库 | 说明 |
|------|--------|------|
| 开发环境 | SQLite | 无需安装 MySQL，数据存储在 `backend/dev.db` |
| 生产环境 | MySQL 8.0+ | 需修改 `DATABASE_URL` 并执行 `npx prisma migrate deploy` |

**切换方式**：
```bash
# 开发环境（当前）
DATABASE_URL="file:./dev.db"

# 生产环境（需切换）
DATABASE_URL="mysql://user:password@localhost:3306/meeting_room"
```

**注意事项**：
- SQLite 不支持原生 ENUM，已改为 String 类型存储，功能等价
- 生产环境需在 `schema.prisma` 中将 `provider = "sqlite"` 改回 `provider = "mysql"`

### 缓存：内存缓存（开发）vs Redis（生产）

| 环境 | 缓存方案 | 说明 |
|------|----------|------|
| 开发环境 | 内存缓存 | 无需安装 Redis，Token 存储在进程内存 |
| 生产环境 | Redis 7.0+ | 支持分布式部署、持久化 |

**切换方式**：
```typescript
// backend/src/infrastructure/cache/redis.client.ts
// 生产环境需恢复 Redis 客户端连接逻辑

// 开发环境（当前）：跳过 Redis，使用内存缓存
export async function connectRedis(): Promise<void> {
  logger.info('Using in-memory cache');
}

// 生产环境：恢复真实 Redis 连接
export async function connectRedis(): Promise<RedisClientType> {
  redisClient = createClient({ ... });
  await redisClient.connect();
  return redisClient;
}
```

**影响范围**：
- Refresh Token 存储
- Token 黑名单
- 会议室状态缓存（Phase 3+）

---

## 遗留问题

1. **生产部署前**：需将 SQLite 切换回 MySQL，内存缓存切换回 Redis
2. **前端构建警告**：Element Plus 整体导入导致 chunk 较大，后续可优化为完全按需导入
3. **测试数据**：当前种子数据仅供开发测试，生产环境需重新初始化
