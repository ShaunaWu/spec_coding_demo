import { PrismaClient } from '@prisma/client';

// 预约状态常量（与 shared/constants 保持一致）
const RESERVATION_STATUS = {
  PENDING: 'PENDING',
  CHECKED_IN: 'CHECKED_IN',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
  NO_SHOW: 'NO_SHOW',
  AUTO_RELEASED: 'AUTO_RELEASED',
} as const;

const prisma = new PrismaClient();

export interface MeetingInfo {
  id: string;
  title: string;
  startTime: Date;
  endTime: Date;
  organizer: string;
}

class ReservationRepository {
  /**
   * 查询指定会议室在指定时间段内的预约记录
   * 用于计算实时状态
   */
  async findByRoomIdsAndTimeRange(
    roomIds: string[],
    startTime: Date,
    endTime: Date
  ) {
    return prisma.reservation.findMany({
      where: {
        roomId: { in: roomIds },
        status: { in: [RESERVATION_STATUS.PENDING, RESERVATION_STATUS.CHECKED_IN, RESERVATION_STATUS.IN_PROGRESS] },
        OR: [
          // 预约时间段在查询范围内
          { startTime: { lte: endTime }, endTime: { gte: startTime } },
        ],
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        startTime: 'asc',
      },
    });
  }

  /**
   * 查询指定会议室当天的所有预约记录
   * 用于详情页时间轴展示
   */
  async findByRoomIdAndDate(roomId: string, date: Date) {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    return prisma.reservation.findMany({
      where: {
        roomId,
        status: { notIn: [RESERVATION_STATUS.CANCELLED, RESERVATION_STATUS.NO_SHOW, RESERVATION_STATUS.AUTO_RELEASED] },
        startTime: { gte: startOfDay, lte: endOfDay },
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        startTime: 'asc',
      },
    });
  }

  /**
   * 查询指定会议室当前和下一场预约
   */
  async findCurrentAndNextMeeting(roomId: string, now: Date): Promise<{
    current: MeetingInfo | null;
    next: MeetingInfo | null;
  }> {
    // 查询当前进行中的预约（签到后或开始时间已过）
    const currentReservations = await prisma.reservation.findMany({
      where: {
        roomId,
        status: { in: [RESERVATION_STATUS.CHECKED_IN, RESERVATION_STATUS.IN_PROGRESS] },
      },
      include: {
        user: { select: { id: true, name: true } },
      },
    });

    // 如果有进行中的预约，取第一个作为当前会议
    let current: MeetingInfo | null = null;
    if (currentReservations.length > 0) {
      const r = currentReservations[0];
      current = {
        id: r.id,
        title: r.title,
        startTime: r.startTime,
        endTime: r.endTime,
        organizer: r.user.name,
      };
    } else {
      // 查询当前时间段内待开始的预约
      const pendingNow = await prisma.reservation.findFirst({
        where: {
          roomId,
          status: RESERVATION_STATUS.PENDING,
          startTime: { lte: now },
          endTime: { gt: now },
        },
        include: {
          user: { select: { id: true, name: true } },
        },
        orderBy: { startTime: 'asc' },
      });

      if (pendingNow) {
        current = {
          id: pendingNow.id,
          title: pendingNow.title,
          startTime: pendingNow.startTime,
          endTime: pendingNow.endTime,
          organizer: pendingNow.user.name,
        };
      }
    }

    // 查询下一场预约（开始时间在当前时间之后）
    const nextReservation = await prisma.reservation.findFirst({
      where: {
        roomId,
        status: RESERVATION_STATUS.PENDING,
        startTime: { gt: now },
      },
      include: {
        user: { select: { id: true, name: true } },
      },
      orderBy: { startTime: 'asc' },
    });

    let next: MeetingInfo | null = null;
    if (nextReservation) {
      next = {
        id: nextReservation.id,
        title: nextReservation.title,
        startTime: nextReservation.startTime,
        endTime: nextReservation.endTime,
        organizer: nextReservation.user.name,
      };
    }

    return { current, next };
  }
}

export default new ReservationRepository();