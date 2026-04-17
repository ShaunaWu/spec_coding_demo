## 产品概述

会议室预约系统的核心预约功能模块，允许用户选择时间、提交预约、检测冲突并遵循预约规则。

## 核心功能

### 预约时间选择

- 可用时间段查询：用户选择会议室和日期后，展示该会议室当日可用时间段
- 日期选择器：支持选择未来30天内的日期
- 时间段选择器：可视化展示已预约时段和空闲时段，用户可拖拽或点击选择
- 已预约时间展示：在时间轴上清晰标识已预约时段

### 预约冲突检测

- 实时冲突检测：用户选择时间段时，实时检测是否与现有预约冲突
- 冲突提示：冲突时显示具体冲突信息（冲突会议主题、组织者）
- 候补预约：冲突时可选择加入候补队列

### 预约表单与提交

- 预约表单：填写会议主题、参会人数、会议描述、参会人员
- 预约提交：提交后生成签到码，返回预约详情
- 预约成功通知：Toast 提示 + 跳转到预约详情页

### 预约规则验证

- 最长预约时长：单次预约不超过4小时
- 提前预约限制：只能预约未来30天内的会议
- 每日预约次数：每个用户每天最多预约5次
- 参会人数校验：参会人数不能超过会议室容量

## 技术栈

- 后端：Node.js + Express + TypeScript + Prisma + SQLite（开发环境）
- 前端：Vue 3 + Vite + Element Plus + Pinia + Vue Router
- 校验：Zod（后端参数校验）

## 技术架构

### 后端架构（遵循现有分层模式）

```
backend/src/
├── repository/reservation/  # 数据访问层（已有基础方法，需扩展）
├── service/reservation/     # 业务逻辑层（新建）
├── api/
│   ├── modules/reservation/ # API 层（新建）
│   └── validators/          # 参数校验（新建 reservation.validator.ts）
```

### 前端架构

```
frontend/src/
├── api/reservation.ts       # API 封装（新建）
├── views/reservation/       # 预约页面（新建）
│   ├── ReservationCreate.vue    # 预约创建页
│   ├── ReservationDetail.vue    # 预约详情页
│   └── components/
│       ├── TimeSlotSelector.vue # 时间段选择器
│       └── ReservationForm.vue  # 预约表单
├── router/index.ts          # 路由配置（修改）
```

### 数据流

```mermaid
flowchart LR
    A[用户选择会议室] --> B[查询可用时间段]
    B --> C[选择时间段]
    C --> D[实时冲突检测]
    D --> E{是否冲突?}
    E -->|否| F[填写预约表单]
    E -->|是| G[显示冲突/候补选项]
    F --> H[规则校验]
    H --> I{校验通过?}
    I -->|是| J[提交预约]
    I -->|否| K[显示错误提示]
    J --> L[生成签到码]
    L --> M[返回预约详情]
```

## 实现要点

### 后端 API 设计

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | /api/reservations/available-slots | 查询可用时间段 |
| POST | /api/reservations/check-conflict | 冲突检测 |
| POST | /api/reservations | 创建预约 |
| GET | /api/reservations/:id | 预约详情 |
| POST | /api/reservations/:id/waitlist | 加入候补 |


### 关键实现细节

1. **时间段计算**：根据会议室可用时段（availableStart/availableEnd）和已有预约，计算空闲时段
2. **冲突检测算法**：检查新预约时间段是否与现有预约重叠（startTime < existing.endTime AND endTime > existing.startTime）
3. **签到码生成**：使用随机6位数字/字母组合，存储到 checkInCode 字段
4. **规则校验顺序**：时间范围 → 时长限制 → 次数限制 → 容量校验 → 冲突检测
5. **候补队列**：使用 waitlistPosition 字段记录候补顺序

## 目录结构

```
backend/src/
├── repository/reservation/reservation.repository.ts  # [MODIFY] 扩展查询方法
├── service/reservation/reservation.service.ts        # [NEW] 预约业务逻辑
├── api/
│   ├── modules/reservation/
│   │   ├── reservation.controller.ts                 # [NEW] 控制器
│   │   └── reservation.routes.ts                     # [NEW] 路由定义
│   ├── validators/reservation.validator.ts           # [NEW] Zod 校验
│   └── index.ts                                      # [MODIFY] 注册路由
├── shared/constants/reservation.ts                   # [NEW] 预约规则常量

frontend/src/
├── api/reservation.ts                                # [NEW] 预约 API 封装
├── views/reservation/
│   ├── ReservationCreate.vue                         # [NEW] 预约创建页
│   ├── ReservationDetail.vue                         # [NEW] 预约详情页
│   └── components/
│       ├── TimeSlotSelector.vue                      # [NEW] 时间段选择器
│       └── ReservationForm.vue                       # [NEW] 预约表单组件
├── router/index.ts                                   # [MODIFY] 添加预约路由
├── views/room-browse/RoomBrowseDetail.vue            # [MODIFY] 添加预约入口按钮
```

## Agent Extensions

### Skill

- **api-design**: 用于设计预约 API 的 RESTful 接口规范，确保资源命名、状态码、错误响应符合最佳实践
- **backend-patterns**: 参考后端架构模式，确保预约模块的 Service/Repository 分层设计符合现有项目规范

### SubAgent

- **code-explorer**: 深入探索现有 reservation.repository.ts 和 room.service.ts 的实现细节，确保新预约模块与现有浏览功能无缝集成