## 产品概述

会议室预约系统的会议室管理功能模块，为管理员提供会议室资源的线上化管理能力。

## 核心功能

- **会议室 CRUD API**：创建、编辑、删除、列表查询、详情查询接口
- **设施配置管理**：会议室配套设施（投影仪、白板、视频设备等）的增删改
- **管理前端页面**：会议室列表、创建/编辑表单、详情展示页面
- **示例数据初始化**：包含不同楼层、容量、设施的会议室示例数据

## 技术栈

- **后端**：Node.js + Express + Prisma + SQLite（沿用现有架构）
- **前端**：Vue 3 + Vite + Element Plus + Pinia + Vue Router（沿用现有架构）

## 实现方案

采用三层架构模式，严格遵循现有 user 模块的代码组织方式：

### 后端架构

```
Repository（数据访问层）→ Service（业务逻辑层）→ Controller（控制器层）→ Routes（路由层）
```

- **Repository**：封装 Prisma 数据库操作，处理 Room 和 RoomFacility 的 CRUD
- **Service**：业务逻辑处理，包含数据校验、状态管理、设施关联处理
- **Controller**：HTTP 请求处理，参数验证，响应格式化
- **Routes**：路由定义，中间件配置（认证、权限校验）
- **Validators**：请求参数校验规则

### 前端架构

- **API 层**：封装会议室相关 HTTP 请求
- **Store 层**：会议室状态管理（可选，简单 CRUD 可直接在组件调用 API）
- **Views 层**：列表页、创建/编辑页、详情页
- **路由配置**：添加管理页面路由，启用侧边栏菜单

### 权限控制

- 会议室管理功能仅限管理员（role=ADMIN）访问
- 使用现有 authMiddleware + 角色校验中间件

## 目录结构

```
backend/src/
├── api/
│   ├── modules/
│   │   └── room/                    # [NEW] 会议室模块
│   │       ├── room.controller.ts   # 控制器
│   │       └── room.routes.ts       # 路由定义
│   ├── validators/
│   │   └── room.validator.ts        # [NEW] 参数校验
│   └── middlewares/
│       └── role.middleware.ts       # [NEW] 角色权限中间件
│   └── index.ts                     # [MODIFY] 注册会议室路由
├── repository/
│   └── room/
│       └── room.repository.ts       # [NEW] 数据访问层
├── service/
│   └── room/
│       └── room.service.ts          # [NEW] 业务逻辑层
├── shared/
│   └── types/
│       └── room.ts                  # [NEW] 会议室类型定义
├── infrastructure/
│   └── seeds/
│       └── room.seed.ts             # [NEW] 会议室示例数据

frontend/src/
├── api/
│   └── room.ts                      # [NEW] 会议室 API 封装
├── router/
│   └── index.ts                     # [MODIFY] 添加管理页面路由
├── views/
│   ├── layout/
│   │   └── MainLayout.vue           # [MODIFY] 启用会议室管理菜单
│   └── room-manage/
│       ├── RoomListView.vue         # [NEW] 会议室列表页
│       ├── RoomEditView.vue         # [NEW] 创建/编辑页
│       └── RoomDetailView.vue       # [NEW] 详情页
│       └── components/
│           └── FacilityConfig.vue   # [NEW] 设施配置组件
```

## 关键接口定义

### Room Repository 接口

```typescript
interface CreateRoomParams {
  name: string;
  floor: string;
  area: string;
  capacity: number;
  size?: number;
  image?: string;
  description?: string;
  status?: RoomStatus;
  availableStart?: string;
  availableEnd?: string;
  facilities?: CreateFacilityParams[];
}

interface UpdateRoomParams {
  name?: string;
  floor?: string;
  area?: string;
  capacity?: number;
  size?: number;
  image?: string;
  description?: string;
  status?: RoomStatus;
  availableStart?: string;
  availableEnd?: string;
}

interface CreateFacilityParams {
  facilityType: FacilityType;
  count: number;
  remark?: string;
}
```

### API 端点设计

| 方法   | 路径                                  | 功能           | 权限  |
| ------ | ------------------------------------- | -------------- | ----- |
| GET    | /api/rooms                            | 获取会议室列表 | ADMIN |
| GET    | /api/rooms/:id                        | 获取会议室详情 | ADMIN |
| POST   | /api/rooms                            | 创建会议室     | ADMIN |
| PUT    | /api/rooms/:id                        | 更新会议室     | ADMIN |
| DELETE | /api/rooms/:id                        | 删除会议室     | ADMIN |
| POST   | /api/rooms/:id/facilities             | 添加设施       | ADMIN |
| PUT    | /api/rooms/:id/facilities/:facilityId | 更新设施       | ADMIN |
| DELETE | /api/rooms/:id/facilities/:facilityId | 删除设施       | ADMIN |


## 实现要点

- **设施级联操作**：创建/更新会议室时同步处理设施数据
- **状态枚举校验**：使用 RoomStatus 和 FacilityType 常量校验
- **分页查询**：列表 API 支持分页和筛选（楼层、状态）
- **软删除考虑**：暂用硬删除，后续可扩展软删除
- **前端表单校验**：容量必填正整数，时间段格式 HH:mm

## Agent Extensions

### Skill

- **backend-patterns**: 后端架构模式参考，确保 API 设计符合最佳实践
- **api-design**: REST API 设计规范，确保端点命名、状态码、错误响应符合标准