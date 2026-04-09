// 用户角色
export enum UserRole {
  ADMIN = 'ADMIN',
  EMPLOYEE = 'EMPLOYEE',
}

// 用户状态
export enum UserStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  BANNED = 'BANNED',
}

// 会议室状态
export enum RoomStatus {
  AVAILABLE = 'AVAILABLE',
  MAINTENANCE = 'MAINTENANCE',
  DISABLED = 'DISABLED',
}

// 设施类型
export enum FacilityType {
  PROJECTOR = 'PROJECTOR',
  WHITEBOARD = 'WHITEBOARD',
  VIDEO_CONF = 'VIDEO_CONF',
  TELEPHONE = 'TELEPHONE',
  TV = 'TV',
  AIR_CONDITIONER = 'AIR_CONDITIONER',
}

// 预约状态
export enum ReservationStatus {
  PENDING = 'PENDING',
  CHECKED_IN = 'CHECKED_IN',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  NO_SHOW = 'NO_SHOW',
  AUTO_RELEASED = 'AUTO_RELEASED',
}

// 通知渠道
export enum NotificationChannel {
  IN_APP = 'IN_APP',
  EMAIL = 'EMAIL',
  SMS = 'SMS',
  WECHAT = 'WECHAT',
}

// 通知日志状态
export enum NotificationLogStatus {
  PENDING = 'PENDING',
  SENT = 'SENT',
  FAILED = 'FAILED',
}

// Redis Key 前缀
export const REDIS_KEYS = {
  REFRESH_TOKEN: 'refresh_token:',
  USER_CACHE: 'user:',
  ROOM_CACHE: 'room:',
  ROOM_STATUS: 'room:status:',
  TOKEN_BLACKLIST: 'token_blacklist:',
} as const;

// JWT 配置
export const JWT_CONFIG = {
  ACCESS_TOKEN_EXPIRES_IN: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
  REFRESH_TOKEN_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  REFRESH_TOKEN_REDIS_TTL: 7 * 24 * 60 * 60, // 7天（秒）
} as const;
