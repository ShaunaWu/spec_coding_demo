import { z } from 'zod';

/**
 * 查询可用时间段参数校验
 */
export const availableSlotsSchema = z.object({
  roomId: z.string().min(1, '会议室ID不能为空'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, '日期格式应为 YYYY-MM-DD'),
});

/**
 * 冲突检测参数校验
 */
export const checkConflictSchema = z.object({
  roomId: z.string().min(1, '会议室ID不能为空'),
  startTime: z.string().min(1, '开始时间不能为空'),
  endTime: z.string().min(1, '结束时间不能为空'),
});

/**
 * 创建预约参数校验
 */
export const createReservationSchema = z.object({
  roomId: z.string().min(1, '会议室ID不能为空'),
  title: z.string().min(1, '会议主题不能为空').max(100, '会议主题最多100个字符'),
  description: z.string().max(500, '描述最多500个字符').optional(),
  expectedAttendees: z.number().int().min(1, '参会人数至少1人').max(1000, '参会人数最多1000人'),
  attendees: z.string().max(500, '参会人员列表最多500个字符').optional(),
  startTime: z.string().min(1, '开始时间不能为空'),
  endTime: z.string().min(1, '结束时间不能为空'),
});

/**
 * 加入候补参数校验
 */
export const joinWaitlistSchema = z.object({
  reservationId: z.string().min(1, '预约ID不能为空').optional(),
  roomId: z.string().min(1, '会议室ID不能为空').optional(),
  startTime: z.string().min(1, '开始时间不能为空'),
  endTime: z.string().min(1, '结束时间不能为空'),
}).refine(
  (data) => data.reservationId || (data.roomId && data.startTime && data.endTime),
  { message: '需提供 reservationId 或 (roomId + startTime + endTime)' }
);
