import { z } from 'zod';
import { FacilityType, RoomStatus } from '../../shared/constants';

// 设施类型枚举值
const facilityTypes = Object.values(FacilityType) as [string, ...string[]];
const roomStatuses = Object.values(RoomStatus) as [string, ...string[]];

// 设施 Schema
const facilitySchema = z.object({
  facilityType: z.enum(facilityTypes, { message: '无效的设施类型' }),
  count: z.number().int().min(1, '设施数量必须大于0').default(1),
  remark: z.string().max(200, '备注最多200个字符').optional(),
});

/**
 * 创建会议室请求校验
 */
export const createRoomSchema = z.object({
  name: z.string().min(1, '会议室名称不能为空').max(100, '会议室名称最多100个字符'),
  floor: z.string().min(1, '楼层不能为空').max(50, '楼层最多50个字符'),
  area: z.string().min(1, '区域不能为空').max(50, '区域最多50个字符'),
  capacity: z.number().int().min(1, '容量必须大于0').max(1000, '容量最多1000人'),
  size: z.number().positive('面积必须大于0').optional(),
  image: z.string().url('图片地址格式不正确').optional().or(z.literal('')),
  description: z.string().max(500, '描述最多500个字符').optional(),
  status: z.enum(roomStatuses, { message: '无效的会议室状态' }).optional(),
  availableStart: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, '时间格式应为 HH:mm').optional(),
  availableEnd: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, '时间格式应为 HH:mm').optional(),
  facilities: z.array(facilitySchema).optional(),
});

/**
 * 更新会议室请求校验
 */
export const updateRoomSchema = z.object({
  name: z.string().min(1, '会议室名称不能为空').max(100, '会议室名称最多100个字符').optional(),
  floor: z.string().min(1, '楼层不能为空').max(50, '楼层最多50个字符').optional(),
  area: z.string().min(1, '区域不能为空').max(50, '区域最多50个字符').optional(),
  capacity: z.number().int().min(1, '容量必须大于0').max(1000, '容量最多1000人').optional(),
  size: z.number().positive('面积必须大于0').optional(),
  image: z.string().url('图片地址格式不正确').optional().or(z.literal('')),
  description: z.string().max(500, '描述最多500个字符').optional(),
  status: z.enum(roomStatuses, { message: '无效的会议室状态' }).optional(),
  availableStart: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, '时间格式应为 HH:mm').optional(),
  availableEnd: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, '时间格式应为 HH:mm').optional(),
});

/**
 * 会议室列表查询参数校验
 */
export const roomQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
  floor: z.string().optional(),
  status: z.enum(roomStatuses).optional(),
  keyword: z.string().max(100).optional(),
});

/**
 * 浏览查询参数校验（扩展筛选参数）
 */
export const browseQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
  floor: z.string().optional(),
  capacityMin: z.coerce.number().int().min(1).optional(),
  capacityMax: z.coerce.number().int().min(1).optional(),
  facilityTypes: z.string().max(200).optional(), // 逗号分隔的设施类型
  keyword: z.string().max(100).optional(),
});

/**
 * 添加设施请求校验
 */
export const addFacilitySchema = z.object({
  facilityType: z.enum(facilityTypes, { message: '无效的设施类型' }),
  count: z.number().int().min(1, '设施数量必须大于0').default(1),
  remark: z.string().max(200, '备注最多200个字符').optional(),
});

/**
 * 更新设施请求校验
 */
export const updateFacilitySchema = z.object({
  count: z.number().int().min(1, '设施数量必须大于0').optional(),
  remark: z.string().max(200, '备注最多200个字符').optional(),
});