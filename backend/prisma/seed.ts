import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../src/shared/utils/password.util';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // 创建管理员账号
  const adminPassword = await hashPassword('admin123');
  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      password: adminPassword,
      name: '系统管理员',
      phone: '13800000001',
      department: '信息技术部',
      role: 'ADMIN',
      status: 'ACTIVE',
    },
  });
  console.log(`Created admin user: ${admin.email}`);

  // 创建普通员工账号
  const employeePassword = await hashPassword('employee123');
  const employee = await prisma.user.upsert({
    where: { email: 'employee@example.com' },
    update: {},
    create: {
      email: 'employee@example.com',
      password: employeePassword,
      name: '张三',
      phone: '13800000002',
      department: '产品部',
      role: 'EMPLOYEE',
      status: 'ACTIVE',
    },
  });
  console.log(`Created employee user: ${employee.email}`);

  // 创建示例会议室
  const rooms = await Promise.all([
    prisma.room.upsert({
      where: { id: 'room-001' },
      update: {},
      create: {
        id: 'room-001',
        name: 'A301 会议室',
        floor: '3F',
        area: 'A区',
        capacity: 8,
        size: 25.5,
        description: '位于A区3楼的小型会议室，适合日常站会和小组讨论',
        status: 'AVAILABLE',
        availableStart: '09:00',
        availableEnd: '21:00',
      },
    }),
    prisma.room.upsert({
      where: { id: 'room-002' },
      update: {},
      create: {
        id: 'room-002',
        name: 'B502 会议室',
        floor: '5F',
        area: 'B区',
        capacity: 20,
        size: 60.0,
        description: '位于B区5楼的中型会议室，配备投影仪和视频会议设备，适合部门会议和客户演示',
        status: 'AVAILABLE',
        availableStart: '09:00',
        availableEnd: '21:00',
      },
    }),
    prisma.room.upsert({
      where: { id: 'room-003' },
      update: {},
      create: {
        id: 'room-003',
        name: 'C801 多功能厅',
        floor: '8F',
        area: 'C区',
        capacity: 50,
        size: 120.0,
        description: '位于C区8楼的大型多功能厅，配备全套音视频设备，适合全员大会和培训活动',
        status: 'AVAILABLE',
        availableStart: '09:00',
        availableEnd: '21:00',
      },
    }),
  ]);
  console.log(`Created ${rooms.length} meeting rooms`);

  // 创建会议室设施
  const facilities = [
    // A301 设施
    { roomId: 'room-001', facilityType: 'WHITEBOARD' as const, count: 1, remark: '白板' },
    { roomId: 'room-001', facilityType: 'TV' as const, count: 1, remark: '55寸电视' },
    { roomId: 'room-001', facilityType: 'AIR_CONDITIONER' as const, count: 1, remark: '中央空调' },

    // B502 设施
    { roomId: 'room-002', facilityType: 'PROJECTOR' as const, count: 1, remark: '高清投影仪' },
    { roomId: 'room-002', facilityType: 'WHITEBOARD' as const, count: 1, remark: '白板' },
    { roomId: 'room-002', facilityType: 'VIDEO_CONF' as const, count: 1, remark: '视频会议系统' },
    { roomId: 'room-002', facilityType: 'AIR_CONDITIONER' as const, count: 2, remark: '中央空调' },

    // C801 设施
    { roomId: 'room-003', facilityType: 'PROJECTOR' as const, count: 2, remark: '高清投影仪' },
    { roomId: 'room-003', facilityType: 'VIDEO_CONF' as const, count: 1, remark: '视频会议系统' },
    { roomId: 'room-003', facilityType: 'TELEPHONE' as const, count: 1, remark: '电话会议系统' },
    { roomId: 'room-003', facilityType: 'AIR_CONDITIONER' as const, count: 4, remark: '中央空调' },
  ];

  for (const facility of facilities) {
    await prisma.roomFacility.create({ data: facility });
  }
  console.log(`Created ${facilities.length} room facilities`);

  console.log('Seeding completed!');
}

main()
  .catch((e) => {
    console.error('Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
