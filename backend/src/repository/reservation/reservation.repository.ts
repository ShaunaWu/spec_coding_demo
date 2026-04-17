import { PrismaClient } from '@prisma/client';
import { ReservationStatus } from '../../shared/constants';

const prisma = new PrismaClient();

const STATUS = {
  PENDING: 'PENDING',
  CHECKED_IN: 'CHECKED_IN',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
  NO_SHOW: 'NO_SHOW',
  AUTO_RELEASED: 'AUTO_RELEASED',
} as const;

export interface MeetingInfo {
  id: string;
  title: string;
  startTime: Date;
  endTime: Date;
  organizer: string;
}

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

class ReservationRepository {
  async findByRoomIdsAndTimeRange(roomIds: string[], rangeStart: Date, rangeEnd: Date) {
    return prisma.reservation.findMany({
      where: {
        roomId: { in: roomIds },
        status: { in: [STATUS.PENDING, STATUS.CHECKED_IN, STATUS.IN_PROGRESS] },
        OR: [{ startTime: { lte: rangeEnd }, endTime: { gte: rangeStart } }],
      },
      include: { user: { select: { id: true, name: true } } },
      orderBy: { startTime: 'asc' },
    });
  }

  async findByRoomIdAndDate(roomId: string, date: Date) {
    const dayStart = new Date(date);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(date);
    dayEnd.setHours(23, 59, 59, 999);

    return prisma.reservation.findMany({
      where: {
        roomId,
        status: { notIn: [STATUS.CANCELLED, STATUS.NO_SHOW, STATUS.AUTO_RELEASED] },
        startTime: { gte: dayStart, lte: dayEnd },
      },
      include: { user: { select: { id: true, name: true } } },
      orderBy: { startTime: 'asc' },
    });
  }

  async findCurrentAndNextMeeting(roomId: string, now: Date): Promise<{ current: MeetingInfo | null; next: MeetingInfo | null }> {
    const currentReservations = await prisma.reservation.findMany({
      where: { roomId, status: { in: [STATUS.CHECKED_IN, STATUS.IN_PROGRESS] } },
      include: { user: { select: { id: true, name: true } } },
    });

    let current: MeetingInfo | null = null;
    if (currentReservations.length > 0) {
      const r = currentReservations[0];
      current = { id: r.id, title: r.title, startTime: r.startTime, endTime: r.endTime, organizer: r.user.name };
    } else {
      const pendingNow = await prisma.reservation.findFirst({
        where: { roomId, status: STATUS.PENDING, startTime: { lte: now }, endTime: { gt: now } },
        include: { user: { select: { id: true, name: true } } },
        orderBy: { startTime: 'asc' },
      });
      if (pendingNow) {
        current = { id: pendingNow.id, title: pendingNow.title, startTime: pendingNow.startTime, endTime: pendingNow.endTime, organizer: pendingNow.user.name };
      }
    }

    const nextReservation = await prisma.reservation.findFirst({
      where: { roomId, status: STATUS.PENDING, startTime: { gt: now } },
      include: { user: { select: { id: true, name: true } } },
      orderBy: { startTime: 'asc' },
    });

    let next: MeetingInfo | null = null;
    if (nextReservation) {
      next = { id: nextReservation.id, title: nextReservation.title, startTime: nextReservation.startTime, endTime: nextReservation.endTime, organizer: nextReservation.user.name };
    }

    return { current, next };
  }

  // ===================== Phase 4 =====================

  async findById(id: string) {
    return prisma.reservation.findUnique({
      where: { id },
      include: {
        room: { select: { id: true, name: true, floor: true, capacity: true, availableStart: true, availableEnd: true } },
        user: { select: { id: true, name: true, email: true } },
      },
    });
  }

  async create(data: {
    roomId: string;
    userId: string;
    title: string;
    description?: string | null;
    expectedAttendees: number;
    attendees?: string | null;
    startTime: Date;
    endTime: Date;
    checkInCode: string;
    status?: string;
    waitlistPosition?: number | null;
  }) {
    return prisma.reservation.create({ data });
  }

  async countByUserAndDate(userId: string, targetDate: Date): Promise<number> {
    const dayStart = new Date(targetDate);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(targetDate);
    dayEnd.setHours(23, 59, 59, 999);

    return prisma.reservation.count({
      where: {
        userId,
        status: { notIn: [STATUS.CANCELLED, STATUS.NO_SHOW, STATUS.AUTO_RELEASED] },
        startTime: { gte: dayStart, lte: dayEnd },
      },
    });
  }

  async findConflicts(roomId: string, slotStart: Date, slotEnd: Date, excludeId?: string) {
    const conditions: any = {
      roomId,
      status: { notIn: [STATUS.CANCELLED, STATUS.NO_SHOW, STATUS.AUTO_RELEASED] },
      AND: [{ startTime: { lt: slotEnd } }, { endTime: { gt: slotStart } }],
    };
    if (excludeId) {
      conditions.id = { not: excludeId };
    }

    return prisma.reservation.findMany({
      where: conditions,
      include: { user: { select: { id: true, name: true } } },
      orderBy: { startTime: 'asc' },
    });
  }

  async getAvailableSlots(roomId: string, targetDate: Date, availStart: string, availEnd: string): Promise<TimeSlot[]> {
    const dayStart = new Date(targetDate);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(targetDate);
    dayEnd.setHours(23, 59, 59, 999);

    const reservations = await prisma.reservation.findMany({
      where: {
        roomId,
        status: { notIn: [STATUS.CANCELLED, STATUS.NO_SHOW, STATUS.AUTO_RELEASED] },
        startTime: { gte: dayStart, lte: dayEnd },
      },
      include: { user: { select: { name: true } } },
      orderBy: { startTime: 'asc' },
    });

    const [sh, sm] = availStart.split(':').map(Number);
    const [eh, em] = availEnd.split(':').map(Number);
    const startMinutes = sh * 60 + sm;
    const endMinutes = eh * 60 + em;

    const slots: TimeSlot[] = [];
    let cursor = startMinutes;

    while (cursor < endMinutes) {
      const slotEnd = Math.min(cursor + 30, endMinutes);

      const startHH = String(Math.floor(cursor / 60)).padStart(2, '0');
      const startMM = String(cursor % 60).padStart(2, '0');
      const endHH = String(Math.floor(slotEnd / 60)).padStart(2, '0');
      const endMM = String(slotEnd % 60).padStart(2, '0');

      const sTime = new Date(targetDate);
      sTime.setHours(Math.floor(cursor / 60), cursor % 60, 0, 0);
      const eTime = new Date(targetDate);
      eTime.setHours(Math.floor(slotEnd / 60), slotEnd % 60, 0, 0);

      const hit = reservations.find((r) => {
        const rs = new Date(r.startTime);
        const re = new Date(r.endTime);
        return rs < eTime && re > sTime;
      });

      slots.push({
        start: `${startHH}:${startMM}`,
        end: `${endHH}:${endMM}`,
        isAvailable: !hit,
        reservation: hit ? { id: hit.id, title: hit.title, organizer: hit.user.name } : undefined,
      });

      cursor = slotEnd;
    }

    return slots;
  }

  async getMaxWaitlistPosition(roomId: string, targetDate: Date): Promise<number> {
    const dayStart = new Date(targetDate);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(targetDate);
    dayEnd.setHours(23, 59, 59, 999);

    const result = await prisma.reservation.aggregate({
      _max: { waitlistPosition: true },
      where: {
        roomId,
        waitlistPosition: { not: null },
        startTime: { gte: dayStart, lte: dayEnd },
      },
    });
    return result._max.waitlistPosition || 0;
  }
}

export default new ReservationRepository();
