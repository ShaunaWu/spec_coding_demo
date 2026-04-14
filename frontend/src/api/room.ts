import request from './request';

// 会议室状态
export enum RoomStatus {
  AVAILABLE = 'AVAILABLE',
  MAINTENANCE = 'MAINTENANCE',
  DISABLED = 'DISABLED',
}

// 设施类型
export enum FacilityType {
  PROJECTOR = 'PROJECTOR',
  WHITEBOARD = 'WHITEBOARD',
  VIDEO_CONF = 'VIDEO_CONF',
  TELEPHONE = 'TELEPHONE',
  TV = 'TV',
  AIR_CONDITIONER = 'AIR_CONDITIONER',
}

// 设施信息
export interface Facility {
  id: string;
  facilityType: FacilityType;
  count: number;
  remark?: string;
}

// 会议室信息
export interface Room {
  id: string;
  name: string;
  floor: string;
  area: string;
  capacity: number;
  size?: number;
  image?: string;
  description?: string;
  status: RoomStatus;
  availableStart: string;
  availableEnd: string;
  createdAt: string;
  updatedAt: string;
  facilities: Facility[];
}

// 创建会议室参数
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

// 更新会议室参数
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

// 创建设施参数
export interface CreateFacilityParams {
  facilityType: FacilityType;
  count: number;
  remark?: string;
}

// 更新设施参数
export interface UpdateFacilityParams {
  count?: number;
  remark?: string;
}

// 查询参数
export interface RoomQueryParams {
  page?: number;
  pageSize?: number;
  floor?: string;
  status?: RoomStatus;
  keyword?: string;
}

// 分页结果
export interface PaginatedResult<T> {
  list: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// API 响应类型
export interface ApiResponse<T = void> {
  success: boolean;
  data?: T;
  message?: string;
}

export interface SuccessResponse<T> {
  success: true;
  data: T;
  message?: string;
}

/**
 * 获取会议室列表
 */
export function getRoomsApi(params: RoomQueryParams): Promise<SuccessResponse<PaginatedResult<Room>>> {
  return request.get('/rooms', { params });
}

/**
 * 获取会议室详情
 */
export function getRoomByIdApi(id: string): Promise<SuccessResponse<Room>> {
  return request.get(`/rooms/${id}`);
}

/**
 * 创建会议室
 */
export function createRoomApi(data: CreateRoomParams): Promise<SuccessResponse<Room>> {
  return request.post('/rooms', data);
}

/**
 * 更新会议室
 */
export function updateRoomApi(id: string, data: UpdateRoomParams): Promise<SuccessResponse<Room>> {
  return request.put(`/rooms/${id}`, data);
}

/**
 * 删除会议室
 */
export function deleteRoomApi(id: string): Promise<ApiResponse> {
  return request.delete(`/rooms/${id}`);
}

/**
 * 获取楼层列表
 */
export function getFloorsApi(): Promise<SuccessResponse<string[]>> {
  return request.get('/rooms/floors');
}

/**
 * 添加设施
 */
export function addFacilityApi(roomId: string, data: CreateFacilityParams): Promise<SuccessResponse<Facility>> {
  return request.post(`/rooms/${roomId}/facilities`, data);
}

/**
 * 更新设施
 */
export function updateFacilityApi(
  roomId: string,
  facilityId: string,
  data: UpdateFacilityParams
): Promise<SuccessResponse<Facility>> {
  return request.put(`/rooms/${roomId}/facilities/${facilityId}`, data);
}

/**
 * 删除设施
 */
export function deleteFacilityApi(roomId: string, facilityId: string): Promise<ApiResponse> {
  return request.delete(`/rooms/${roomId}/facilities/${facilityId}`);
}

// 设施类型显示名称映射
export const facilityTypeLabels: Record<FacilityType, string> = {
  [FacilityType.PROJECTOR]: '投影仪',
  [FacilityType.WHITEBOARD]: '白板',
  [FacilityType.VIDEO_CONF]: '视频会议设备',
  [FacilityType.TELEPHONE]: '电话',
  [FacilityType.TV]: '电视',
  [FacilityType.AIR_CONDITIONER]: '空调',
};

// 会议室状态显示名称映射
export const roomStatusLabels: Record<RoomStatus, string> = {
  [RoomStatus.AVAILABLE]: '可用',
  [RoomStatus.MAINTENANCE]: '维护中',
  [RoomStatus.DISABLED]: '已停用',
};

// ========== 浏览功能相关类型 ==========

// 会议室实时状态
export enum RoomRealtimeStatus {
  FREE = 'FREE',              // 空闲
  RESERVED = 'RESERVED',     // 已预约（待开始）
  IN_USE = 'IN_USE',         // 使用中
  UNAVAILABLE = 'UNAVAILABLE', // 不可用（维护/停用）
}

// 实时状态显示名称映射
export const realtimeStatusLabels: Record<RoomRealtimeStatus, string> = {
  [RoomRealtimeStatus.FREE]: '空闲',
  [RoomRealtimeStatus.RESERVED]: '已预约',
  [RoomRealtimeStatus.IN_USE]: '使用中',
  [RoomRealtimeStatus.UNAVAILABLE]: '不可用',
};

// 实时状态颜色映射
export const realtimeStatusColors: Record<RoomRealtimeStatus, string> = {
  [RoomRealtimeStatus.FREE]: '#67C23A',      // 绿色
  [RoomRealtimeStatus.RESERVED]: '#E6A23C',  // 橙色
  [RoomRealtimeStatus.IN_USE]: '#409EFF',    // 蓝色
  [RoomRealtimeStatus.UNAVAILABLE]: '#909399', // 灰色
};

// 会议信息
export interface MeetingInfo {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
  organizer: string;
}

// 带实时状态的会议室信息
export interface RoomWithStatus extends Room {
  realtimeStatus: RoomRealtimeStatus;
  currentMeeting: MeetingInfo | null;
  nextMeeting: MeetingInfo | null;
}

// 浏览查询参数
export interface BrowseQueryParams {
  page?: number;
  pageSize?: number;
  floor?: string;
  capacityMin?: number;
  capacityMax?: number;
  facilityTypes?: string;
  keyword?: string;
}

// 状态统计
export interface StatusStats {
  free: number;
  reserved: number;
  inUse: number;
  unavailable: number;
}

// 浏览结果
export interface BrowseResult {
  list: RoomWithStatus[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  statusStats: StatusStats;
}

// 详情页预约信息
export interface TodayReservation {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
  status: string;
  organizer: string;
}

// 详情页会议室信息
export interface RoomBrowseDetail extends RoomWithStatus {
  todayReservations: TodayReservation[];
}

/**
 * 浏览会议室列表（含实时状态）
 */
export function browseRoomsApi(params: BrowseQueryParams): Promise<SuccessResponse<BrowseResult>> {
  return request.get('/rooms/browse', { params });
}

/**
 * 浏览会议室详情（含实时状态）
 */
export function browseRoomByIdApi(id: string): Promise<SuccessResponse<RoomBrowseDetail>> {
  return request.get(`/rooms/browse/${id}`);
}

/**
 * 获取可用的设施类型列表
 */
export function getAvailableFacilityTypesApi(): Promise<SuccessResponse<string[]>> {
  return request.get('/rooms/browse/facility-types');
}