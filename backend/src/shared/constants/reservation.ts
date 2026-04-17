/**
 * 预约规则常量
 */
export const RESERVATION_RULES = {
  /** 最长预约时长（小时） */
  MAX_DURATION_HOURS: 4,
  /** 最大提前预约天数 */
  MAX_ADVANCE_DAYS: 30,
  /** 每日最大预约次数 */
  MAX_DAILY_RESERVATIONS: 5,
} as const;

/**
 * 生成随机签到码（6位字母数字）
 */
export function generateCheckInCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}
