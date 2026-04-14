# 运维手册

> 最后更新：2026-04-10

---

## 健康检查

### 健康检查端点

| 端点 | 方法 | 说明 |
|------|------|------|
| `/api/health` | GET | 服务健康状态检查 |

**响应示例**：

```json
{
  "success": true,
  "message": "Server is running"
}
```

---

## 部署流程

### 本地开发环境

1. 安装依赖
```bash
cd backend && npm install
cd frontend && npm install
```

2. 配置环境变量
```bash
cd backend
cp .env.example .env
# 编辑 .env 配置
```

3. 初始化数据库
```bash
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
```

4. 启动服务
```bash
# 后端（端口 3000）
cd backend && npm run dev

# 前端（端口 5173）
cd frontend && npm run dev
```

### 生产构建

#### 后端构建

```bash
cd backend
npm run build          # TypeScript 编译
npm run start          # 启动生产服务
```

构建产物位于 `backend/dist/` 目录。

#### 前端构建

```bash
cd frontend
npm run build          # vue-tsc + vite build
npm run preview        # 本地预览构建结果
```

构建产物位于 `frontend/dist/` 目录。

---

## 常见问题与解决方案

### 问题 1：数据库连接失败

**症状**：
```
Error: Can't reach database server at `localhost:3306`
```

**解决方案**：
1. 检查 MySQL 服务是否运行
2. 验证 `DATABASE_URL` 配置是否正确
3. 开发环境可切换到 SQLite：
```bash
DATABASE_URL=file:./dev.db
```

### 问题 2：Redis 连接失败

**症状**：
```
Error: Redis connection failed
```

**解决方案**：
1. 检查 Redis 服务状态：`redis-cli ping`
2. 开发环境会自动使用内存缓存替代
3. 生产环境确保 Redis 配置正确

### 问题 3：JWT Token 无效

**症状**：
```
JsonWebTokenError: invalid signature
```

**解决方案**：
1. 确保 `JWT_SECRET` 在前后端一致
2. 生产环境使用强密钥（至少 32 字符）
3. 检查 Token 是否过期

### 问题 4：Prisma Client 未生成

**症状**：
```
Error: @prisma/client did not initialize yet
```

**解决方案**：
```bash
cd backend
npm run prisma:generate
```

### 问题 5：前端类型检查失败

**症状**：
```
vue-tsc type check errors
```

**解决方案**：
1. 检查 TypeScript 类型定义
2. 运行 `npm run build` 查看详细错误
3. 确保所有依赖已安装

---

## 数据库管理

### Prisma Studio

可视化数据库管理工具：

```bash
cd backend
npm run prisma:studio
```

默认地址：`http://localhost:5555`

### 数据库迁移

```bash
# 创建新迁移
npm run prisma:migrate -- --name <migration-name>

# 查看迁移状态
prisma migrate status

# 回滚迁移（开发环境）
prisma migrate resolve --rolled-back <migration-name>
```

### 重置数据库

```bash
# 警告：此操作会删除所有数据
prisma migrate reset
```

---

## 日志管理

### 日志位置

日志输出到控制台，使用 Winston 日志框架。

### 日志级别控制

通过 `LOG_LEVEL` 环境变量控制：

| 环境 | 建议级别 |
|------|----------|
| 开发 | `debug` |
| 生产 | `info` |
| 故障排查 | `debug` |

---

## 监控端点

当前阶段（Phase 1）仅有基础健康检查：

- `/api/health` - 服务状态

后续阶段将添加：
- 会议室使用率统计
- 用户活跃度监控
- 预约成功率监控

---

## 回滚流程

### 代码回滚

```bash
git revert <commit-hash>
# 或
git reset --hard <commit-hash>
```

### 数据库回滚

```bash
# 开发环境
prisma migrate resolve --rolled-back <migration-name>

# 生产环境需谨慎，建议备份后操作
```

---

## 告警与升级

### 告警场景

| 场景 | 级别 | 处理 |
|------|------|------|
| 服务无法启动 | 高 | 检查依赖和环境配置 |
| 数据库连接失败 | 高 | 检查数据库服务状态 |
| API 响应超时 | 中 | 检查网络和服务器负载 |
| 日志异常增多 | 中 | 分析日志定位问题 |

### 升级路径

1. 开发人员自查日志和配置
2. 检查数据库和缓存服务状态
3. 查看 `docs/ai2ai/AI2AI.md` 工作记录
4. 联系项目负责人

---

## 相关文档

- [开发指南](./CONTRIBUTING.md)
- [环境变量说明](./ENV.md)
- [当前任务](./shared/CURRENT_TASKS.md)