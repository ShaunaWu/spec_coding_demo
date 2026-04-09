# 会议室预约系统 - 项目架构文档

| 项目 | 内容 |
|------|------|
| **文档版本** | V1.0 |
| **创建日期** | 2026-04-09 |
| **架构师** | [架构师] |
| **状态** | 已批准 |
| **适用阶段** | MVP → Phase 2 → Phase 3 |

---

## 目录

1. [执行摘要](#1-执行摘要)
2. [系统目标与范围](#2-系统目标与范围)
3. [架构原则](#3-架构原则)
4. [技术架构设计](#4-技术架构设计)
5. [领域模型设计](#5-领域模型设计)
6. [模块与边界设计](#6-模块与边界设计)
7. [数据架构](#7-数据架构)
8. [API架构](#8-api架构)
9. [安全架构](#9-安全架构)
10. [部署架构](#10-部署架构)
11. [可观测性设计](#11-可观测性设计)
12. [演进路线图](#12-演进路线图)
13. [架构决策记录(ADR)](#13-架构决策记录adr)

---

## 1. 执行摘要

### 1.1 文档目的

本文档为会议室预约系统提供全面的架构设计，旨在：

- **路演支撑**：确保 MVP 能在 4-6 周内完成核心功能演示
- **可持续演进**：架构设计支持从单体平滑过渡到微服务
- **技术指导**：为开发团队提供清晰的技术实现指导

### 1.2 核心架构决策

| 决策点 | 选择 | 理由 |
|--------|------|------|
| **应用架构** | 模块化单体 → 渐进式微服务 | 路演快速交付 + 长期可扩展 |
| **部署模式** | 容器化部署 (Docker) | 环境一致性 + 易于扩展 |
| **认证方式** | JWT + 可插拔 SSO | 简单够用 + 便于集成企微/飞书 |
| **数据架构** | MySQL + Redis | 成熟稳定 + 满足性能需求 |
| **通知系统** | 事件驱动通知服务 | 解耦核心业务 + 便于扩展渠道 |

### 1.3 架构演进策略

```
Phase 1 (MVP)          Phase 2 (完善)         Phase 3 (增强)
┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│  模块化单体   │  →   │  拆分通知服务 │  →   │  智能推荐服务 │
│  单体部署     │       │  定时任务独立 │       │  IoT 服务    │
│  快速交付     │       │  数据报表独立 │       │  多租户支持   │
└─────────────┘       └─────────────┘       └─────────────┘
```

---

## 2. 系统目标与范围

### 2.1 业务目标

| 目标指标 | 当前值 | 目标值 | 达成周期 |
|----------|--------|--------|----------|
| 会议室利用率 | - | ≥ 60% | 6 个月 |
| 爽约率 | - | ≤ 10% | 6 个月 |
| 预约成功率 | - | ≥ 95% | 3 个月 |
| 用户满意度 NPS | - | ≥ 40 | 6 个月 |

### 2.2 技术目标

| 指标类型 | 目标值 | 说明 |
|----------|--------|------|
| **性能** | 首屏 ≤ 2s, API ≤ 200ms | 用户体验保障 |
| **并发** | 500+ 同时在线 | 满足中大型企业 |
| **可用性** | ≥ 99.5% | 月度可用性 |
| **安全性** | 全链路 HTTPS, 数据加密 | 企业级安全 |

### 2.3 功能范围

#### MVP 功能范围 (P0)

- [ ] 会议室浏览（地图 + 列表视图）
- [ ] 会议室预约（基础流程 + 冲突检测）
- [ ] 我的会议（日历 + 列表 + 详情）
- [ ] 会议室管理（CRUD + 设施配置）
- [ ] 基础通知（站内通知）

#### Phase 2 扩展功能 (P1)

- [ ] 扫码签到 + 超时释放
- [ ] 企业 SSO 集成
- [ ] 数据报表 + Excel 导出
- [ ] 邮件/短信通知

#### Phase 3 增强功能 (P2/P3)

- [ ] 智能推荐会议室
- [ ] 循环会议
- [ ] IoT 设备联动
- [ ] 多租户支持

---

## 3. 架构原则

### 3.1 核心原则

| 原则 | 说明 | 实践 |
|------|------|------|
| **简单够用** | 避免过度设计 | MVP 阶段采用单体架构 |
| **渐进式演进** | 架构随业务增长而演进 | 模块化设计，支持逐步拆分 |
| **领域驱动** | 业务逻辑与数据分离 | DDD 限界上下文划分 |
| **可逆性优先** | 决策可撤销 | 优先选择可逆的技术方案 |
| **监控先行** | 可观测性是基础 | 先建立日志/监控，再上线 |

### 3.2 架构权衡矩阵

| 权衡点 | 选择 | 放弃 | 理由 |
|--------|------|------|------|
| **一致性 vs 可用性** | 最终一致性 | 强一致性 | 预约场景允许短暂不一致，用户体验优先 |
| **耦合 vs 重复** | 适度重复 | 强耦合 | 允许小范围代码重复，避免跨模块耦合 |
| **简单性 vs 灵活性** | MVP 简单实现 | 过度抽象 | 过度抽象增加复杂度，不利于快速迭代 |

---

## 4. 技术架构设计

### 4.1 技术栈概览

```
┌─────────────────────────────────────────────────────────────────┐
│                         客户端层                                 │
├─────────────────────────────────────────────────────────────────┤
│   Web (Vue 3 + Vite + Element Plus)                             │
│   移动端 H5 (响应式设计)                                          │
│   微信小程序 (Phase 2)                                           │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                         网关层 (API Gateway)                     │
├─────────────────────────────────────────────────────────────────┤
│   请求路由 / 认证校验 / 限流熔断 / 日志记录                        │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                         应用服务层                               │
├──────────────┬──────────────┬──────────────┬───────────────────┤
│   用户服务    │  会议室服务   │  预约服务     │   通知服务         │
│   User       │  Room        │  Reservation │   Notification    │
│   Service    │  Service     │  Service     │   Service         │
├──────────────┴──────────────┴──────────────┴───────────────────┤
│   签到服务       │  报表服务     │  定时任务服务                    │
│   CheckIn       │  Report      │   Scheduler                   │
│   Service       │  Service     │   Service                      │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                         数据访问层 (Repository)                  │
├─────────────────────────────────────────────────────────────────┤
│   MySQL (主数据)    │    Redis (缓存/会话)    │   文件存储        │
└─────────────────────────────────────────────────────────────────┘
```

### 4.2 技术选型详情

#### 前端技术栈

| 层级 | 技术 | 版本 | 说明 |
|------|------|------|------|
| 框架 | Vue 3 | 3.4+ | Composition API |
| 构建工具 | Vite | 5.0+ | 快速冷启动 |
| UI 组件库 | Element Plus | 2.5+ | 企业级组件 |
| 状态管理 | Pinia | 2.1+ | 轻量级状态管理 |
| 路由 | Vue Router | 4.2+ | 前端路由 |
| HTTP 客户端 | Axios | 1.6+ | 请求拦截/统一错误处理 |
| 图表库 | ECharts | 5.4+ | 数据可视化 |
| 日历组件 | @vuepic/vue-datepicker | - | 日历视图 |
| 工具库 | dayjs / lodash | - | 日期处理/工具函数 |

#### 后端技术栈

| 层级 | 技术 | 版本 | 说明 |
|------|------|------|------|
| 运行时 | Node.js | 20 LTS | JavaScript 运行时 |
| 框架 | Express | 4.18+ | Web 框架 |
| ORM | Prisma | 5.0+ | 类型安全的数据库访问 |
| 数据库 | MySQL | 8.0+ | 关系型数据库 |
| 缓存 | Redis | 7.0+ | 会话/缓存/消息队列 |
| 认证 | jsonwebtoken | 9.0+ | JWT 令牌 |
| 邮件 | Nodemailer | 6.9+ | 邮件发送 |
| 定时任务 | node-cron | 3.0+ | 定时调度 |
| 验证 | joi / zod | - | 请求参数校验 |
| 日志 | winston | 3.11+ | 结构化日志 |
| 文档 | swagger-jsdoc | 6.2+ | API 文档 |

### 4.3 架构分层

```
src/
├── api/                    # API 层 - 路由定义与请求处理
│   ├── modules/
│   │   ├── user/          # 用户相关 API
│   │   ├── room/          # 会议室相关 API
│   │   ├── reservation/   # 预约相关 API
│   │   └── notification/  # 通知相关 API
│   ├── middlewares/       # 中间件
│   └── validators/       # 请求校验
│
├── service/               # 服务层 - 业务逻辑
│   ├── user/
│   ├── room/
│   ├── reservation/
│   └── notification/
│
├── repository/            # 数据访问层 - 数据库操作
│   ├── prisma/           # Prisma Client
│   └── repositories/
│
├── domain/                # 领域层 - 核心业务模型
│   ├── entities/         # 实体定义
│   ├── value-objects/   # 值对象
│   ├── events/          # 领域事件
│   └── services/         # 领域服务
│
├── infrastructure/       # 基础设施层
│   ├── cache/           # Redis 缓存
│   ├── queue/           # 消息队列
│   ├── scheduler/       # 定时任务
│   └── external/        # 外部服务集成
│
└── shared/               # 共享模块
    ├── constants/       # 常量定义
    ├── errors/          # 错误定义
    ├── utils/           # 工具函数
    └── types/           # 类型定义
```

---

## 5. 领域模型设计

### 5.1 限界上下文划分

```
┌─────────────────────────────────────────────────────────────────┐
│                     会议室预约系统 - 限界上下文                    │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │   用户上下文   │  │  会议室上下文  │  │  预约上下文   │          │
│  │  User        │  │  Room        │  │ Reservation │          │
│  │  Context     │  │  Context     │  │  Context     │          │
│  ├──────────────┤  ├──────────────┤  ├──────────────┤          │
│  │ - 用户管理    │  │ - 会议室 CRUD │  │ - 预约管理    │          │
│  │ - 角色权限    │  │ - 设施配置    │  │ - 冲突检测    │          │
│  │ - 认证授权    │  │ - 状态管理    │  │ - 候补排队    │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
│                                                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │   签到上下文   │  │  通知上下文   │  │  报表上下文   │          │
│  │  CheckIn     │  │ Notification │  │  Report      │          │
│  │  Context     │  │  Context     │  │  Context     │          │
│  ├──────────────┤  ├──────────────┤  ├──────────────┤          │
│  │ - 扫码签到    │  │ - 通知发送    │  │ - 使用率统计  │          │
│  │ - 超时检测    │  │ - 渠道管理    │  │ - 爽约统计    │          │
│  │ - 爽约记录    │  │ - 模板管理    │  │ - 数据导出    │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 5.2 核心实体与聚合

#### 5.2.1 用户聚合 (User Aggregate)

```typescript
// 实体：User
{
  id: string;              // 用户ID (UUID)
  email: string;           // 邮箱（登录账号）
  name: string;            // 姓名
  phone?: string;          // 手机号
  department?: string;     // 部门
  role: UserRole;          // 角色: ADMIN | EMPLOYEE
  status: UserStatus;      // 状态: ACTIVE | INACTIVE | BANNED
  lastLoginAt?: Date;      // 最后登录时间
  createdAt: Date;
  updatedAt: Date;
}

// 值对象：UserRole
enum UserRole {
  ADMIN = 'ADMIN',       // 管理员（可管理会议室、用户）
  EMPLOYEE = 'EMPLOYEE'  // 普通员工
}

// 值对象：UserStatus
enum UserStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  BANNED = 'BANNED'
}
```

#### 5.2.2 会议室聚合 (Room Aggregate)

```typescript
// 实体：MeetingRoom
{
  id: string;              // 会议室ID
  name: string;            // 会议室名称
  floor: string;           // 楼层
  area: string;            // 区域 (A/B/C区)
  capacity: number;        // 可容纳人数
  size?: number;           // 面积(平方米)
  image?: string;          // 图片URL
  description?: string;    // 描述
  status: RoomStatus;      // 状态: AVAILABLE | MAINTENANCE | DISABLED
  availableStart: string;  // 可预约开始时间 (09:00)
  availableEnd: string;    // 可预约结束时间 (21:00)
  createdAt: Date;
  updatedAt: Date;
}

// 值对象：RoomStatus
enum RoomStatus {
  AVAILABLE = 'AVAILABLE',   // 可用
  MAINTENANCE = 'MAINTENANCE', // 维护中
  DISABLED = 'DISABLED'       // 停用
}

// 值对象：Facility
{
  type: FacilityType;
  count?: number;        // 数量
  remark?: string;       // 备注
}

// 设施类型枚举
enum FacilityType {
  PROJECTOR = 'PROJECTOR',   // 投影仪
  WHITEBOARD = 'WHITEBOARD',  // 白板
  VIDEO_CONF = 'VIDEO_CONF',  // 视频会议
  TELEPHONE = 'TELEPHONE',    // 电话
  TV = 'TV',                  // 电视
  AIR_CONDITIONER = 'AIR_CONDITIONER' // 空调
}
```

#### 5.2.3 预约聚合 (Reservation Aggregate)

```typescript
// 实体：Reservation
{
  id: string;              // 预约ID
  roomId: string;           // 会议室ID
  userId: string;          // 预约人ID
  title: string;           // 会议主题
  description?: string;    // 会议描述
  expectedAttendees: number; // 预期参会人数
  attendees?: string[];     // 参会人员ID列表
  startTime: Date;         // 开始时间
  endTime: Date;           // 结束时间
  status: ReservationStatus;
  checkInTime?: Date;      // 签到时间
  checkOutTime?: Date;     // 结束时间
  cancelledAt?: Date;      // 取消时间
  cancelReason?: string;   // 取消原因
  waitlistPosition?: number; // 候补位置
  createdAt: Date;
  updatedAt: Date;
}

// 值对象：ReservationStatus
enum ReservationStatus {
  PENDING = 'PENDING',       // 待签到
  CHECKED_IN = 'CHECKED_IN', // 已签到
  IN_PROGRESS = 'IN_PROGRESS', // 进行中
  COMPLETED = 'COMPLETED',   // 已完成
  CANCELLED = 'CANCELLED',   // 已取消
  NO_SHOW = 'NO_SHOW',       // 爽约
  AUTO_RELEASED = 'AUTO_RELEASED' // 超时自动释放
}

// 值对象：TimeSlot
{
  date: string;           // 日期 (YYYY-MM-DD)
  startTime: string;      // 开始时间 (HH:mm)
  endTime: string;        // 结束时间 (HH:mm)
}

// 冲突检测结果
{
  hasConflict: boolean;
  conflictingReservations?: Reservation[];
  earliestAvailableTime?: string;
}
```

### 5.3 领域事件

```typescript
// 领域事件定义
interface DomainEvent {
  eventType: string;
  occurredAt: Date;
  aggregateId: string;
  payload: any;
}

// 预约相关事件
const ReservationEvents = {
  RESERVATION_CREATED: 'reservation.created',
  RESERVATION_CANCELLED: 'reservation.cancelled',
  RESERVATION_CHECKED_IN: 'reservation.checked_in',
  RESERVATION_COMPLETED: 'reservation.completed',
  RESERVATION_NO_SHOW: 'reservation.no_show',
  RESERVATION_AUTO_RELEASED: 'reservation.auto_released'
};

// 会议室相关事件
const RoomEvents = {
  ROOM_CREATED: 'room.created',
  ROOM_UPDATED: 'room.updated',
  ROOM_DELETED: 'room.deleted',
  ROOM_STATUS_CHANGED: 'room.status_changed'
};
```

### 5.4 上下文映射

```
┌─────────────────┐          ┌─────────────────┐
│   用户上下文     │          │   会议室上下文    │
│                 │          │                 │
│   User          │──────────│   Room          │
│   Context       │   依赖   │   Context       │
└─────────────────┘          └─────────────────┘
         │                            │
         │                            │
         ▼                            ▼
┌─────────────────────────────────────────────────┐
│                  预约上下文                       │
│               Reservation Context                │
│                                                  │
│   依赖：User Context（获取用户信息）              │
│   依赖：Room Context（获取会议室信息）            │
│   发布：ReservationEvents                        │
└─────────────────────────────────────────────────┘
         │
         │ 订阅
         ▼
┌─────────────────┐          ┌─────────────────┐
│   通知上下文     │          │   签到上下文     │
│                 │          │                 │
│   Notification  │          │   CheckIn      │
│   Context       │          │   Context       │
└─────────────────┘          └─────────────────┘
```

---

## 6. 模块与边界设计

### 6.1 模块职责划分

#### 用户模块 (User Module)

| 功能 | 说明 | API 端点 |
|------|------|----------|
| 用户注册 | 创建新用户账号 | POST /api/users/register |
| 用户登录 | 账号密码登录，返回 JWT | POST /api/users/login |
| 用户登出 | 使 Token 失效 | POST /api/users/logout |
| 获取用户信息 | 获取当前用户详情 | GET /api/users/me |
| 更新用户信息 | 修改个人信息 | PUT /api/users/me |
| 管理员：用户列表 | 获取用户列表（分页） | GET /api/admin/users |
| 管理员：创建用户 | 新建用户账号 | POST /api/admin/users |
| 管理员：编辑用户 | 修改用户信息/角色 | PUT /api/admin/users/:id |
| 管理员：删除用户 | 禁用/删除用户 | DELETE /api/admin/users/:id |

#### 会议室模块 (Room Module)

| 功能 | 说明 | API 端点 |
|------|------|----------|
| 获取会议室列表 | 支持筛选/搜索 | GET /api/rooms |
| 获取会议室详情 | 获取单个会议室详情 | GET /api/rooms/:id |
| 获取会议室状态 | 获取会议室实时状态 | GET /api/rooms/:id/status |
| 管理员：创建会议室 | 新建会议室 | POST /api/admin/rooms |
| 管理员：更新会议室 | 修改会议室信息 | PUT /api/admin/rooms/:id |
| 管理员：删除会议室 | 删除会议室 | DELETE /api/admin/rooms/:id |
| 管理员：配置设施 | 配置会议室设施 | PUT /api/admin/rooms/:id/facilities |
| 管理员：设置可用时段 | 设置可预约时间 | PUT /api/admin/rooms/:id/availability |

#### 预约模块 (Reservation Module)

| 功能 | 说明 | API 端点 |
|------|------|----------|
| 查询可用时段 | 获取会议室可用时间 | GET /api/rooms/:id/slots |
| 预约会议室 | 创建预约 | POST /api/reservations |
| 预约冲突检测 | 检测时间冲突 | POST /api/reservations/check-conflict |
| 获取我的预约 | 获取用户预约列表 | GET /api/reservations/my |
| 获取预约详情 | 获取预约详情 | GET /api/reservations/:id |
| 修改预约 | 修改预约信息 | PUT /api/reservations/:id |
| 取消预约 | 取消预约 | DELETE /api/reservations/:id |
| 日历视图数据 | 获取日历视图数据 | GET /api/reservations/calendar |

#### 签到模块 (CheckIn Module)

| 功能 | 说明 | API 端点 |
|------|------|----------|
| 签到 | 扫码或手动签到 | POST /api/checkin |
| 获取签到码 | 获取会议签到码 | GET /api/checkin/:reservationId/code |
| 结束会议 | 手动结束会议 | POST /api/checkin/:reservationId/end |
| 获取签到状态 | 获取会议签到状态 | GET /api/checkin/:reservationId/status |

#### 通知模块 (Notification Module)

| 功能 | 说明 | API 端点 |
|------|------|----------|
| 获取通知列表 | 获取用户通知列表 | GET /api/notifications |
| 标记已读 | 标记通知为已读 | PUT /api/notifications/:id/read |
| 全部已读 | 标记所有通知为已读 | PUT /api/notifications/read-all |
| 获取未读数 | 获取未读通知数量 | GET /api/notifications/unread-count |

#### 报表模块 (Report Module)

| 功能 | 说明 | API 端点 |
|------|------|----------|
| 使用率统计 | 会议室使用率 | GET /api/reports/room-usage |
| 时段分析 | 各时段使用情况 | GET /api/reports/time-analysis |
| 爽约统计 | 用户爽约记录 | GET /api/reports/no-show |
| 导出 Excel | 导出报表数据 | GET /api/reports/export |

### 6.2 模块间依赖关系

```
                    ┌─────────────┐
                    │  API Router │
                    │   (网关)     │
                    └──────┬──────┘
                           │
         ┌─────────────────┼─────────────────┐
         │                 │                 │
         ▼                 ▼                 ▼
┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐
│   User Module   │ │   Room Module   │ │Reservation     │
│                 │ │                 │ │   Module       │
│  - Auth         │ │  - CRUD         │ │                │
│  - User Mgmt    │ │  - Facilities   │ │  - Create      │
│  - Role/Permission│ │  - Availability│ │  - Conflict   │
└─────────────────┘ └─────────────────┘ └─────────────────┘
         │                 │                 │
         └────────┬────────┴────────┬────────┘
                  │                │
                  ▼                ▼
         ┌─────────────────┐ ┌─────────────────┐
         │ CheckIn Module  │ │Notification    │
         │                 │ │   Module        │
         │  - Check in    │ │                │
         │  - End meeting  │ │  - In-app      │
         │  - No-show      │ │  - Email       │
         └─────────────────┘ └─────────────────┘
                  │                │
                  └───────┬────────┘
                          ▼
                 ┌─────────────────┐
                 │  Report Module  │
                 │                 │
                 │  - Usage stats  │
                 │  - Export       │
                 └─────────────────┘
```

### 6.3 模块隔离与通信

#### 同步通信（API 调用）

```typescript
// 服务间调用示例
class ReservationService {
  constructor(
    private userService: UserService,
    private roomService: RoomService
  ) {}

  async createReservation(dto: CreateReservationDTO) {
    // 验证用户存在
    const user = await this.userService.findById(dto.userId);
    if (!user) throw new UserNotFoundError();

    // 验证会议室存在
    const room = await this.roomService.findById(dto.roomId);
    if (!room) throw new RoomNotFoundError();

    // 检查容量
    if (dto.expectedAttendees > room.capacity) {
      throw new CapacityExceededError();
    }

    // ... 创建预约
  }
}
```

#### 异步通信（事件驱动）

```typescript
// 领域事件发布
class ReservationService {
  private eventBus: EventBus;

  async createReservation(dto: CreateReservationDTO) {
    const reservation = await this.repo.create(dto);

    // 发布事件
    await this.eventBus.publish({
      type: ReservationEvents.RESERVATION_CREATED,
      occurredAt: new Date(),
      aggregateId: reservation.id,
      payload: reservation
    });

    return reservation;
  }
}

// 通知服务订阅
class NotificationService {
  @Subscribe(ReservationEvents.RESERVATION_CREATED)
  async handleReservationCreated(event: DomainEvent) {
    await this.sendInAppNotification({
      userId: event.payload.userId,
      title: '预约成功',
      message: `您已成功预约${event.payload.title}`
    });
  }
}
```

---

## 7. 数据架构

### 7.1 数据库设计

#### ER 图概览

```
┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│    users    │       │   rooms     │       │reservations │
├─────────────┤       ├─────────────┤       ├─────────────┤
│ id (PK)     │       │ id (PK)     │       │ id (PK)     │
│ email       │       │ name        │       │ room_id(FK) │
│ name        │       │ floor       │◄──────│ user_id(FK) │
│ password    │       │ area        │       │ title       │
│ phone       │       │ capacity    │       │ start_time  │
│ department  │       │ status      │       │ end_time    │
│ role        │       │ ...         │       │ status      │
│ status      │       └─────────────┘       │ ...         │
│ created_at  │              │             └─────────────┘
│ updated_at  │              │                    │
└─────────────┘              │                    │
       │                     │                    │
       │              ┌──────┴──────┐             │
       │              │ room_facilities│           │
       │              ├─────────────┤             │
       │              │ id (PK)     │             │
       │              │ room_id(FK) │             │
       │              │ facility_type│            │
       │              │ count       │             │
       │              └─────────────┘             │
       │                                           │
       │              ┌────────────────────────────┘
       │              │
       │              ▼
       │       ┌─────────────┐       ┌─────────────┐
       │       │notifications│       │notification │
       │       ├─────────────┤       │_logs        │
       │       │ id (PK)     │       ├─────────────┤
       └──────►│ user_id(FK) │       │ id (PK)     │
               │ type        │       │ notif_id(FK)│
               │ title       │       │ channel     │
               │ message     │       │ status      │
               │ is_read     │       │ sent_at     │
               │ created_at  │       │ ...         │
               └─────────────┘       └─────────────┘
```

#### 数据表详细设计

##### users 表

```sql
CREATE TABLE users (
    id VARCHAR(36) PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    department VARCHAR(100),
    role ENUM('ADMIN', 'EMPLOYEE') NOT NULL DEFAULT 'EMPLOYEE',
    status ENUM('ACTIVE', 'INACTIVE', 'BANNED') NOT NULL DEFAULT 'ACTIVE',
    last_login_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_role (role),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

##### rooms 表

```sql
CREATE TABLE rooms (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    floor VARCHAR(20) NOT NULL,
    area VARCHAR(50) NOT NULL,
    capacity INT NOT NULL,
    size DECIMAL(10,2),
    image VARCHAR(500),
    description TEXT,
    status ENUM('AVAILABLE', 'MAINTENANCE', 'DISABLED') NOT NULL DEFAULT 'AVAILABLE',
    available_start TIME NOT NULL DEFAULT '09:00:00',
    available_end TIME NOT NULL DEFAULT '21:00:00',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_floor (floor),
    INDEX idx_area (area),
    INDEX idx_capacity (capacity),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

##### room_facilities 表

```sql
CREATE TABLE room_facilities (
    id VARCHAR(36) PRIMARY KEY,
    room_id VARCHAR(36) NOT NULL,
    facility_type ENUM('PROJECTOR', 'WHITEBOARD', 'VIDEO_CONF', 'TELEPHONE', 'TV', 'AIR_CONDITIONER') NOT NULL,
    count INT DEFAULT 1,
    remark VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE,
    INDEX idx_room_id (room_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

##### reservations 表

```sql
CREATE TABLE reservations (
    id VARCHAR(36) PRIMARY KEY,
    room_id VARCHAR(36) NOT NULL,
    user_id VARCHAR(36) NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    expected_attendees INT NOT NULL,
    attendees JSON,
    start_time DATETIME NOT NULL,
    end_time DATETIME NOT NULL,
    status ENUM('PENDING', 'CHECKED_IN', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'NO_SHOW', 'AUTO_RELEASED') NOT NULL DEFAULT 'PENDING',
    check_in_time TIMESTAMP,
    check_out_time TIMESTAMP,
    cancelled_at TIMESTAMP,
    cancel_reason VARCHAR(500),
    waitlist_position INT,
    check_in_code VARCHAR(10),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (room_id) REFERENCES rooms(id),
    FOREIGN KEY (user_id) REFERENCES users(id),
    INDEX idx_room_id (room_id),
    INDEX idx_user_id (user_id),
    INDEX idx_status (status),
    INDEX idx_start_time (start_time),
    INDEX idx_end_time (end_time),
    INDEX idx_room_time (room_id, start_time, end_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

##### notifications 表

```sql
CREATE TABLE notifications (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    type VARCHAR(50) NOT NULL,
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    data JSON,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_is_read (is_read),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

##### notification_logs 表

```sql
CREATE TABLE notification_logs (
    id VARCHAR(36) PRIMARY KEY,
    notification_id VARCHAR(36) NOT NULL,
    channel ENUM('IN_APP', 'EMAIL', 'SMS', 'WECHAT') NOT NULL,
    status ENUM('PENDING', 'SENT', 'FAILED') NOT NULL DEFAULT 'PENDING',
    sent_at TIMESTAMP,
    error_message TEXT,
    retry_count INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (notification_id) REFERENCES notifications(id) ON DELETE CASCADE,
    INDEX idx_notification_id (notification_id),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### 7.2 索引策略

| 表名 | 索引类型 | 索引字段 | 用途 |
|------|----------|----------|------|
| users | 普通索引 | email | 登录查询 |
| users | 普通索引 | role | 角色筛选 |
| rooms | 普通索引 | floor, area | 楼层区域筛选 |
| rooms | 普通索引 | capacity | 容量筛选 |
| reservations | 复合索引 | (room_id, start_time, end_time) | 冲突检测 |
| reservations | 普通索引 | user_id, status | 我的会议查询 |
| reservations | 普通索引 | start_time | 定时任务扫描 |
| notifications | 普通索引 | user_id, is_read | 通知列表查询 |

### 7.3 缓存策略

#### Redis 缓存设计

| 缓存 Key | 数据类型 | TTL | 用途 |
|----------|----------|-----|------|
| `room:{id}` | Hash | 1 小时 | 会议室详情缓存 |
| `room:list:{floor}` | Sorted Set | 5 分钟 | 按楼层排序的会议室列表 |
| `room:status:{id}` | String | 30 秒 | 会议室实时状态 |
| `user:{id}` | Hash | 30 分钟 | 用户信息缓存 |
| `reservation:{id}` | Hash | 10 分钟 | 预约详情缓存 |
| `slot:{roomId}:{date}` | Hash | 1 分钟 | 会议室时段占用缓存 |
| `notification:unread:{userId}` | String | - | 未读通知数计数 |

#### 缓存更新策略

```typescript
// 缓存更新：Cache-Aside 模式
class RoomService {
  async getRoomById(id: string): Promise<Room> {
    const cacheKey = `room:${id}`;

    // 1. 先查缓存
    const cached = await this.cache.get(cacheKey);
    if (cached) return JSON.parse(cached);

    // 2. 缓存未命中，查数据库
    const room = await this.roomRepo.findById(id);

    // 3. 写入缓存
    await this.cache.setex(cacheKey, 3600, JSON.stringify(room));

    return room;
  }

  async updateRoom(id: string, dto: UpdateRoomDTO): Promise<Room> {
    const room = await this.roomRepo.update(id, dto);

    // 更新时删除缓存
    await this.cache.del(`room:${id}`);

    return room;
  }
}
```

### 7.4 数据迁移策略

```bash
# 使用 Prisma Migrate 进行数据库版本管理
npx prisma migrate dev --name init          # 开发环境
npx prisma migrate deploy                    # 生产环境

# 数据迁移文件命名规范
# migrations/
#   ├── 20260409_init_schema/
#   ├── 20260415_add_facilities/
#   └── 20260420_add_waitlist/
```

---

## 8. API 架构

### 8.1 API 设计规范

#### RESTful API 规范

| 方法 | 端点 | 说明 | 示例 |
|------|------|------|------|
| GET | /api/rooms | 获取资源列表 | GET /api/rooms?floor=3&capacity=10 |
| GET | /api/rooms/:id | 获取单个资源 | GET /api/rooms/abc123 |
| POST | /api/rooms | 创建资源 | POST /api/rooms |
| PUT | /api/rooms/:id | 更新资源 | PUT /api/rooms/abc123 |
| DELETE | /api/rooms/:id | 删除资源 | DELETE /api/rooms/abc123 |

#### 请求格式

```typescript
// 请求头
{
  "Content-Type": "application/json",
  "Authorization": "Bearer <token>"  // 需要认证的接口
}

// 查询参数
GET /api/rooms?floor=3&capacity_min=10&capacity_max=20&status=AVAILABLE

// 请求体
POST /api/reservations
{
  "roomId": "abc123",
  "title": "产品评审会",
  "startTime": "2026-04-10T14:00:00",
  "endTime": "2026-04-10T15:00:00",
  "expectedAttendees": 8,
  "description": "讨论Q2产品规划"
}
```

#### 响应格式

```typescript
// 成功响应
{
  "success": true,
  "data": {
    "id": "abc123",
    "name": "A301会议室",
    ...
  },
  "message": "操作成功"
}

// 分页响应
{
  "success": true,
  "data": {
    "list": [...],
    "pagination": {
      "page": 1,
      "pageSize": 10,
      "total": 100,
      "totalPages": 10
    }
  }
}

// 错误响应
{
  "success": false,
  "error": {
    "code": "RESERVATION_CONFLICT",
    "message": "该时间段已被预约",
    "details": {
      "conflictingReservation": {
        "id": "def456",
        "title": "技术方案评审",
        "startTime": "2026-04-10T14:00:00",
        "endTime": "2026-04-10T16:00:00"
      }
    }
  }
}
```

### 8.2 核心 API 设计

#### 会议室预约 API

```typescript
/**
 * @route POST /api/reservations
 * @desc 创建预约
 * @access 需要认证
 */
interface CreateReservationRequest {
  roomId: string;           // 会议室ID
  title: string;            // 会议主题
  startTime: string;        // 开始时间 ISO 8601
  endTime: string;          // 结束时间 ISO 8601
  expectedAttendees: number; // 预期人数
  description?: string;    // 会议描述
  attendees?: string[];     // 参会人员ID列表
}

/**
 * @route GET /api/rooms/:roomId/slots
 * @desc 获取可用时段
 * @access 需要认证
 */
interface GetAvailableSlotsRequest {
  date: string;             // 日期 YYYY-MM-DD
  startTime?: string;       // 可选：起始时间筛选
  endTime?: string;         // 可选：结束时间筛选
}

interface AvailableSlot {
  startTime: string;       // HH:mm
  endTime: string;          // HH:mm
  status: 'available' | 'occupied' | 'maintenance';
  reservationId?: string;   // 如果被占用，预约ID
}

/**
 * @route POST /api/reservations/check-conflict
 * @desc 检测预约冲突
 * @access 需要认证
 */
interface CheckConflictRequest {
  roomId: string;
  startTime: string;
  endTime: string;
  excludeReservationId?: string; // 编辑时排除自身
}

interface CheckConflictResponse {
  hasConflict: boolean;
  conflicts?: {
    id: string;
    title: string;
    startTime: string;
    endTime: string;
  }[];
}
```

#### 签到 API

```typescript
/**
 * @route POST /api/checkin
 * @desc 签到
 * @access 需要认证
 */
interface CheckInRequest {
  reservationId: string;
  code?: string;            // 扫码签到时传入
}

/**
 * @route GET /api/checkin/:reservationId/code
 * @desc 获取签到码
 * @access 需要认证（预约人）
 */
interface CheckInCodeResponse {
  code: string;             // 6位数字验证码
  qrCodeUrl: string;        // 二维码链接
  expiresAt: string;        // 过期时间
}
```

### 8.3 API 版本管理

```typescript
// API 版本策略：URL 路径版本
// 当前版本：v1
// 演进策略：v1 → v2（重大变更时）

// API 结构
/api/v1/rooms
/api/v1/reservations
/api/v1/notifications

// 版本兼容策略
// 1. 向下兼容：新增字段不影响旧版本
// 2. 废弃标识：通过 Deprecation 响应头提示
// 3. 迁移期：新旧版本并行运行 3-6 个月
```

---

## 9. 安全架构

### 9.1 认证与授权

#### JWT 认证流程

```
┌─────────┐     ┌─────────┐     ┌─────────┐     ┌─────────┐
│  Client │     │  API    │     │   Auth  │     │  Redis  │
│         │     │ Gateway │     │ Service │     │ (Token) │
└────┬────┘     └────┬────┘     └────┬────┘     └────┬────┘
     │               │               │               │
     │ 1.登录请求    │               │               │
     │──────────────►│               │               │
     │               │ 2.验证密码     │               │
     │               │──────────────►│               │
     │               │               │ 3.生成Token   │
     │               │               │──────────────►│
     │               │               │◄──────────────│
     │               │◄──────────────│               │
     │◄──────────────│               │               │
     │               │               │               │
     │ 4.请求资源     │               │               │
     │ (+ JWT)       │               │               │
     │──────────────►│               │               │
     │               │ 5.验证Token   │               │
     │               │──────────────►│               │
     │               │               │ 6.检查黑名单   │
     │               │               │──────────────►│
     │               │               │◄──────────────│
     │               │◄──────────────│               │
     │               │ 7.通过/拒绝   │               │
     │◄──────────────│               │               │
```

#### Token 设计

```typescript
// Access Token (15分钟有效期)
interface AccessToken {
  sub: string;           // 用户ID
  email: string;
  role: UserRole;
  type: 'access';
  iat: number;           // 签发时间
  exp: number;           // 过期时间
}

// Refresh Token (7天有效期)
interface RefreshToken {
  sub: string;
  type: 'refresh';
  iat: number;
  exp: number;
}
```

#### RBAC 权限模型

```typescript
// 权限定义
const Permissions = {
  // 用户管理
  'user:read': '查看用户信息',
  'user:create': '创建用户',
  'user:update': '更新用户',
  'user:delete': '删除用户',

  // 会议室管理
  'room:read': '查看会议室',
  'room:create': '创建会议室',
  'room:update': '更新会议室',
  'room:delete': '删除会议室',
  'room:manage': '管理会议室设施',

  // 预约管理
  'reservation:read': '查看预约',
  'reservation:create': '创建预约',
  'reservation:update': '更新自己的预约',
  'reservation:cancel': '取消自己的预约',
  'reservation:manage': '管理所有预约',

  // 报表
  'report:read': '查看报表',
  'report:export': '导出报表'
};

// 角色权限映射
const RolePermissions = {
  ADMIN: Object.values(Permissions),  // 管理员拥有所有权限
  EMPLOYEE: [
    'user:read',           // 查看自己
    'room:read',           // 查看会议室
    'reservation:read',   // 查看自己的预约
    'reservation:create', // 创建预约
    'reservation:update', // 更新自己的预约
    'reservation:cancel', // 取消自己的预约
    'report:read'         // 查看报表
  ]
};
```

### 9.2 安全防护措施

| 防护措施 | 实现方案 | 说明 |
|----------|----------|------|
| **SQL 注入** | Prisma ORM 参数化查询 | 自动防止 SQL 注入 |
| **XSS 攻击** | 输入校验 + 输出转义 | 前后端双重防护 |
| **CSRF 攻击** | JWT + SameSite Cookie | Token 验证 |
| **密码存储** | bcrypt 加密 | 盐值 + 多轮哈希 |
| **敏感数据** | AES-256 加密存储 | 密码等敏感字段加密 |
| **请求限流** | Redis + 滑动窗口 | 防止暴力破解 |
| **CORS** | 白名单配置 | 仅允许信任域名 |

```typescript
// 安全中间件配置
const securityMiddleware = [
  // 限流
  rateLimit({
    windowMs: 15 * 60 * 1000,  // 15分钟
    max: 100,                   // 最多100请求
    message: '请求过于频繁，请稍后再试'
  }),

  // CORS
  cors({
    origin: process.env.ALLOWED_ORIGINS.split(','),
    credentials: true
  }),

  // Helmet 安全头
  helmet(),

  // 请求体大小限制
  express.json({ limit: '10kb' })
];
```

---

## 10. 部署架构

### 10.1 部署架构图

```
┌─────────────────────────────────────────────────────────────────┐
│                        负载均衡层                                │
│                    (Nginx / 云负载均衡器)                          │
└─────────────────────────────────────────────────────────────────┘
                              │
              ┌───────────────┼───────────────┐
              │               │               │
              ▼               ▼               ▼
┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐
│   Web Server 1  │ │   Web Server 2  │ │   Web Server 3  │
│   (Node.js)     │ │   (Node.js)     │ │   (Node.js)     │
│   + PM2 Cluster │ │   + PM2 Cluster │ │   + PM2 Cluster │
└─────────────────┘ └─────────────────┘ └─────────────────┘
              │               │               │
              └───────────────┼───────────────┘
                              │
              ┌───────────────┼───────────────┐
              │               │               │
              ▼               ▼               ▼
┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐
│     MySQL       │ │     Redis       │ │     文件存储     │
│   (主从复制)     │ │   (主从复制)     │ │   (OSS/S3)      │
│                 │ │                 │ │                 │
│  ┌───────────┐  │ │  ┌───────────┐  │ │  会议室图片     │
│  │   Master   │  │ │  │   Master   │  │ │  附件等        │
│  └───────────┘  │ │  └───────────┘  │ │                 │
│        │        │ │        │        │ │                 │
│        ▼        │ │        ▼        │ │                 │
│  ┌───────────┐  │ │  ┌───────────┐  │ │                 │
│  │   Slave    │  │ │  │   Slave    │  │ │                 │
│  └───────────┘  │ │  └───────────┘  │ │                 │
└─────────────────┘ └─────────────────┘ └─────────────────┘
```

### 10.2 Docker 容器化

#### Dockerfile (后端)

```dockerfile
# Dockerfile.backend
FROM node:20-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY prisma ./prisma
RUN npx prisma generate

COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/package.json ./

EXPOSE 3000

CMD ["node", "dist/main.js"]
```

#### docker-compose.yml

```yaml
version: '3.8'

services:
  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=mysql://user:pass@mysql:3306/meeting_room
      - REDIS_URL=redis://redis:6379
      - JWT_SECRET=${JWT_SECRET}
    depends_on:
      - mysql
      - redis
    restart: unless-stopped

  mysql:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: ${MYSQL_ROOT_PASSWORD}
      MYSQL_DATABASE: meeting_room
      MYSQL_USER: user
      MYSQL_PASSWORD: pass
    volumes:
      - mysql_data:/var/lib/mysql
      - ./mysql/init.sql:/docker-entrypoint-initdb.d/init.sql
    ports:
      - "3306:3306"
    restart: unless-stopped

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    restart: unless-stopped

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf
      - ./nginx/ssl:/etc/nginx/ssl
    depends_on:
      - backend
    restart: unless-stopped

volumes:
  mysql_data:
  redis_data:
```

### 10.3 环境配置

```bash
# .env.example
NODE_ENV=development
PORT=3000

# 数据库
DATABASE_URL=mysql://user:password@localhost:3306/meeting_room

# Redis
REDIS_URL=redis://localhost:6379

# JWT
JWT_SECRET=your-super-secret-key
JWT_EXPIRES_IN=15m
REFRESH_TOKEN_EXPIRES_IN=7d

# 邮件
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=noreply@example.com
SMTP_PASS=password
EMAIL_FROM=会议室系统 <noreply@example.com>

# 文件上传
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=5242880  # 5MB
```

---

## 11. 可观测性设计

### 11.1 日志架构

```
┌─────────────────────────────────────────────────────────────────┐
│                       日志收集与处理                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│   Application    │    Structured    │     Log Storage         │
│   (Winston)      │    JSON Logs      │     (Elasticsearch)      │
│                  │                   │                          │
│  ┌────────────┐ │  ┌──────────────┐ │  ┌─────────────┐          │
│  │ Error Log   │ │  │              │ │  │             │          │
│  │ Access Log  │─┼─►│   统一格式    │─┼─►│  搜索/分析   │          │
│  │ Audit Log   │ │  │              │ │  │             │          │
│  └────────────┘ │  └──────────────┘ │  └─────────────┘          │
│                          │                   │                   │
│                          ▼                   ▼                   │
│                   ┌──────────────┐    ┌─────────────┐            │
│                   │   Kibana     │    │   Grafana   │            │
│                   │  (可视化)    │    │  (仪表盘)   │            │
│                   └──────────────┘    └─────────────┘            │
└─────────────────────────────────────────────────────────────────┘
```

#### 日志格式规范

```typescript
// 统一日志格式
interface LogEntry {
  timestamp: string;          // ISO 8601 时间戳
  level: 'error' | 'warn' | 'info' | 'debug';
  service: string;             // 服务名称
  traceId: string;             // 请求追踪ID
  spanId: string;              // 链路ID
  userId?: string;             // 用户ID（如果有）
  method: string;              // HTTP 方法
  path: string;               // 请求路径
  statusCode?: number;        // 响应状态码
  responseTime?: number;       // 响应时间(ms)
  message: string;            // 日志消息
  metadata?: Record<string, any>;  // 额外数据
}

// 日志示例
{
  "timestamp": "2026-04-09T17:48:00.000Z",
  "level": "info",
  "service": "meeting-room-api",
  "traceId": "abc123-def456",
  "userId": "user001",
  "method": "POST",
  "path": "/api/v1/reservations",
  "statusCode": 201,
  "responseTime": 45,
  "message": "Reservation created successfully",
  "metadata": {
    "reservationId": "res001",
    "roomId": "room001"
  }
}
```

### 11.2 监控指标

| 指标类型 | 指标名称 | 说明 | 告警阈值 |
|----------|----------|------|----------|
| **业务指标** | reservation_success_rate | 预约成功率 | < 95% |
| | no_show_rate | 爽约率 | > 10% |
| | room_utilization | 会议室利用率 | < 30% |
| **系统指标** | api_response_time_p99 | API 响应时间 P99 | > 500ms |
| | api_error_rate | API 错误率 | > 1% |
| | cpu_usage | CPU 使用率 | > 80% |
| | memory_usage | 内存使用率 | > 85% |
| | db_connection_pool | 数据库连接池使用 | > 80% |
| **基础设施** | nginx_connections | Nginx 连接数 | > 10000 |
| | mysql_slow_queries | MySQL 慢查询数 | > 10/min |

### 11.3 告警策略

```yaml
# 告警规则示例 (Prometheus AlertManager)
groups:
  - name: meeting-room-alerts
    rules:
      - alert: HighAPIErrorRate
        expr: rate(http_requests_total{status=~"5.."}[5m]) > 0.01
        for: 5m
        labels:
          severity: critical
        annotations:
          summary: "API 错误率过高"
          description: "过去5分钟 API 5xx 错误率超过 1%"

      - alert: SlowAPIResponse
        expr: histogram_quantile(0.99, http_request_duration_seconds) > 0.5
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "API 响应时间过长"
          description: "P99 响应时间超过 500ms"
```

---

## 12. 演进路线图

### 12.1 架构演进阶段

```
┌─────────────────────────────────────────────────────────────────┐
│                     会议室预约系统 - 架构演进                      │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Phase 1: MVP (4-6周)                                            │
│  ════════════════════════                                        │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │                    模块化单体                             │    │
│  │  ┌─────────┬─────────┬─────────┬─────────┬─────────┐     │    │
│  │  │  User   │  Room   │Reservation│CheckIn│Notif  │     │    │
│  │  │ Module  │ Module  │ Module  │ Module │Module  │     │    │
│  │  └─────────┴─────────┴─────────┴─────────┴─────────┘     │    │
│  │                                                          │    │
│  │           Express.js + Prisma + MySQL + Redis           │    │
│  └─────────────────────────────────────────────────────────┘    │
│                                                                  │
│  Phase 2: 服务拆分 (8-10周)                                       │
│  ═══════════════════════════                                    │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐           │
│  │  Core API    │  │ Notification │  │  Report      │           │
│  │  Gateway     │  │   Service    │  │  Service     │           │
│  │  (User/Room/ │  │  (独立部署)   │  │  (独立部署)   │           │
│  │  Reservation)│  │              │  │              │           │
│  └──────────────┘  └──────────────┘  └──────────────┘           │
│                                                                  │
│  Phase 3: 云原生演进 (12-16周)                                    │
│  ═════════════════════════════                                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐           │
│  │   K8s        │  │  Message Queue │  │  AI/ML       │           │
│  │   容器编排    │  │  (RabbitMQ)    │  │  智能推荐    │           │
│  └──────────────┘  └──────────────┘  └──────────────┘           │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 12.2 Phase 1 → Phase 2 拆分策略

#### 通知服务拆分

**拆分时机**：
- 当通知发送逻辑复杂度增加
- 需要支持多种通知渠道（邮件/短信/微信）
- 定时任务影响主服务性能

**拆分步骤**：
```
1. 事件驱动改造
   - 引入事件总线（EventBus）
   - 将同步通知改为异步事件触发

2. 通知服务独立
   - 创建独立的 Notification Service
   - 订阅 ReservationEvents 事件
   - 处理邮件、短信、站内通知

3. 消息队列引入
   - 使用 Redis Stream 或 RabbitMQ
   - 确保消息可靠投递
```

```typescript
// Phase 1: 同步通知
class ReservationService {
  async createReservation(dto) {
    const reservation = await this.repo.create(dto);

    // 同步发送通知
    await this.notificationService.send({
      userId: reservation.userId,
      title: '预约成功',
      message: `您已预约${reservation.title}`
    });

    return reservation;
  }
}

// Phase 2: 事件驱动通知
class ReservationService {
  constructor(private eventBus: EventBus) {}

  async createReservation(dto) {
    const reservation = await this.repo.create(dto);

    // 发布事件
    await this.eventBus.publish({
      type: 'reservation.created',
      payload: reservation
    });

    return reservation;
  }
}

// Notification Service 独立处理
class NotificationHandler {
  @Subscribe('reservation.created')
  async handleReservationCreated(event) {
    await this.notificationService.send({
      userId: event.payload.userId,
      title: '预约成功',
      message: `您已预约${event.payload.title}`
    });
  }
}
```

### 12.3 技术债务管理

| 技术债务 | 优先级 | 处理时机 | 解决方案 |
|----------|--------|----------|----------|
| 单元测试覆盖率 < 80% | P1 | 持续改进 | TDD 开发流程 |
| API 文档不完整 | P2 | MVP 完成后 | Swagger 自动生成 |
| 缺少集成测试 | P1 | Phase 2 前 | E2E 测试框架 |
| 日志格式不统一 | P2 | MVP 完成后 | Winston 中间件统一 |
| 缺少熔断机制 | P1 | Phase 2 前 | Resilience4j |

---

## 13. 架构决策记录 (ADR)

### ADR-001: 技术栈选择

**状态**：已接受

**上下文**：
- 项目需要快速交付 MVP（4-6 周）
- 团队规模：前端 2 人 + 后端 2 人
- 需要支持企业级功能扩展

**决策**：
- 后端：Node.js + Express + Prisma
- 前端：Vue 3 + Vite + Element Plus
- 数据库：MySQL 8.0 + Redis 7.0
- 认证：JWT

**权衡**：
- ✅ 统一 JavaScript/TypeScript 语言，降低学习成本
- ✅ Express 简单灵活，适合快速开发
- ✅ Prisma 提供类型安全的数据库访问
- ✅ Vue 3 + Element Plus 组件丰富，开发效率高
- ❌ Node.js 非编译型语言，性能略低于 Go/Java
- ❌ Express 缺乏 NestJS 的模块化组织

**后果**：
- 开发效率高，适合 MVP 快速交付
- 未来性能瓶颈时可考虑迁移部分服务到 Go

---

### ADR-002: 模块化单体架构

**状态**：已接受

**上下文**：
- MVP 阶段需要快速交付
- 团队规模小，不适合维护多个服务
- 业务边界清晰，模块间耦合度低

**决策**：
- 采用模块化单体架构
- 按限界上下文划分模块
- 模块间通过依赖注入解耦
- 预留服务拆分接口

**权衡**：
- ✅ 部署简单，运维成本低
- ✅ 团队沟通成本低
- ✅ 便于快速迭代
- ✅ 未来可平滑演进到微服务
- ❌ 单体应用扩展性有限
- ❌ 故障隔离性不如微服务

**后果**：
- Phase 1 以单体部署为主
- Phase 2 可按需拆分通知服务、报表服务

---

### ADR-003: 渐进式 SSO 集成

**状态**：已接受

**上下文**：
- PRD 中提及企业 SSO 集成（企微/飞书/钉钉）
- MVP 阶段时间紧迫
- SSO 集成依赖企业 IT 配合

**决策**：
- MVP 采用简化的 JWT 认证
- 设计可插拔的认证接口
- Phase 2 按需集成企业 SSO

**权衡**：
- ✅ MVP 可快速完成认证功能
- ✅ 架构支持多种认证方式切换
- ❌ 后期迁移 SSO 需要用户重新登录

**后果**：
- 认证模块采用适配器模式
- 便于后续集成企业 SSO

---

### ADR-004: Redis 缓存策略

**状态**：已接受

**上下文**：
- 会议室预约需要实时状态
- 查询性能影响用户体验
- 数据一致性要求不高（允许短暂不一致）

**决策**：
- 采用 Cache-Aside 缓存模式
- 会议室信息缓存 1 小时
- 预约时段占用缓存 1 分钟
- 写操作删除缓存而非更新

**权衡**：
- ✅ 查询性能显著提升
- ✅ 降低数据库压力
- ❌ 存在缓存不一致窗口
- ❌ 增加系统复杂度

**后果**：
- 预约冲突检测仍以数据库为准
- 缓存仅用于展示加速

---

### ADR-005: 最终一致性优先

**状态**：已接受

**上下文**：
- 预约场景允许短暂不一致
- 用户体验优先于强一致性
- 系统需要高可用性

**决策**：
- 预约创建采用乐观锁
- 冲突检测后置到数据库层面
- 允许前端显示"正在确认"状态
- 冲突检测失败时提示用户并提供候补选项

**权衡**：
- ✅ 系统可用性高
- ✅ 用户体验流畅
- ❌ 可能出现预约成功后的最终冲突（极端情况）
- ❌ 需要额外的冲突解决逻辑

**后果**：
- 冲突检测作为预约创建的保障
- 候补队列作为冲突的兜底方案

---

## 附录

### A. 术语表

| 术语 | 定义 |
|------|------|
| Bounded Context | 限界上下文，DDD 中划分业务边界的核心概念 |
| Aggregate | 聚合，一组相关实体的集合，有统一的生活周期 |
| Repository | 仓储，封装数据访问逻辑的接口 |
| Domain Event | 领域事件，表示业务中发生的重要事件 |
| CQRS | 命令查询职责分离，读写分离的架构模式 |
| ADR | 架构决策记录，记录架构决策及其上下文 |

### B. 参考资料

- [Domain-Driven Design](https://domainlanguage.com/ddd/) - Eric Evans
- [Building Microservices](https://www.oreilly.com/library/view/building-microservices-2nd/9781492034018/) - Sam Newman
- [Prisma Documentation](https://prisma.io/docs)
- [Vue 3 Documentation](https://vuejs.org/)
- [Express.js Best Practices](https://expressjs.com/en/advanced/best-practice-security.html)

### C. 文档版本记录

| 版本 | 日期 | 修改人 | 修改内容 |
|------|------|--------|----------|
| V1.0 | 2026-04-09 | 架构师 | 初始版本 |

---

*文档结束*
