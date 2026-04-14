## 产品概述

会议室预约系统的会议室浏览功能模块，面向所有登录用户（普通员工和管理员）提供会议室资源的浏览和查询能力。

## 核心功能

- **会议室浏览列表 API**：新增面向所有登录用户的浏览接口，支持按楼层、容量范围、设施类型筛选和关键词搜索，与现有管理员管理接口分离
- **会议室实时状态展示**：基于当前预约数据计算会议室实时状态（空闲/已预约/使用中），展示当前和下一场会议信息
- **会议室浏览前端页面**：卡片式浏览首页、筛选组件（楼层/容量/设施/搜索）、会议室卡片组件（含实时状态标识）、浏览详情页

## Tech Stack

- **后端**：Node.js + Express + Prisma + SQLite（沿用现有架构）
- **前端**：Vue 3 + Vite + Element Plus + Pinia + Vue Router（沿用现有架构）

## Implementation Approach

### 核心策略

1. **路由分离**：现有 `/api/rooms` 路由全部需要 adminMiddleware，Phase 3 新增 `/api/rooms/browse` 浏览路由组，仅需 authMiddleware，与管理路由共存于 room 模块
2. **实时状态计算**：基于 Reservation 表查询当前时间段的预约记录，根据预约状态（PENDING/CHECKED_IN/IN_PROGRESS）判定会议室实时状态，无需引入额外状态字段
3. **筛选增强**：在现有 RoomQueryParams 基础上新增 capacityMin/capacityMax/facilityTypes 筛选参数
4. **前端独立页面**：在 `/rooms` 路径下创建独立的浏览页面，使用卡片式布局区别于管理页面的表格布局

### 关键技术决策

- **浏览 API 独立路由**：在 room.routes.ts 中新增 `/browse` 前缀路由组，仅应用 authMiddleware，复用现有 Repository 和 Service 层逻辑但扩展筛选参数和状态计算
- **实时状态查询优化**：通过一次查询获取当前时间段所有相关预约记录，避免 N+1 查询；按 roomId 分组后匹配各会议室状态
- **前端复用 API 封装**：在现有 `frontend/src/api/room.ts` 中新增浏览相关 API 函数和类型，复用已有的类型定义

### 数据流

用户浏览 → 前端筛选/搜索 → GET /api/rooms/browse（含筛选参数）→ Service 层查询会议室列表 + 计算实时状态 → 返回带实时状态和当前/下场会议信息的列表

## Implementation Notes

- **权限控制**：浏览路由仅需登录认证（authMiddleware），不需要 adminMiddleware；管理路由保持不变
- **性能考虑**：实时状态计算应在后端批量处理，避免前端逐个请求；查询预约时限制时间范围（当天），减少数据扫描量
- **路由顺序**：在 room.routes.ts 中，`/browse` 路由必须定义在 `/:id` 路由之前，避免被参数路由匹配
- **向后兼容**：现有管理员 API 不做任何修改，仅新增浏览相关端点

## Architecture Design

```mermaid
graph TD
    A[前端浏览页面 /rooms] -->|筛选+搜索| B[GET /api/rooms/browse]
    A -->|查看详情| C[GET /api/rooms/browse/:id]
    B --> D[RoomService.browseRooms]
    C --> E[RoomService.browseRoomById]
    D --> F[RoomRepository.findAll - 扩展筛选]
    D --> G[ReservationRepository.findByRoomIds - 当前预约]
    E --> H[RoomRepository.findById]
    E --> G
    F --> I[返回会议室列表]
    G --> J[计算实时状态 + 当前/下场会议]
    I --> K[合并返回带状态的列表]
    J --> K
```

## Directory Structure

```
backend/src/
├── api/
│   ├── modules/
│   │   └── room/
│   │       ├── room.controller.ts   # [MODIFY] 新增 browseRooms, browseRoomById 方法
│   │       └── room.routes.ts       # [MODIFY] 新增浏览路由组（仅需 authMiddleware）
│   ├── validators/
│   │   └── room.validator.ts        # [MODIFY] 新增 browseQuerySchema（含容量/设施筛选）
│   └── index.ts                     # 无需修改（路由已注册在 room 模块内）
├── repository/
│   ├── room/
│   │   └── room.repository.ts       # [MODIFY] 扩展 findAll 支持容量/设施筛选，新增 findAvailableWithStatus
│   └── reservation/
│       └── reservation.repository.ts # [NEW] 预约数据访问层，查询指定会议室当前/下场预约
├── service/
│   └── room/
│       └── room.service.ts          # [MODIFY] 新增 browseRooms, browseRoomById 方法，含实时状态计算

frontend/src/
├── api/
│   └── room.ts                      # [MODIFY] 新增浏览 API（browseRoomsApi, browseRoomDetailApi）、实时状态类型
├── router/
│   └── index.ts                     # [MODIFY] 新增 /rooms 浏览路由
├── views/
│   ├── layout/
│   │   └── MainLayout.vue           # [MODIFY] 启用"会议室浏览"菜单，指向 /rooms
│   └── room-browse/                 # [NEW] 会议室浏览页面目录
│       ├── RoomBrowseView.vue       # [NEW] 会议室浏览首页（筛选+卡片列表）
│       ├── RoomBrowseDetail.vue     # [NEW] 会议室浏览详情页（含实时状态和预约信息）
│       └── components/
│           ├── RoomCard.vue         # [NEW] 会议室卡片组件（含实时状态标识）
│           └── RoomFilter.vue       # [NEW] 筛选组件（楼层/容量/设施/搜索）
```

## Key Code Structures

### 浏览查询参数类型

```typescript
interface BrowseQueryParams {
  page?: number;
  pageSize?: number;
  floor?: string;
  capacityMin?: number;
  capacityMax?: number;
  facilityTypes?: string;  // 逗号分隔的设施类型
  keyword?: string;
}
```

### 会议室实时状态类型

```typescript
enum RoomRealtimeStatus {
  FREE = 'FREE',              // 空闲
  RESERVED = 'RESERVED',     // 已预约（待开始）
  IN_USE = 'IN_USE',         // 使用中
  UNAVAILABLE = 'UNAVAILABLE', // 不可用（维护/停用）
}

interface RoomWithStatus extends Room {
  realtimeStatus: RoomRealtimeStatus;
  currentMeeting?: {
    id: string;
    title: string;
    startTime: string;
    endTime: string;
    organizer: string;
  } | null;
  nextMeeting?: {
    id: string;
    title: string;
    startTime: string;
    endTime: string;
    organizer: string;
  } | null;
}
```

### 浏览 API 端点设计

| 方法 | 路径                  | 功能                         | 权限     |
| ---- | --------------------- | ---------------------------- | -------- |
| GET  | /api/rooms/browse     | 浏览会议室列表（含实时状态） | 登录用户 |
| GET  | /api/rooms/browse/:id | 浏览会议室详情（含实时状态） | 登录用户 |


## 设计风格

采用现代企业级设计风格，以卡片式布局为主，配合 Element Plus 组件库实现清爽高效的浏览体验。

## 页面规划

### 页面1：会议室浏览首页 (/rooms)

- **顶部筛选区**：搜索框 + 楼层下拉 + 容量范围选择 + 设施多选 + 搜索/重置按钮，横向排列，紧凑布局
- **状态统计栏**：显示空闲/已预约/使用中/不可用各状态数量，横向卡片排列
- **会议室卡片网格**：响应式网格布局（4列/3列/2列自适应），每张卡片展示会议室名称、楼层、容量、设施标签、实时状态标识（彩色圆点+文字）、可用时段、快速预约按钮
- **分页组件**：底部分页，支持切换每页数量

### 页面2：会议室浏览详情 (/rooms/:id)

- **顶部返回导航**：返回浏览列表
- **基本信息区**：会议室名称、楼层、区域、容量、面积、描述、图片
- **实时状态区**：当前状态大标识、当前会议信息（如有）、下场会议信息（如有）
- **设施列表**：图标化设施展示
- **今日时间轴**：可视化展示当日预约时间段（空闲/已预约区间）
- **操作按钮**：预约此会议室按钮（跳转预约页面，Phase 4 实现）

## 设计要点

- 实时状态使用颜色编码：空闲(绿)、已预约(橙)、使用中(蓝)、不可用(灰)
- 卡片组件采用微动效 hover 效果（轻微上浮+阴影加深）
- 筛选区域支持收起/展开，节省纵向空间

## Agent Extensions

### Skill

- **backend-patterns**: 确保新增浏览 API 遵循现有后端三层架构模式和 REST 设计规范
- **api-design**: 确保 API 端点命名、筛选参数设计、分页和状态码符合 REST 最佳实践

### SubAgent

- **code-explorer**: 探索现有 Reservation 相关代码和数据结构，确认预约状态计算逻辑的完整性