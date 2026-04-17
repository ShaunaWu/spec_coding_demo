import request from './request';

// ========== 类型定义 ==========

// 预约状态枚举
export enum ReservationStatus {
  PENDING = 'PENDING',
  CHECKED_IN = 'CHECKED_IN',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  NO_SHOW = 'NO_SHOW',
  AUTO_RELEASED = 'AUTO_RELEASED',
}

// 时间段
export interface TimeSlot {
  start: string; // HH:mm
  end: string;   // HH:mm
  isAvailable: boolean;
  reservation?: {
    id: string;
    title: string;
    organizer: string;
  };
}

// 可用时间段响应
export interface AvailableSlotsResponse {
  roomId: string;
  date: string;
  availableStart: string;
  availableEnd: string;
  slots: TimeSlot[];
}

// 冲突信息
export interface ConflictInfo {
  id: string;
  title: string;
  organizer: string;
  startTime: string;
  endTime: string;
}

// 冲突检测响应
export interface ConflictCheckResult {
  hasConflict: boolean;
  conflicts: ConflictInfo[];
}

// 预约信息
export interface Reservation {
  id: string;
  roomId: string;
  userId: string;
  title: string;
  description?: string | null;
  expectedAttendees: number;
  attendees?: string | null;
  startTime: string;
  endTime: string;
  status: ReservationStatus;
  checkInCode?: string | null;
  waitlistPosition?: number | null;
  createdAt: string;
  updatedAt: string;
  room: {
    id: string;
    name: string;
    floor: string;
    capacity: number;
    availableStart: string;
    availableEnd: string;
  };
  user: {
    id: string;
    name: string;
    email: string;
  };
}

// 创建预约参数
export interface CreateReservationParams {
  roomId: string;
  title: string;
  description?: string;
  expectedAttendees: number;
  attendees?: string;
  startTime: string;
  endTime: string;
}

// 加入候补参数
export interface JoinWaitlistParams {
  roomId: string;
  startTime: string;
  endTime: string;
}

// API 响应类型（复用 room.ts 的定义）
export interface SuccessResponse<T> {
  success: true;
  data: T;
  message?: string;
}

export interface ApiResponse<T = void> {
  success: boolean;
  data?: T;
  message?: string;
}

// ========== API 函数 ==========

/**
 * 查询可用时间段
 * GET /api/reservations/available-slots?roomId=xxx&date=2026-04-15
 */
export function getAvailableSlotsApi(roomId: string, date: string): Promise<SuccessResponse<AvailableSlotsResponse>> {
  return request.get('/reservations/available-slots', { params: { roomId, date } });
}

/**
 * 冲突检测
 * POST /api/reservations/check-conflict
 */
export function checkConflictApi(params: { roomId: string; startTime: string; endTime: string }): Promise<SuccessResponse<ConflictCheckResult>> {
  return request.post('/reservations/check-conflict', params);
}

/**
 * 创建预约
 * POST /api/reservations
 */
export function createReservationApi(params: CreateReservationParams): Promise<SuccessResponse<Reservation>> {
  return request.post('/reservations', params);
}

/**
 * 获取预约详情
 * GET /api/reservations/:id
 */
export function getReservationByIdApi(id: string): Promise<SuccessResponse<Reservation>> {
  return request.get(`/reservations/${id}`);
}

/**
 * 加入候补队列
 * POST /api/reservations/waitlist
 */
export function joinWaitlistApi(params: JoinWaitlistParams): Promise<SuccessResponse<Reservation>> {
  return request.post('/reservations/waitlist', params);
}

// ========== 显示名称映射 ==========

export const reservationStatusLabels: Record<ReservationStatus, string> = {
  [ReservationStatus.PENDING]: '待开始',
  [ReservationStatus.CHECKED_IN]: '已签到',
  [ReservationStatus.IN_PROGRESS]: '进行中',
  [ReservationStatus.COMPLETED]: '已结束',
  [ReservationStatus.CANCELLED]: '已取消',
  [ReservationStatus.NO_SHOW]: '爽约',
  [ReservationStatus.AUTO_RELEASED]: '自动释放',
};

export const reservationStatusColors: Record<ReservationStatus, string> = {
  [ReservationStatus.PENDING]: '#E6A23C',
  [ReservationStatus.CHECKED_IN]: '#409EFF',
  [ReservationStatus.IN_PROGRESS]: '#409EFF',
  [ReservationStatus.COMPLETED]: '#909399',
  [ReservationStatus.CANCELLED]: '#909399',
  [ReservationStatus.NO_SHOW]: '#F56C6C',
  [ReservationStatus.AUTO_RELEASED]: '#909399',
};
