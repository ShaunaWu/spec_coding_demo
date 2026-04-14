# 环境变量说明

> 最后更新：2026-04-10

---

<!-- AUTO-GENERATED:START -->
## 后端环境变量

配置文件位置：`backend/.env`

| 变量名 | 必填 | 说明 | 示例值 |
|--------|------|------|--------|
| `NODE_ENV` | 否 | 运行环境（默认：development） | `development` / `production` / `test` |
| `PORT` | 否 | 服务端口（默认：3000） | `3000` |
| `DATABASE_URL` | 是 | 数据库连接字符串 | `mysql://root:password@localhost:3306/meeting_room` |
| `REDIS_HOST` | 否 | Redis 主机地址（默认：localhost） | `localhost` |
| `REDIS_PORT` | 否 | Redis 端口（默认：6379） | `6379` |
| `REDIS_PASSWORD` | 否 | Redis 密码（如有） | `your-redis-password` |
| `JWT_SECRET` | **是** | JWT 签名密钥，生产环境必须修改 | `your-super-secret-key-change-in-production` |
| `JWT_ACCESS_EXPIRES_IN` | 否 | Access Token 过期时间（默认：15m） | `15m` |
| `JWT_REFRESH_EXPIRES_IN` | 否 | Refresh Token 过期时间（默认：7d） | `7d` |
| `LOG_LEVEL` | 否 | 日志级别（默认：info） | `debug` / `info` / `warn` / `error` |

<!-- AUTO-GENERATED:END -->

---

## 环境变量详解

### NODE_ENV

控制应用运行模式：
- `development` - 开发模式，启用详细日志和调试功能
- `production` - 生产模式，优化性能，减少日志输出
- `test` - 测试模式，用于单元测试和集成测试

### DATABASE_URL

数据库连接字符串格式：

```bash
# MySQL 格式
mysql://用户名:密码@主机:端口/数据库名

# SQLite 格式（开发环境）
file:./dev.db
```

**注意**：开发环境可使用 SQLite 替代 MySQL，详见 `docs/ai2ai/AI2AI.md`。

### Redis 配置

Redis 用于缓存和会话管理：
- 开发环境可使用内存缓存替代 Redis
- 生产环境必须配置真实 Redis 实例

### JWT 配置

| 配置项 | 说明 | 建议值 |
|--------|------|--------|
| `JWT_SECRET` | **生产环境必须使用强密码**，至少 32 字符随机字符串 | 使用 `openssl rand -base64 32` 生成 |
| `JWT_ACCESS_EXPIRES_IN` | 访问令牌有效期，较短时间更安全 | `15m`（15分钟） |
| `JWT_REFRESH_EXPIRES_IN` | 刷新令牌有效期，用于获取新访问令牌 | `7d`（7天） |

### LOG_LEVEL

控制日志输出详细程度：

| 级别 | 说明 | 适用场景 |
|------|------|----------|
| `debug` | 最详细，包含调试信息 | 开发环境 |
| `info` | 一般信息，记录关键操作 | 生产环境 |
| `warn` | 警告信息，潜在问题 | 生产环境 |
| `error` | 错误信息，仅记录错误 | 生产环境（最低日志） |

---

## 安全注意事项

1. **JWT_SECRET** 生产环境必须修改默认值
2. **DATABASE_URL** 不要将密码硬编码在代码中
3. **.env 文件** 不要提交到 Git 仓库（已在 .gitignore 中排除）
4. 生产环境应使用环境变量或密钥管理服务

---

## 示例配置

### 开发环境

```bash
NODE_ENV=development
PORT=3000
DATABASE_URL=file:./dev.db
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
JWT_SECRET=dev-secret-key-not-for-production
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
LOG_LEVEL=debug
```

### 生产环境

```bash
NODE_ENV=production
PORT=3000
DATABASE_URL=mysql://user:strong_password@prod-host:3306/meeting_room
REDIS_HOST=redis-prod.internal
REDIS_PORT=6379
REDIS_PASSWORD=<from-secrets-manager>
JWT_SECRET=<from-secrets-manager>
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
LOG_LEVEL=info
```

---

## 相关文档

- [开发指南](./CONTRIBUTING.md)
- [运维手册](./RUNBOOK.md)