import roomRepository, {
  CreateRoomParams,
  UpdateRoomParams,
  CreateFacilityParams,
  UpdateFacilityParams,
  RoomQueryParams,
  BrowseQueryParams,
} from '../../repository/room/room.repository';
import reservationRepository from '../../repository/reservation/reservation.repository';
import { RoomStatus, FacilityType, ReservationStatus } from '../../shared/constants';
import { ConflictError, NotFoundError, ValidationError } from '../../shared/errors';
import logger from '../../infrastructure/logger/winston.logger';

// 会议室实时状态枚举
export enum RoomRealtimeStatus {
  FREE = 'FREE',              // 空闲
  RESERVED = 'RESERVED',     // 已预约（待开始）
  IN_USE = 'IN_USE',         // 使用中
  UNAVAILABLE = 'UNAVAILABLE', // 不可用（维护/停用）
}

// 带实时状态的会议室信息
export interface RoomWithStatus {
  id: string;
  name: string;
  floor: string;
  area: string;
  capacity: number;
  size?: number | null;
  image?: string | null;
  description?: string | null;
  status: string;
  availableStart: string;
  availableEnd: string;
  createdAt: Date;
  updatedAt: Date;
  facilities: any[];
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

class RoomService {
  /**
   * 获取会议室列表
   */
  async getRooms(params: RoomQueryParams) {
    return roomRepository.findAll(params);
  }

  /**
   * 获取会议室详情
   */
  async getRoomById(id: string) {
    const room = await roomRepository.findById(id);
    if (!room) {
      throw new NotFoundError('会议室');
    }
    return room;
  }

  /**
   * 创建会议室
   */
  async createRoom(params: CreateRoomParams) {
    // 校验容量
    if (params.capacity < 1) {
      throw new ValidationError('容量必须大于0');
    }

    // 校验时间段格式
    if (params.availableStart && !this.isValidTimeFormat(params.availableStart)) {
      throw new ValidationError('可用开始时间格式错误，应为 HH:mm');
    }
    if (params.availableEnd && !this.isValidTimeFormat(params.availableEnd)) {
      throw new ValidationError('可用结束时间格式错误，应为 HH:mm');
    }

    // 检查名称是否重复
    const exists = await roomRepository.existsByName(params.name);
    if (exists) {
      throw new ConflictError('会议室名称已存在');
    }

    // 校验设施类型
    if (params.facilities) {
      for (const facility of params.facilities) {
        if (!Object.values(FacilityType).includes(facility.facilityType)) {
          throw new ValidationError(`无效的设施类型: ${facility.facilityType}`);
        }
        if (facility.count < 1) {
          throw new ValidationError('设施数量必须大于0');
        }
      }
    }

    const room = await roomRepository.create(params);
    logger.info('Room created', { roomId: room.id, name: room.name });

    return room;
  }

  /**
   * 更新会议室
   */
  async updateRoom(id: string, params: UpdateRoomParams) {
    // 检查会议室是否存在
    const existing = await roomRepository.findById(id);
    if (!existing) {
      throw new NotFoundError('会议室');
    }

    // 校验容量
    if (params.capacity !== undefined && params.capacity < 1) {
      throw new ValidationError('容量必须大于0');
    }

    // 校验时间段格式
    if (params.availableStart && !this.isValidTimeFormat(params.availableStart)) {
      throw new ValidationError('可用开始时间格式错误，应为 HH:mm');
    }
    if (params.availableEnd && !this.isValidTimeFormat(params.availableEnd)) {
      throw new ValidationError('可用结束时间格式错误，应为 HH:mm');
    }

    // 检查名称是否重复
    if (params.name) {
      const exists = await roomRepository.existsByName(params.name, id);
      if (exists) {
        throw new ConflictError('会议室名称已存在');
      }
    }

    // 校验状态
    if (params.status && !Object.values(RoomStatus).includes(params.status)) {
      throw new ValidationError(`无效的会议室状态: ${params.status}`);
    }

    const room = await roomRepository.update(id, params);
    logger.info('Room updated', { roomId: id });

    return room;
  }

  /**
   * 删除会议室
   */
  async deleteRoom(id: string) {
    // 检查会议室是否存在
    const existing = await roomRepository.findById(id);
    if (!existing) {
      throw new NotFoundError('会议室');
    }

    await roomRepository.delete(id);
    logger.info('Room deleted', { roomId: id });
  }

  /**
   * 添加设施
   */
  async addFacility(roomId: string, params: CreateFacilityParams) {
    // 检查会议室是否存在
    const room = await roomRepository.findById(roomId);
    if (!room) {
      throw new NotFoundError('会议室');
    }

    // 校验设施类型
    if (!Object.values(FacilityType).includes(params.facilityType)) {
      throw new ValidationError(`无效的设施类型: ${params.facilityType}`);
    }

    // 校验数量
    if (params.count < 1) {
      throw new ValidationError('设施数量必须大于0');
    }

    const facility = await roomRepository.addFacility(roomId, params);
    logger.info('Facility added', { roomId, facilityId: facility.id, type: params.facilityType });

    return facility;
  }

  /**
   * 更新设施
   */
  async updateFacility(roomId: string, facilityId: string, params: UpdateFacilityParams) {
    // 检查会议室是否存在
    const room = await roomRepository.findById(roomId);
    if (!room) {
      throw new NotFoundError('会议室');
    }

    // 检查设施是否存在且属于该会议室
    const facility = await roomRepository.findFacility(facilityId);
    if (!facility || facility.roomId !== roomId) {
      throw new NotFoundError('设施');
    }

    // 校验数量
    if (params.count !== undefined && params.count < 1) {
      throw new ValidationError('设施数量必须大于0');
    }

    const updated = await roomRepository.updateFacility(facilityId, params);
    logger.info('Facility updated', { roomId, facilityId });

    return updated;
  }

  /**
   * 删除设施
   */
  async deleteFacility(roomId: string, facilityId: string) {
    // 检查会议室是否存在
    const room = await roomRepository.findById(roomId);
    if (!room) {
      throw new NotFoundError('会议室');
    }

    // 检查设施是否存在且属于该会议室
    const facility = await roomRepository.findFacility(facilityId);
    if (!facility || facility.roomId !== roomId) {
      throw new NotFoundError('设施');
    }

    await roomRepository.deleteFacility(facilityId);
    logger.info('Facility deleted', { roomId, facilityId });
  }

  /**
   * 获取所有楼层列表
   */
  async getFloors() {
    return roomRepository.findAllFloors();
  }

  /**
   * 校验时间格式 HH:mm
   */
  private isValidTimeFormat(time: string): boolean {
    const regex = /^([01]\d|2[0-3]):([0-5]\d)$/;
    return regex.test(time);
  }

  /**
   * 浏览会议室列表（含实时状态）
   */
  async browseRooms(params: BrowseQueryParams) {
    const result = await roomRepository.findAllForBrowse(params);
    
    if (result.list.length === 0) {
      return {
        list: [],
        total: 0,
        page: result.page,
        pageSize: result.pageSize,
        totalPages: 0,
        statusStats: { free: 0, reserved: 0, inUse: 0, unavailable: 0 },
      };
    }

    // 计算实时状态
    const roomIds = result.list.map((r) => r.id);
    const now = new Date();
    
    // 查询当前时间段内的预约记录
    const reservations = await reservationRepository.findByRoomIdsAndTimeRange(
      roomIds,
      now,
      now
    );

    // 按 roomId 分组预约
    const reservationsByRoom = new Map<string, any[]>();
    for (const r of reservations) {
      const existing = reservationsByRoom.get(r.roomId) || [];
      existing.push(r);
      reservationsByRoom.set(r.roomId, existing);
    }

    // 计算每个会议室的实时状态
    const roomsWithStatus: RoomWithStatus[] = result.list.map((room) => {
      const roomReservations = reservationsByRoom.get(room.id) || [];
      const realtimeStatus = this.calculateRealtimeStatus(room, roomReservations, now);
      
      // 获取当前和下一场会议信息
      const currentMeeting = this.getCurrentMeeting(roomReservations, now);
      const nextMeeting = this.getNextMeeting(roomReservations, now);

      return {
        ...room,
        realtimeStatus,
        currentMeeting,
        nextMeeting,
      };
    });

    // 计算状态统计
    const statusStats = {
      free: roomsWithStatus.filter((r) => r.realtimeStatus === RoomRealtimeStatus.FREE).length,
      reserved: roomsWithStatus.filter((r) => r.realtimeStatus === RoomRealtimeStatus.RESERVED).length,
      inUse: roomsWithStatus.filter((r) => r.realtimeStatus === RoomRealtimeStatus.IN_USE).length,
      unavailable: roomsWithStatus.filter((r) => r.realtimeStatus === RoomRealtimeStatus.UNAVAILABLE).length,
    };

    return {
      list: roomsWithStatus,
      total: result.total,
      page: result.page,
      pageSize: result.pageSize,
      totalPages: result.totalPages,
      statusStats,
    };
  }

  /**
   * 浏览会议室详情（含实时状态）
   */
  async browseRoomById(id: string) {
    const room = await roomRepository.findById(id);
    if (!room) {
      throw new NotFoundError('会议室');
    }

    const now = new Date();
    
    // 查询当前和下一场预约
    const { current, next } = await reservationRepository.findCurrentAndNextMeeting(id, now);

    // 计算实时状态
    const realtimeStatus = this.calculateRealtimeStatusFromMeetings(room, current, now);

    // 查询今日所有预约（用于时间轴）
    const todayReservations = await reservationRepository.findByRoomIdAndDate(id, now);

    return {
      ...room,
      realtimeStatus,
      currentMeeting: current ? {
        id: current.id,
        title: current.title,
        startTime: current.startTime.toISOString(),
        endTime: current.endTime.toISOString(),
        organizer: current.organizer,
      } : null,
      nextMeeting: next ? {
        id: next.id,
        title: next.title,
        startTime: next.startTime.toISOString(),
        endTime: next.endTime.toISOString(),
        organizer: next.organizer,
      } : null,
      todayReservations: todayReservations.map((r) => ({
        id: r.id,
        title: r.title,
        startTime: r.startTime.toISOString(),
        endTime: r.endTime.toISOString(),
        status: r.status,
        organizer: r.user.name,
      })),
    };
  }

  /**
   * 获取所有可用的设施类型
   */
  async getAvailableFacilityTypes() {
    return roomRepository.findAllFacilityTypes();
  }

  /**
   * 计算会议室实时状态
   */
  private calculateRealtimeStatus(room: any, reservations: any[], now: Date): RoomRealtimeStatus {
    // 如果会议室状态不是可用，则返回不可用
    if (room.status !== RoomStatus.AVAILABLE) {
      return RoomRealtimeStatus.UNAVAILABLE;
    }

    // 检查是否有进行中的预约（已签到）
    const inProgress = reservations.find(
      (r) => r.status === ReservationStatus.CHECKED_IN || r.status === ReservationStatus.IN_PROGRESS
    );
    if (inProgress) {
      return RoomRealtimeStatus.IN_USE;
    }

    // 检查是否有当前时间段内的待开始预约
    const pendingNow = reservations.find(
      (r) => r.status === ReservationStatus.PENDING && 
             new Date(r.startTime) <= now && 
             new Date(r.endTime) > now
    );
    if (pendingNow) {
      return RoomRealtimeStatus.RESERVED;
    }

    return RoomRealtimeStatus.FREE;
  }

  /**
   * 从会议信息计算实时状态
   */
  private calculateRealtimeStatusFromMeetings(room: any, currentMeeting: any, now: Date): RoomRealtimeStatus {
    if (room.status !== RoomStatus.AVAILABLE) {
      return RoomRealtimeStatus.UNAVAILABLE;
    }

    if (currentMeeting) {
      // 有当前会议，判断是使用中还是已预约
      const startTime = new Date(currentMeeting.startTime);
      if (startTime <= now) {
        return RoomRealtimeStatus.IN_USE;
      }
      return RoomRealtimeStatus.RESERVED;
    }

    return RoomRealtimeStatus.FREE;
  }

  /**
   * 获取当前会议信息
   */
  private getCurrentMeeting(reservations: any[], now: Date): RoomWithStatus['currentMeeting'] {
    // 先找进行中的
    const inProgress = reservations.find(
      (r) => r.status === ReservationStatus.CHECKED_IN || r.status === ReservationStatus.IN_PROGRESS
    );
    if (inProgress) {
      return {
        id: inProgress.id,
        title: inProgress.title,
        startTime: inProgress.startTime.toISOString(),
        endTime: inProgress.endTime.toISOString(),
        organizer: inProgress.user.name,
      };
    }

    // 找当前时间段内待开始的
    const pendingNow = reservations.find(
      (r) => r.status === ReservationStatus.PENDING &&
             new Date(r.startTime) <= now &&
             new Date(r.endTime) > now
    );
    if (pendingNow) {
      return {
        id: pendingNow.id,
        title: pendingNow.title,
        startTime: pendingNow.startTime.toISOString(),
        endTime: pendingNow.endTime.toISOString(),
        organizer: pendingNow.user.name,
      };
    }

    return null;
  }

  /**
   * 获取下一场会议信息
   */
  private getNextMeeting(reservations: any[], now: Date): RoomWithStatus['nextMeeting'] {
    // 找开始时间在当前时间之后的待开始预约
    const next = reservations.find(
      (r) => r.status === ReservationStatus.PENDING && new Date(r.startTime) > now
    );
    if (next) {
      return {
        id: next.id,
        title: next.title,
        startTime: next.startTime.toISOString(),
        endTime: next.endTime.toISOString(),
        organizer: next.user.name,
      };
    }
    return null;
  }
}

export default new RoomService();