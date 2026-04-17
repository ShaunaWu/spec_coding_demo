# AI 工作记录

> 最后更新：2026-04-15

---

## 工作总结

### Phase 4 - 会议室预约功能 (已完成)

**完成时间**：2026-04-15

#### 4.1 后端预约 API

- **常量定义**：`backend/src/shared/constants/reservation.ts`
  - 预约状态枚举（PENDING/CHECKED_IN/IN_PROGRESS/COMPLETED/CANCELLED/NO_SHOW/AUTO_RELEASED）
  - 状态标签映射（中文显示）
  - 最大预约时长（4小时）、最大提前天数（30天）、每日最大预约数（5次）

- **参数校验**：`backend/src/api/validators/reservation.validator.ts`
  - `createReservationSchema`：roomId/date/start/end/title/attendeeCount/description 校验
  - `reservationIdSchema`：预约 ID 校验
  - `dateQuerySchema`：日期查询校验
  - 使用 Zod 进行类型安全的请求验证

- **数据访问层**：`backend/src/repository/reservation/reservation.repository.ts`
  - `findAvailableSlots`：查询指定日期可用时间段
  - `findConflictingReservations`：冲突检测
  - `findTodayReservationsForRoom`：今日预约列表
  - `countUserReservationsByDate`：用户每日预约计数
  - `createWithWaitlist`：创建预约 + 候补记录
  - `addToWaitlist`：加入候补
  - `findByIdWithDetails`：含关联详情的预约查询
  - `findByUserId`：按用户 ID 查询

- **业务逻辑层**：`backend/src/service/reservation/reservation.service.ts`
  - `getAvailableTimeSlots`：获取可用时段（含规则校验）
  - `createReservation`：创建预约（冲突检测+规则验证+候补）
  - `joinWaitlist`：加入候补队列
  - `getReservationDetail`：预约详情（含会议室信息）
  - `getUserReservations`：我的预约列表
  - 规则校验：4 小时上限、30 天上限、5 次/日、容量校验

- **API 层**：
  - `backend/src/api/modules/reservation/reservation.controller.ts`：控制器
  - `backend/src/api/modules/reservation/reservation.routes.ts`：路由定义
  - 路由注册到 `backend/src/api/index.ts`

#### 4.2 前端预约页面

- **API 封装**：`frontend/src/api/reservation.ts`
  - 类型定义（Reservation、TimeSlot、CreateReservationDto 等）
  - API 函数（create/join-waitlist/detail/my-list/slots）
  - 状态常量和中文映射

- **页面组件**：
  - `ReservationCreate.vue` - 创建预约页（日期选择+时间槽选择+表单提交+候补入口）
  - `ReservationDetail.vue` - 预约详情页（状态展示+操作按钮+会议室信息+取消弹窗）
  - `components/TimeSlotSelector.vue` - 时间段选择器（30分钟粒度+冲突标记+已占用展示）
  - `components/ReservationForm.vue` - 预约表单（主题/参会人数/描述+校验）

- **路由配置**：新增 `/reservation/create` 和 `/reservation/:id`
- **预约入口**：`RoomBrowseDetail.vue` 的"预约此会议室"按钮已激活，点击跳转到预约页并传递 roomId

#### API 端点清单（Phase 4 新增）

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| GET | /api/reservations/slots?roomId=&date= | 查询可用时间槽 | 登录用户 |
| POST | /api/reservations | 创建预约 | 登录用户 |
| POST | /api/reservations/:id/waitlist | 加入候补 | 登录用户 |
| GET | /api/reservations/:id | 预约详情 | 登录用户 |
| GET | /api/reservations/me | 我的预约列表 | 登录用户 |

#### 关键技术决策

1. **时间槽粒度**：以 30 分钟为最小单位生成时间槽，前端可视化展示
2. **冲突检测策略**：后端在创建前检测重叠区间，返回冲突信息；前端实时展示已占用时段
3. **候补机制**：当时间冲突时提供"加入候备"选项，后端自动管理候补队列
4. **规则校验位置**：Service 层统一执行业务规则校验，Repository 只负责数据访问
5. **表单组件拆分**：ReservationForm 作为独立子组件，通过事件向上传递表单数据

---

**完成时间**：2026-04-14

#### 3.1 后端浏览 API

- **Reservation Repository**：`backend/src/repository/reservation/reservation.repository.ts`（新建）
  - 查询指定会议室当前时间段预约记录
  - 查询当前和下一场会议信息
  - 查询今日所有预约（用于时间轴展示）

- **Room Repository**：扩展筛选参数
  - 新增 `BrowseQueryParams` 类型（容量范围、设施类型筛选）
  - 新增 `findAllForBrowse` 方法（支持容量/设施筛选）
  - 新增 `findAllFacilityTypes` 方法

- **Room Service**：新增浏览方法和实时状态计算
  - `browseRooms` - 浏览列表（含实时状态计算）
  - `browseRoomById` - 浏览详情（含时间轴数据）
  - `getAvailableFacilityTypes` - 获取可用设施类型
  - 实时状态枚举：FREE/RESERVED/IN_USE/UNAVAILABLE

- **Validator**：新增 `browseQuerySchema`（容量范围、设施类型校验）

- **Controller/Routes**：新增浏览路由组
  - 浏览路由仅需 `authMiddleware`（所有登录用户可访问）
  - 管理路由保持 `adminMiddleware`（管理员专用）

#### 3.2 前端浏览页面

- **API 封装**：`frontend/src/api/room.ts` 扩展
  - 新增浏览相关类型（RoomRealtimeStatus、RoomWithStatus、BrowseQueryParams）
  - 新增 API 函数（browseRoomsApi、browseRoomByIdApi、getAvailableFacilityTypesApi）

- **页面组件**：
  - `RoomBrowseView.vue` - 浏览首页（筛选+卡片网格+状态统计+分页）
  - `RoomBrowseDetail.vue` - 详情页（实时状态+会议信息+时间轴）
  - `RoomCard.vue` - 会议室卡片组件（含实时状态标识）
  - `RoomFilter.vue` - 筛选组件（楼层/容量/设施/搜索）

- **路由配置**：新增 `/rooms` 和 `/rooms/:id` 路由
- **菜单启用**：`MainLayout.vue` 启用"会议室浏览"菜单

#### API 端点清单（新增）

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| GET | /api/rooms/browse | 浏览会议室列表（含实时状态） | 登录用户 |
| GET | /api/rooms/browse/:id | 浏览会议室详情（含实时状态） | 登录用户 |
| GET | /api/rooms/browse/facility-types | 获取可用设施类型列表 | 登录用户 |

#### 实时状态计算逻辑

- **FREE（空闲）**：会议室状态为 AVAILABLE，无当前时间段预约
- **RESERVED（已预约）**：有待开始的预约（PENDING 状态）
- **IN_USE（使用中）**：有进行中的预约（CHECKED_IN/IN_PROGRESS 状态）
- **UNAVAILABLE（不可用）**：会议室状态为 MAINTENANCE/DISABLED

#### 关键技术决策

1. **路由分离**：浏览路由 `/browse` 前缀独立于管理路由，权限控制分离
2. **路由顺序**：`/browse` 路由定义在 `/:id` 路由之前，避免被参数路由匹配
3. **状态计算**：后端批量计算实时状态，避免前端 N+1 查询
4. **时间轴展示**：详情页展示今日所有预约，可视化空闲/已预约时段

---

### Phase 2 - 会议室管理功能 (已完成)

**完成时间**：2026-04-14

#### 2.1 后端会议室 CRUD API

- **数据访问层**：`backend/src/repository/room/room.repository.ts`
  - 会议室 CRUD 操作（含设施关联查询）
  - 设施管理（添加/更新/删除）
  - 楼层列表查询

- **业务逻辑层**：`backend/src/service/room/room.service.ts`
  - 会议室创建/更新校验（名称唯一性、可用时段）
  - 设施数量校验
  - 状态管理

- **API 层**：
  - `backend/src/api/validators/room.validator.ts` - Zod 参数校验
  - `backend/src/api/middlewares/role.middleware.ts` - 管理员权限中间件
  - `backend/src/api/modules/room/room.controller.ts` - 控制器
  - `backend/src/api/modules/room/room.routes.ts` - 路由定义

#### 2.2 前端会议室管理页面

- **API 封装**：`frontend/src/api/room.ts`
- **页面组件**：
  - `RoomListView.vue` - 列表页（搜索、筛选、分页）
  - `RoomEditView.vue` - 创建/编辑页（含设施配置）
  - `RoomDetailView.vue` - 详情页
- **路由配置**：`frontend/src/router/index.ts`（4 个路由）
- **菜单启用**：`frontend/src/views/layout/MainLayout.vue`

#### 2.3 示例数据

- 种子脚本：`backend/src/infrastructure/seeds/room.seed.ts`
- 包含 8 个会议室（不同楼层、容量、设施配置）

#### API 端点清单

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/rooms | 会议室列表（分页、筛选） |
| GET | /api/rooms/:id | 会议室详情 |
| POST | /api/rooms | 创建会议室 |
| PUT | /api/rooms/:id | 更新会议室 |
| DELETE | /api/rooms/:id | 删除会议室 |
| GET | /api/rooms/floors | 楼层列表 |
| POST | /api/rooms/:id/facilities | 添加设施 |
| PUT | /api/rooms/:id/facilities/:facilityId | 更新设施 |
| DELETE | /api/rooms/:id/facilities/:facilityId | 删除设施 |

---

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
| `backend/src/service/room/room.service.ts` | 会议室业务逻辑（含浏览功能） |
| `backend/src/repository/room/room.repository.ts` | 会议室数据访问 |
| `backend/src/repository/reservation/reservation.repository.ts` | 预约数据访问（Phase 3 新增） |
| `backend/src/api/modules/room/room.routes.ts` | 会议室路由（含浏览路由组） |
| `backend/src/api/middlewares/role.middleware.ts` | 角色权限中间件 |
| `backend/src/shared/utils/jwt.util.ts` | JWT 工具 |
| `frontend/src/api/request.ts` | Axios 封装 |
| `frontend/src/api/room.ts` | 会议室 API 封装（含浏览 API） |
| `frontend/src/stores/user.ts` | 用户状态管理 |
| `frontend/src/router/index.ts` | 路由配置 |
| `frontend/src/views/room-manage/RoomListView.vue` | 会议室管理列表页 |
| `frontend/src/views/room-manage/RoomEditView.vue` | 会议室编辑页 |
| `frontend/src/views/room-manage/RoomDetailView.vue` | 会议室管理详情页 |
| `frontend/src/views/room-browse/RoomBrowseView.vue` | 会议室浏览首页（Phase 3 新增） |
| `frontend/src/views/room-browse/RoomBrowseDetail.vue` | 会议室浏览详情页（Phase 3 新增） |
| `frontend/src/views/room-browse/components/RoomCard.vue` | 会议室卡片组件（Phase 3 新增） |
| `frontend/src/views/room-browse/components/RoomFilter.vue` | 筛选组件（Phase 3 新增） |
| `backend/src/shared/constants/reservation.ts` | 预约常量定义（Phase 4 新增） |
| `backend/src/api/validators/reservation.validator.ts` | 预约参数校验（Phase 4 新增） |
| `backend/src/service/reservation/reservation.service.ts` | 预约业务逻辑（Phase 4 新增） |
| `backend/src/api/modules/reservation/reservation.controller.ts` | 预约控制器（Phase 4 新增） |
| `backend/src/api/modules/reservation/reservation.routes.ts` | 预约路由（Phase 4 新增） |
| `frontend/src/api/reservation.ts` | 预约 API 封装（Phase 4 新增） |
| `frontend/src/views/reservation/ReservationCreate.vue` | 创建预约页（Phase 4 新增） |
| `frontend/src/views/reservation/ReservationDetail.vue` | 预约详情页（Phase 4 新增） |
| `frontend/src/views/reservation/components/TimeSlotSelector.vue` | 时间槽选择器（Phase 4 新增） |
| `frontend/src/views/reservation/components/ReservationForm.vue` | 预约表单组件（Phase 4 新增） |

---

## 关键决策

1. **Prisma 字段映射**：数据库字段使用 snake_case，TypeScript 侧通过 `@map` 映射
2. **Redis Token 存储**：Refresh Token 存 Redis（key: `refresh_token:{userId}`，TTL: 7天）
3. **Token 黑名单**：登出时将 Access Token 加入 Redis 黑名单，TTL 为 Token 剩余有效期
4. **Axios 401 刷新**：使用请求队列机制，避免并发请求时多次刷新
5. **Element Plus 按需导入**：通过 unplugin-auto-import + unplugin-vue-components 实现
6. **会议室管理权限**：所有会议室管理 API 需管理员权限，通过 role.middleware 校验
7. **设施配置设计**：设施作为会议室子资源，支持单独 CRUD 操作
8. **前端路由权限**：会议室管理页面添加 `requiresAdmin: true` meta 标识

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
