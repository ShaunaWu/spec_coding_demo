## 产品概述

企业级会议室预约管理平台，帮助企业实现会议室资源的线上化管理，提升空间利用率和员工会议效率。

## 当前任务：Phase 1 - 项目初始化与基础架构

完成项目脚手架搭建、数据库设计与初始化、前后端基础架构配置、基础认证功能开发，为后续业务功能开发奠定基础。

## 核心功能

- **项目脚手架**：前后端项目初始化，目录结构按架构文档的分层设计搭建
- **数据库初始化**：使用 Prisma 定义 schema 并创建 6 张核心数据表（users、rooms、room_facilities、reservations、notifications、notification_logs），生成迁移脚本和种子数据
- **后端基础架构**：Express 路由系统、中间件（CORS/body-parser/错误处理/日志）、Prisma 数据库连接、环境变量配置
- **前端基础架构**：Vue 3 + Vite + Element Plus + Pinia + Vue Router + Axios 请求封装 + 路由守卫
- **基础认证功能**：用户注册/登录/登出 API、JWT Token 机制（Access Token 15分钟 + Refresh Token 7天）、bcrypt 密码加密、前端登录状态管理

## 技术栈

| 层级       | 技术                    | 版本  |
| ---------- | ----------------------- | ----- |
| 前端框架   | Vue 3 (Composition API) | 3.4+  |
| 前端构建   | Vite                    | 5.0+  |
| UI组件库   | Element Plus            | 2.5+  |
| 状态管理   | Pinia                   | 2.1+  |
| 路由       | Vue Router              | 4.2+  |
| HTTP客户端 | Axios                   | 1.6+  |
| 后端框架   | Express                 | 4.18+ |
| ORM        | Prisma                  | 5.0+  |
| 数据库     | MySQL                   | 8.0+  |
| 缓存       | Redis                   | 7.0+  |
| 认证       | jsonwebtoken            | 9.0+  |
| 密码加密   | bcryptjs                | -     |
| 请求校验   | zod                     | -     |
| 日志       | winston                 | 3.11+ |


## 实现方案

### 整体策略

采用 monorepo 结构管理前后端代码，按架构文档的分层设计组织后端代码，前端按功能模块组织。数据库使用 Prisma Migrate 管理版本，确保开发环境可重复搭建。

### 关键技术决策

1. **项目结构**：采用 `backend/` + `frontend/` 的 monorepo 结构，共享 `docs/` 目录。各子项目独立 package.json，便于独立开发和部署。
2. **ORM 选型 Prisma**：类型安全的数据库访问，自动生成类型定义，Migrate 管理数据库版本，符合架构文档决策。
3. **JWT 双 Token 机制**：Access Token 15分钟 + Refresh Token 7天，Refresh Token 存储在 Redis 中实现登出失效。
4. **密码安全**：使用 bcryptjs 加密（盐值 + 多轮哈希），避免使用原生 bcrypt 减少环境依赖问题。
5. **请求校验**：使用 zod 定义请求体 schema，与 TypeScript 类型推导配合，实现编译时+运行时双重校验。
6. **统一响应格式**：`{ success, data, message }` 结构，分页响应包含 `pagination` 字段，错误响应包含 `error.code` 和 `error.message`。
7. **环境变量**：使用 dotenv 管理配置，提供 `.env.example` 模板，敏感信息不入库。

### 性能与可靠性

- Redis 缓存用户信息和 Token 黑名单，减少数据库查询
- Axios 请求/响应拦截器统一处理 Token 注入和 401 刷新逻辑
- 全局错误处理中间件捕获未处理异常，防止进程崩溃
- Winston 日志分级（error/warn/info/debug），结构化 JSON 格式输出

## 目录结构

```
meeting-room-reservation/
├── docs/                           # 已有项目文档
├── backend/                        # [NEW] 后端项目
│   ├── package.json                # [NEW] 后端依赖配置
│   ├── tsconfig.json               # [NEW] TypeScript 配置
│   ├── .env.example                # [NEW] 环境变量模板
│   ├── prisma/
│   │   └── schema.prisma           # [NEW] Prisma 数据模型定义（6张表）
│   ├── prisma/seed.ts              # [NEW] 种子数据（演示账号+示例会议室）
│   ├── src/
│   │   ├── app.ts                  # [NEW] Express 应用入口，注册中间件和路由
│   │   ├── server.ts               # [NEW] HTTP 服务启动，连接数据库/Redis
│   │   ├── api/
│   │   │   ├── index.ts            # [NEW] 路由注册汇总
│   │   │   ├── modules/
│   │   │   │   └── user/
│   │   │   │       ├── user.routes.ts    # [NEW] 用户路由（注册/登录/登出/me）
│   │   │   │       └── user.controller.ts # [NEW] 用户控制器
│   │   │   ├── middlewares/
│   │   │   │   ├── auth.middleware.ts     # [NEW] JWT 认证中间件
│   │   │   │   ├── role.middleware.ts     # [NEW] 角色权限中间件
│   │   │   │   ├── error.middleware.ts    # [NEW] 全局错误处理中间件
│   │   │   │   └── validate.middleware.ts # [NEW] 请求校验中间件
│   │   │   └── validators/
│   │   │       └── user.validator.ts      # [NEW] 用户请求校验 schema
│   │   ├── service/
│   │   │   └── user/
│   │   │       └── user.service.ts        # [NEW] 用户业务逻辑（注册/登录/Token）
│   │   ├── repository/
│   │   │   └── user/
│   │   │       └── user.repository.ts     # [NEW] 用户数据访问层
│   │   ├── domain/
│   │   │   ├── entities/                  # [NEW] 实体定义（预留目录）
│   │   │   └── events/                    # [NEW] 领域事件（预留目录）
│   │   ├── infrastructure/
│   │   │   ├── cache/
│   │   │   │   └── redis.client.ts        # [NEW] Redis 客户端封装
│   │   │   └── logger/
│   │   │       └── winston.logger.ts      # [NEW] Winston 日志配置
│   │   └── shared/
│   │       ├── constants/
│   │       │   └── index.ts               # [NEW] 常量定义（角色/状态枚举）
│   │       ├── errors/
│   │       │   ├── AppError.ts            # [NEW] 自定义错误基类
│   │       │   └── index.ts              # [NEW] 错误类型汇总
│   │       ├── utils/
│   │       │   ├── jwt.util.ts            # [NEW] JWT 工具（生成/验证/刷新）
│   │       │   └── password.util.ts       # [NEW] 密码工具（bcrypt 加密/比对）
│   │       └── types/
│   │           └── index.ts               # [NEW] 共享类型定义
├── frontend/                       # [NEW] 前端项目
│   ├── package.json                # [NEW] 前端依赖配置
│   ├── vite.config.ts              # [NEW] Vite 配置（代理/别名）
│   ├── tsconfig.json               # [NEW] TypeScript 配置
│   ├── index.html                  # [NEW] HTML 入口
│   ├── src/
│   │   ├── main.ts                 # [NEW] 应用入口，注册插件
│   │   ├── App.vue                 # [NEW] 根组件
│   │   ├── router/
│   │   │   └── index.ts            # [NEW] 路由配置 + 守卫
│   │   ├── stores/
│   │   │   └── user.ts             # [NEW] 用户状态管理（Pinia）
│   │   ├── api/
│   │   │   ├── request.ts          # [NEW] Axios 封装（拦截器/Token/刷新）
│   │   │   └── user.ts             # [NEW] 用户 API 接口
│   │   ├── views/
│   │   │   ├── login/
│   │   │   │   └── LoginView.vue   # [NEW] 登录页面
│   │   │   ├── register/
│   │   │   │   └── RegisterView.vue # [NEW] 注册页面
│   │   │   └── layout/
│   │   │       └── MainLayout.vue  # [NEW] 主布局（侧边栏+顶栏+内容区）
│   │   ├── components/
│   │   │   └── (预留)              # [NEW] 公共组件目录
│   │   ├── styles/
│   │   │   └── index.css           # [NEW] 全局样式
│   │   └── utils/
│   │       └── auth.ts             # [NEW] Token 存储工具（localStorage）
└── .gitignore                      # [NEW] Git 忽略配置
```

## 实现要点

### 后端

- Prisma schema 严格按架构文档的表结构定义，字段名使用 snake_case（映射到数据库），TypeScript 侧使用 camelCase
- JWT 工具封装 `generateAccessToken` / `generateRefreshToken` / `verifyToken`，Refresh Token 存 Redis（key: `refresh_token:{userId}`，TTL: 7天）
- 认证中间件从 Authorization header 提取 Bearer Token，验证后注入 `req.user`
- 全局错误中间件区分 AppError（业务错误）和未知错误，返回统一格式
- 用户注册时 bcryptjs 加密密码，登录时比对后生成双 Token
- 种子数据包含：1个管理员账号（admin@example.com）、1个普通员工账号、3间示例会议室

### 前端

- Axios 封装：请求拦截器注入 Token，响应拦截器处理 401 自动刷新 Token
- Pinia user store：管理 token、userInfo、登录状态，提供 login/register/logout actions
- 路由守卫：未登录重定向到 /login，已登录禁止访问登录/注册页
- Element Plus 按需导入，减少打包体积
- Vite 代理配置 `/api` 到后端 3000 端口，开发环境跨域

## 设计风格

采用现代简约商务风格，以浅灰背景搭配白色卡片为主，强调功能性和信息清晰度。主色调采用沉稳的科技蓝，辅以绿色表示可用状态、橙色表示即将开始、红色表示冲突/错误，营造专业高效的企业级应用氛围。

## 页面规划

### 登录页

- **顶部品牌区**：系统 Logo + 名称「会议室预约系统」，居中展示
- **登录表单区**：白色卡片居中，含邮箱输入框、密码输入框、登录按钮、注册链接
- **底部版权区**：简洁版权信息

### 注册页

- **顶部品牌区**：同登录页
- **注册表单区**：白色卡片，含姓名、邮箱、手机号(选填)、部门(选填)、密码、确认密码、注册按钮、返回登录链接

### 主布局

- **顶部导航栏**：系统名称、用户头像+下拉菜单（个人信息/退出登录）
- **左侧边栏**：导航菜单（会议室浏览、我的会议、会议室管理(管理员)、数据报表(管理员)），当前阶段仅展示占位
- **内容区**：路由视图，初始显示欢迎/概览页

## 交互设计

- 登录/注册按钮点击后显示 loading 状态，防止重复提交
- 表单实时校验，错误信息在字段下方即时展示
- 登录成功后自动跳转至首页，退出后清除状态跳转至登录页
- 左侧菜单项 hover 高亮，当前页面菜单项激活标识

## SubAgent

- **code-explorer**
- Purpose: 在项目开发过程中探索已创建的文件结构和代码模式，确保后续步骤与已有代码保持一致
- Expected outcome: 确认文件结构、代码风格、依赖版本等与架构文档要求一致