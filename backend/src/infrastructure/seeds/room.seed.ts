import { PrismaClient } from '@prisma/client';
import { RoomStatus, FacilityType } from '../../shared/constants';

const prisma = new PrismaClient();

// 会议室示例数据
const roomsData = [
  {
    name: 'A301 小型会议室',
    floor: '3楼',
    area: 'A区',
    capacity: 6,
    size: 20,
    description: '适合小型团队会议，配备基础设施',
    status: RoomStatus.AVAILABLE,
    availableStart: '09:00',
    availableEnd: '21:00',
    facilities: [
      { facilityType: FacilityType.WHITEBOARD, count: 1 },
      { facilityType: FacilityType.AIR_CONDITIONER, count: 1 },
    ],
  },
  {
    name: 'A302 中型会议室',
    floor: '3楼',
    area: 'A区',
    capacity: 15,
    size: 45,
    description: '适合部门会议，配备投影仪和白板',
    status: RoomStatus.AVAILABLE,
    availableStart: '09:00',
    availableEnd: '21:00',
    facilities: [
      { facilityType: FacilityType.PROJECTOR, count: 1 },
      { facilityType: FacilityType.WHITEBOARD, count: 1 },
      { facilityType: FacilityType.AIR_CONDITIONER, count: 1 },
    ],
  },
  {
    name: 'A303 大型会议室',
    floor: '3楼',
    area: 'A区',
    capacity: 30,
    size: 80,
    description: '适合全员会议或培训，配备全套设施',
    status: RoomStatus.AVAILABLE,
    availableStart: '09:00',
    availableEnd: '21:00',
    facilities: [
      { facilityType: FacilityType.PROJECTOR, count: 1 },
      { facilityType: FacilityType.WHITEBOARD, count: 2 },
      { facilityType: FacilityType.VIDEO_CONF, count: 1 },
      { facilityType: FacilityType.TV, count: 1 },
      { facilityType: FacilityType.AIR_CONDITIONER, count: 2 },
    ],
  },
  {
    name: 'B301 视频会议室',
    floor: '3楼',
    area: 'B区',
    capacity: 10,
    size: 30,
    description: '专门用于远程视频会议',
    status: RoomStatus.AVAILABLE,
    availableStart: '09:00',
    availableEnd: '18:00',
    facilities: [
      { facilityType: FacilityType.VIDEO_CONF, count: 1 },
      { facilityType: FacilityType.TELEPHONE, count: 1 },
      { facilityType: FacilityType.TV, count: 1 },
      { facilityType: FacilityType.AIR_CONDITIONER, count: 1 },
    ],
  },
  {
    name: 'B302 培训室',
    floor: '3楼',
    area: 'B区',
    capacity: 40,
    size: 100,
    description: '适合培训课程和大型讲座',
    status: RoomStatus.AVAILABLE,
    availableStart: '09:00',
    availableEnd: '21:00',
    facilities: [
      { facilityType: FacilityType.PROJECTOR, count: 1 },
      { facilityType: FacilityType.WHITEBOARD, count: 2 },
      { facilityType: FacilityType.TV, count: 1 },
      { facilityType: FacilityType.AIR_CONDITIONER, count: 2 },
    ],
  },
  {
    name: '4楼多功能厅',
    floor: '4楼',
    area: 'A区',
    capacity: 50,
    size: 120,
    description: '大型多功能会议厅，可容纳50人',
    status: RoomStatus.AVAILABLE,
    availableStart: '08:00',
    availableEnd: '22:00',
    facilities: [
      { facilityType: FacilityType.PROJECTOR, count: 2 },
      { facilityType: FacilityType.WHITEBOARD, count: 2 },
      { facilityType: FacilityType.VIDEO_CONF, count: 1 },
      { facilityType: FacilityType.TV, count: 2 },
      { facilityType: FacilityType.AIR_CONDITIONER, count: 3 },
    ],
  },
  {
    name: '5楼VIP会议室',
    floor: '5楼',
    area: 'A区',
    capacity: 12,
    size: 35,
    description: 'VIP会议室，适合重要客户接待',
    status: RoomStatus.AVAILABLE,
    availableStart: '09:00',
    availableEnd: '18:00',
    facilities: [
      { facilityType: FacilityType.PROJECTOR, count: 1 },
      { facilityType: FacilityType.VIDEO_CONF, count: 1 },
      { facilityType: FacilityType.TELEPHONE, count: 1 },
      { facilityType: FacilityType.AIR_CONDITIONER, count: 1 },
    ],
  },
  {
    name: '维护测试室',
    floor: '3楼',
    area: 'C区',
    capacity: 8,
    size: 25,
    description: '当前正在进行设施维护',
    status: RoomStatus.MAINTENANCE,
    availableStart: '09:00',
    availableEnd: '21:00',
    facilities: [
      { facilityType: FacilityType.WHITEBOARD, count: 1 },
    ],
  },
];

async function seedRooms() {
  console.log('开始 seeding 会议室数据...');

  for (const roomData of roomsData) {
    // 检查是否已存在
    const existing = await prisma.room.findUnique({
      where: { name: roomData.name },
    });

    if (existing) {
      console.log(`会议室 "${roomData.name}" 已存在，跳过`);
      continue;
    }

    // 创建会议室
    const room = await prisma.room.create({
      data: {
        name: roomData.name,
        floor: roomData.floor,
        area: roomData.area,
        capacity: roomData.capacity,
        size: roomData.size,
        description: roomData.description,
        status: roomData.status,
        availableStart: roomData.availableStart,
        availableEnd: roomData.availableEnd,
        facilities: {
          create: roomData.facilities,
        },
      },
      include: {
        facilities: true,
      },
    });

    console.log(`创建会议室 "${room.name}"，包含 ${room.facilities.length} 个设施`);
  }

  console.log('会议室 seeding 完成！');
}

async function main() {
  try {
    await seedRooms();
  } catch (error) {
    console.error('Seeding 失败:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

main();