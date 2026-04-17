import reservationRepository, { TimeSlot } from '../../repository/reservation/reservation.repository';
import roomRepository from '../../repository/room/room.repository';
import { NotFoundError, ConflictError, ValidationError } from '../../shared/errors';
import { ReservationStatus } from '../../shared/constants';
import { RESERVATION_RULES, generateCheckInCode } from '../../shared/constants/reservation';
import logger from '../../infrastructure/logger/winston.logger';

class ReservationService {
  /**
   * 查询可用时间段
   */
  async getAvailableSlots(roomId: string, dateStr: string): Promise<{ roomId: string; date: string; availableStart: string; availableEnd: string; slots: TimeSlot[] }> {
    // 检查会议室是否存在
    const room = await roomRepository.findById(roomId);
    if (!room) {
      throw new NotFoundError('会议室');
    }

    // 校验日期格式和范围
    const date = new Date(dateStr + 'T00:00:00');
    if (isNaN(date.getTime())) {
      throw new ValidationError('日期格式无效');
    }

    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const maxDate = new Date(now);
    maxDate.setDate(maxDate.getDate() + RESERVATION_RULES.MAX_ADVANCE_DAYS);

    if (date < now) {
      throw new ValidationError('不能查询过去日期的可用时段');
    }
    if (date > maxDate) {
      throw new ValidationError(`只能查询未来 ${RESERVATION_RULES.MAX_ADVANCE_DAYS} 天内的日期`);
    }

    // 获取可用时间段
    const slots = await reservationRepository.getAvailableSlots(
      roomId,
      date,
      room.availableStart,
      room.availableEnd
    );

    return {
      roomId,
      date: dateStr,
      availableStart: room.availableStart,
      availableEnd: room.availableEnd,
      slots,
    };
  }

  /**
   * 冲突检测
   */
  async checkConflict(roomId: string, startTime: string, endTime: string): Promise<{
    hasConflict: boolean;
    conflicts: Array<{ id: string; title: string; organizer: string; startTime: string; endTime: string }>;
  }> {
    // 检查会议室是否存在
    const room = await roomRepository.findById(roomId);
    if (!room) {
      throw new NotFoundError('会议室');
    }

    const start = new Date(startTime);
    const end = new Date(endTime);

    // 基础时间校验
    if (start >= end) {
      throw new ValidationError('开始时间必须早于结束时间');
    }

    // 查询冲突预约
    const conflicts = await reservationRepository.findConflicts(roomId, start, end);

    return {
      hasConflict: conflicts.length > 0,
      conflicts: conflicts.map((c) => ({
        id: c.id,
        title: c.title,
        organizer: c.user.name,
        startTime: c.startTime.toISOString(),
        endTime: c.endTime.toISOString(),
      })),
    };
  }

  /**
   * 创建预约（含完整规则校验）
   */
  async createReservation(userId: string, params: {
    roomId: string;
    title: string;
    description?: string | null;
    expectedAttendees: number;
    attendees?: string | null;
    startTime: string;
    endTime: string;
  }) {
    const { roomId, title, description, expectedAttendees, attendees, startTime, endTime } = params;

    // 1. 检查会议室是否存在
    const room = await roomRepository.findById(roomId);
    if (!room) {
      throw new NotFoundError('会议室');
    }

    // 2. 解析时间
    const start = new Date(startTime);
    const end = new Date(endTime);
    const now = new Date();

    // 3. 规则校验：时间范围 - 开始时间必须在当前之后
    if (start < now) {
      throw new ValidationError('开始时间不能早于当前时间');
    }

    // 4. 规则校验：提前预约限制（30天）
    const maxAdvanceDate = new Date(now);
    maxAdvanceDate.setDate(maxAdvanceDate.getDate() + RESERVATION_RULES.MAX_ADVANCE_DAYS);
    if (start > maxAdvanceDate) {
      throw new ValidationError(`只能预约未来 ${RESERVATION_RULES.MAX_ADVANCE_DAYS} 天内的会议`);
    }

    // 5. 规则校验：开始时间必须早于结束时间
    if (start >= end) {
      throw new ValidationError('开始时间必须早于结束时间');
    }

    // 6. 规则校验：最长预约时长（4小时）
    const durationHours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
    if (durationHours > RESERVATION_RULES.MAX_DURATION_HOURS) {
      throw new ValidationError(`单次预约时长不能超过 ${RESERVATION_RULES.MAX_DURATION_HOURS} 小时`);
    }

    // 7. 规则校验：参会人数不超过会议室容量
    if (expectedAttendees > room.capacity) {
      throw new ValidationError(`参会人数(${expectedAttendees})超过会议室容量(${room.capacity})`);
    }

    // 8. 规则校验：每日预约次数限制（5次）
    const dailyCount = await reservationRepository.countByUserAndDate(userId, start);
    if (dailyCount >= RESERVATION_RULES.MAX_DAILY_RESERVATIONS) {
      throw new ValidationError(`每日最多预约 ${RESERVATION_RULES.MAX_DAILY_RESERVATIONS} 次，您今日已预约 ${dailyCount} 次`);
    }

    // 9. 冲突检测
    const conflicts = await reservationRepository.findConflicts(roomId, start, end);
    if (conflicts.length > 0) {
      const conflictInfo = conflicts
        .map((c) => `"${c.title}" (${c.user.name})`)
        .join(', ');
      throw new ConflictError(`时间段与已有预约冲突：${conflictInfo}`);
    }

    // 10. 创建预约并生成签到码
    const checkInCode = generateCheckInCode();
    const reservation = await reservationRepository.create({
      roomId,
      userId,
      title,
      description: description || null,
      expectedAttendees,
      attendees: attendees || null,
      startTime: start,
      endTime: end,
      checkInCode,
      status: ReservationStatus.PENDING,
    });

    logger.info('Reservation created', { reservationId: reservation.id, userId, roomId });

    return reservation;
  }

  /**
   * 获取预约详情
   */
  async getReservationById(id: string, userId: string) {
    const reservation = await reservationRepository.findById(id);
    if (!reservation) {
      throw new NotFoundError('预约');
    }
    // 用户只能查看自己的预约
    if (reservation.userId !== userId) {
      throw new ValidationError('无权查看此预约');
    }
    return reservation;
  }

  /**
   * 加入候补队列
   */
  async joinWaitlist(userId: string, params: {
    roomId: string;
    startTime: string;
    endTime: string;
  }) {
    const { roomId, startTime, endTime } = params;

    const room = await roomRepository.findById(roomId);
    if (!room) {
      throw new NotFoundError('会议室');
    }

    const start = new Date(startTime);
    const end = new Date(endTime);

    if (start >= end) {
      throw new ValidationError('开始时间必须早于结束时间');
    }

    // 计算候补位置
    const position = (await reservationRepository.getMaxWaitlistPosition(roomId, start)) + 1;

    const checkInCode = generateCheckInCode();
    const waitlistEntry = await reservationRepository.create({
      roomId,
      userId,
      title: '候补预约',
      description: null,
      expectedAttendees: 1,
      attendees: null,
      startTime: start,
      endTime: end,
      checkInCode,
      status: ReservationStatus.PENDING,
      waitlistPosition: position,
    });

    logger.info('Waitlist entry created', { reservationId: waitlistEntry.id, userId, roomId, position });

    return waitlistEntry;
  }
}

export default new ReservationService();
