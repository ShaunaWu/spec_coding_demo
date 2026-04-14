# 会议室预约系统 - 开发指南

> 最后更新：2026-04-10

---

## 开发环境设置

### 前置条件

| 工具 | 版本要求 | 说明 |
|------|----------|------|
| Node.js | >= 18.0.0 | JavaScript 运行环境 |
| npm/pnpm | >= 8.0.0 | 包管理器 |
| MySQL | >= 5.7 | 数据库（开发环境可用 SQLite 替代） |
| Redis | >= 6.0 | 缓存服务（开发环境可用内存缓存替代） |

### 安装步骤

1. 克隆仓库
```bash
git clone <repository-url>
cd spec_coding
```

2. 安装后端依赖
```bash
cd backend
npm install
```

3. 安装前端依赖
```bash
cd frontend
npm install
```

4. 配置环境变量
```bash
# 后端
cd backend
cp .env.example .env
# 编辑 .env 文件配置相关参数
```

5. 初始化数据库
```bash
cd backend
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed  # 可选：填充种子数据
```

6. 启动服务
```bash
# 后端（在 backend 目录）
npm run dev

# 前端（在 frontend 目录）
npm run dev
```

---

<!-- AUTO-GENERATED:START -->
## 可用脚本

### 后端脚本

| 命令 | 说明 |
|------|------|
| `npm run dev` | 启动开发服务器，支持热重载 |
| `npm run build` | TypeScript 编译构建 |
| `npm run start` | 启动生产环境服务器 |
| `npm run prisma:generate` | 生成 Prisma Client |
| `npm run prisma:migrate` | 执行数据库迁移（开发模式） |
| `npm run prisma:seed` | 执行种子数据填充 |
| `npm run prisma:studio` | 启动 Prisma Studio 数据库管理界面 |

### 前端脚本

| 命令 | 说明 |
|------|------|
| `npm run dev` | 启动 Vite 开发服务器 |
| `npm run build` | TypeScript 类型检查 + Vite 构建 |
| `npm run preview` | 预览生产构建结果 |
| `npm run test` | 启动 Vitest 测试（监听模式） |
| `npm run test:run` | 执行一次测试 |
| `npm run test:coverage` | 执行测试并生成覆盖率报告 |

<!-- AUTO-GENERATED:END -->

---

## 测试流程

### 运行测试

```bash
# 前端测试
cd frontend
npm run test              # 监听模式
npm run test:run          # 单次运行
npm run test:coverage     # 覆盖率报告
```

### 测试覆盖率要求

- 最低覆盖率：80%
- 关键模块覆盖率：90%（认证、预约核心功能）

### 编写测试

- 使用 Vitest + Vue Test Utils
- 单元测试放置在 `tests/` 目录或同目录 `*.test.ts`
- 测试文件命名：`*.test.ts`、`*.spec.ts`

---

## 代码风格

### 代码规范

项目遵循阿里巴巴开发规范。

### Lint 工具

```bash
# 前端 ESLint
cd frontend
npm run lint  # 如有配置
```

### TypeScript

- 后端：严格模式，启用所有类型检查
- 前端：使用 vue-tsc 进行类型检查

---

## 目录结构

```
spec_coding/
├── backend/                # 后端服务
│   ├── src/
│   │   ├── api/           # API 层（路由、控制器、中间件）
│   │   ├── service/       # 业务服务层
│   │   ├── repository/    # 数据访问层
│   │   ├── domain/        # 领域模型
│   │   ├── infrastructure/# 基础设施（日志、缓存）
│   │   └── shared/        # 共享模块（常量、工具、类型）
│   ├── prisma/            # Prisma Schema 和迁移
│   └── dist/              # 编译输出
│
├── frontend/              # 前端应用
│   ├── src/
│   │   ├── views/         # 页面组件
│   │   ├── components/    # 通用组件
│   │   ├── stores/        # Pinia 状态管理
│   │   ├── router/        # Vue Router 路由配置
│   │   ├── utils/         # 工具函数
│   │   └── api/           # API 请求封装
│   └── public/            # 静态资源
│
└── docs/                  # 项目文档
    ├── me2ai/             # 用户提供的静态信息
    ├── shared/            # 双方共同维护的动态信息
    ├── ai2ai/             # AI 工作日志
    ├── projects/          # 项目相关文档
    └── specs/             # 功能规格文档
```

---

## PR 提交检查清单

提交 PR 前请确保：

- [ ] 所有测试通过（`npm run test:run`）
- [ ] TypeScript 类型检查通过（`npm run build`）
- [ ] 代码符合阿里巴巴开发规范
- [ ] 无硬编码密钥或敏感信息
- [ ] 新功能有对应的测试
- [ ] 测试覆盖率 >= 80%
- [ ] 更新相关文档（如有必要）
- [ ] Merge 冲突已解决
- [ ] 分支已同步到目标分支

---

## 相关文档

- [环境变量说明](./ENV.md)
- [运维手册](./RUNBOOK.md)
- [技术栈文档](./me2ai/TECH_STACK.md)
- [项目概要](./me2ai/overview.md)
- [当前任务](./shared/CURRENT_TASKS.md)