import { PrismaClient } from '@prisma/client';
import { RoomStatus, FacilityType } from '../../shared/constants';

const prisma = new PrismaClient();

export interface CreateRoomParams {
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

export interface UpdateRoomParams {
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

export interface CreateFacilityParams {
  facilityType: FacilityType;
  count: number;
  remark?: string;
}

export interface UpdateFacilityParams {
  count?: number;
  remark?: string;
}

export interface RoomQueryParams {
  page?: number;
  pageSize?: number;
  floor?: string;
  status?: RoomStatus;
  keyword?: string;
}

export interface BrowseQueryParams extends RoomQueryParams {
  capacityMin?: number;
  capacityMax?: number;
  facilityTypes?: string; // 逗号分隔的设施类型
}

class RoomRepository {
  /**
   * 获取会议室列表（分页）
   */
  async findAll(params: RoomQueryParams) {
    const { page = 1, pageSize = 10, floor, status, keyword } = params;
    const skip = (page - 1) * pageSize;

    const where: any = {};
    if (floor) {
      where.floor = floor;
    }
    if (status) {
      where.status = status;
    }
    if (keyword) {
      where.name = { contains: keyword };
    }

    const [rooms, total] = await Promise.all([
      prisma.room.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
        include: {
          facilities: {
            select: {
              id: true,
              facilityType: true,
              count: true,
              remark: true,
            },
          },
        },
      }),
      prisma.room.count({ where }),
    ]);

    return {
      list: rooms,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  }

  /**
   * 根据 ID 查找会议室
   */
  async findById(id: string) {
    return prisma.room.findUnique({
      where: { id },
      include: {
        facilities: {
          select: {
            id: true,
            facilityType: true,
            count: true,
            remark: true,
          },
        },
      },
    });
  }

  /**
   * 检查会议室名称是否存在
   */
  async existsByName(name: string, excludeId?: string): Promise<boolean> {
    const where: any = { name };
    if (excludeId) {
      where.id = { not: excludeId };
    }
    const count = await prisma.room.count({ where });
    return count > 0;
  }

  /**
   * 创建会议室
   */
  async create(params: CreateRoomParams) {
    return prisma.room.create({
      data: {
        name: params.name,
        floor: params.floor,
        area: params.area,
        capacity: params.capacity,
        size: params.size,
        image: params.image,
        description: params.description,
        status: params.status || RoomStatus.AVAILABLE,
        availableStart: params.availableStart || '09:00',
        availableEnd: params.availableEnd || '21:00',
        facilities: params.facilities
          ? {
              create: params.facilities.map((f) => ({
                facilityType: f.facilityType,
                count: f.count,
                remark: f.remark,
              })),
            }
          : undefined,
      },
      include: {
        facilities: true,
      },
    });
  }

  /**
   * 更新会议室
   */
  async update(id: string, params: UpdateRoomParams) {
    return prisma.room.update({
      where: { id },
      data: params,
      include: {
        facilities: true,
      },
    });
  }

  /**
   * 删除会议室
   */
  async delete(id: string) {
    return prisma.room.delete({
      where: { id },
    });
  }

  /**
   * 添加设施
   */
  async addFacility(roomId: string, params: CreateFacilityParams) {
    return prisma.roomFacility.create({
      data: {
        roomId,
        facilityType: params.facilityType,
        count: params.count,
        remark: params.remark,
      },
    });
  }

  /**
   * 更新设施
   */
  async updateFacility(facilityId: string, params: UpdateFacilityParams) {
    return prisma.roomFacility.update({
      where: { id: facilityId },
      data: params,
    });
  }

  /**
   * 删除设施
   */
  async deleteFacility(facilityId: string) {
    return prisma.roomFacility.delete({
      where: { id: facilityId },
    });
  }

  /**
   * 查找设施
   */
  async findFacility(facilityId: string) {
    return prisma.roomFacility.findUnique({
      where: { id: facilityId },
    });
  }

  /**
   * 获取所有楼层列表
   */
  async findAllFloors() {
    const rooms = await prisma.room.findMany({
      select: { floor: true },
      distinct: ['floor'],
      orderBy: { floor: 'asc' },
    });
    return rooms.map((r) => r.floor);
  }

  /**
   * 浏览会议室列表（支持容量和设施筛选）
   */
  async findAllForBrowse(params: BrowseQueryParams) {
    const { page = 1, pageSize = 10, floor, keyword, capacityMin, capacityMax, facilityTypes } = params;
    const skip = (page - 1) * pageSize;

    const where: any = { status: RoomStatus.AVAILABLE }; // 浏览只显示可用状态的会议室

    if (floor) {
      where.floor = floor;
    }
    if (keyword) {
      where.name = { contains: keyword };
    }
    if (capacityMin !== undefined) {
      where.capacity = { ...where.capacity, gte: capacityMin };
    }
    if (capacityMax !== undefined) {
      where.capacity = { ...where.capacity, lte: capacityMax };
    }

    // 设施筛选：会议室必须包含指定的设施类型
    if (facilityTypes) {
      const types = facilityTypes.split(',').map((t) => t.trim());
      where.facilities = {
        some: {
          facilityType: { in: types },
        },
      };
    }

    const [rooms, total] = await Promise.all([
      prisma.room.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
        include: {
          facilities: {
            select: {
              id: true,
              facilityType: true,
              count: true,
              remark: true,
            },
          },
        },
      }),
      prisma.room.count({ where }),
    ]);

    return {
      list: rooms,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  }

  /**
   * 根据多个 ID 查询会议室列表
   */
  async findByIds(ids: string[]) {
    return prisma.room.findMany({
      where: { id: { in: ids } },
      include: {
        facilities: {
          select: {
            id: true,
            facilityType: true,
            count: true,
            remark: true,
          },
        },
      },
    });
  }

  /**
   * 获取所有可用的设施类型列表
   */
  async findAllFacilityTypes() {
    const facilities = await prisma.roomFacility.findMany({
      select: { facilityType: true },
      distinct: ['facilityType'],
    });
    return facilities.map((f) => f.facilityType);
  }
}

export default new RoomRepository();