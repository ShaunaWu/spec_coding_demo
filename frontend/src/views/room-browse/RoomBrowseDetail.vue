<template>
  <div class="room-browse-detail" v-loading="loading">
    <!-- 返回导航 -->
    <div class="back-nav">
      <el-button @click="goBack">
        <el-icon><ArrowLeft /></el-icon>
        返回列表
      </el-button>
    </div>

    <template v-if="room">
      <!-- 基本信息区 -->
      <div class="room-header">
        <div class="room-title">
          <h1>{{ room.name }}</h1>
          <div class="status-badge" :style="{ backgroundColor: statusColor }">
            <span class="status-dot"></span>
            <span>{{ statusLabel }}</span>
          </div>
        </div>
        <div class="room-meta">
          <span><el-icon><Location /></el-icon> {{ room.floor }} {{ room.area }}</span>
          <span><el-icon><User /></el-icon> {{ room.capacity }}人</span>
          <span v-if="room.size"><el-icon><FullScreen /></el-icon> {{ room.size }}m²</span>
          <span><el-icon><Clock /></el-icon> 可用时段: {{ room.availableStart }} - {{ room.availableEnd }}</span>
        </div>
      </div>

      <!-- 实时状态区 -->
      <div class="realtime-section">
        <h3>实时状态</h3>
        <div class="meeting-cards">
          <div class="meeting-card current" v-if="room.currentMeeting">
            <div class="meeting-label">当前会议</div>
            <div class="meeting-title">{{ room.currentMeeting.title }}</div>
            <div class="meeting-time">
              {{ formatTime(room.currentMeeting.startTime) }} - {{ formatTime(room.currentMeeting.endTime) }}
            </div>
            <div class="meeting-organizer">发起人: {{ room.currentMeeting.organizer }}</div>
          </div>
          <div class="meeting-card next" v-if="room.nextMeeting">
            <div class="meeting-label">下场会议</div>
            <div class="meeting-title">{{ room.nextMeeting.title }}</div>
            <div class="meeting-time">
              {{ formatTime(room.nextMeeting.startTime) }} - {{ formatTime(room.nextMeeting.endTime) }}
            </div>
            <div class="meeting-organizer">发起人: {{ room.nextMeeting.organizer }}</div>
          </div>
          <div class="meeting-card free" v-if="!room.currentMeeting && !room.nextMeeting">
            <div class="meeting-label">当前状态</div>
            <div class="meeting-title">空闲可用</div>
            <div class="meeting-time">可立即预约</div>
          </div>
        </div>
      </div>

      <!-- 设施列表 -->
      <div class="facilities-section">
        <h3>设施配置</h3>
        <div class="facility-list">
          <div v-for="facility in room.facilities" :key="facility.id" class="facility-item">
            <el-icon><component :is="getFacilityIcon(facility.facilityType)" /></el-icon>
            <span>{{ facilityTypeLabels[facility.facilityType as FacilityType] }}</span>
            <span class="facility-count">{{ facility.count }}{{ facility.count > 1 ? '套' : '' }}</span>
          </div>
          <div v-if="room.facilities.length === 0" class="no-facility">
            暂无设施信息
          </div>
        </div>
      </div>

      <!-- 今日时间轴 -->
      <div class="timeline-section">
        <h3>今日预约时间轴</h3>
        <div class="timeline">
          <div class="timeline-header">
            <span>{{ room.availableStart }}</span>
            <span>{{ room.availableEnd }}</span>
          </div>
          <div class="timeline-bar">
            <div
              v-for="reservation in room.todayReservations"
              :key="reservation.id"
              class="timeline-block reserved"
              :style="getBlockStyle(reservation)"
            >
              <span class="block-title">{{ reservation.title }}</span>
            </div>
          </div>
          <div class="timeline-labels">
            <span class="label-free">空闲</span>
            <span class="label-reserved">已预约</span>
          </div>
        </div>
      </div>

      <!-- 描述 -->
      <div class="description-section" v-if="room.description">
        <h3>会议室描述</h3>
        <p>{{ room.description }}</p>
      </div>

      <!-- 操作按钮 -->
      <div class="action-section">
        <el-button type="primary" size="large" @click="goToReserve">
          <el-icon><Calendar /></el-icon>
          预约此会议室
        </el-button>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import {
  ArrowLeft,
  Location,
  User,
  Clock,
  Calendar,
  FullScreen,
  VideoCamera,
  Monitor,
  Phone,
  Grid,
} from '@element-plus/icons-vue';
import {
  browseRoomByIdApi,
  RoomBrowseDetail,
  FacilityType,
  facilityTypeLabels,
  realtimeStatusLabels,
  realtimeStatusColors,
} from '@/api/room';

const router = useRouter();
const route = useRoute();

const loading = ref(false);
const room = ref<RoomBrowseDetail | null>(null);

// 状态颜色
const statusColor = computed(() => room.value ? realtimeStatusColors[room.value.realtimeStatus] : '#909399');

// 状态标签
const statusLabel = computed(() => room.value ? realtimeStatusLabels[room.value.realtimeStatus] : '未知');

// 返回列表
function goBack() {
  router.push('/rooms');
}

// 跳转到预约页
function goToReserve() {
  router.push({
    name: 'ReservationCreate',
    query: { roomId: route.params.id as string, from: 'detail' },
  });
}

// 格式化时间
function formatTime(time: string) {
  const date = new Date(time);
  return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
}

// 获取设施图标
function getFacilityIcon(type: string) {
  const iconMap: Record<string, any> = {
    PROJECTOR: Monitor,
    WHITEBOARD: Grid,
    VIDEO_CONF: VideoCamera,
    TELEPHONE: Phone,
    TV: Monitor,
    AIR_CONDITIONER: Grid,
  };
  return iconMap[type] || Grid;
}

// 计算时间轴块样式
function getBlockStyle(reservation: any) {
  const start = new Date(reservation.startTime);
  const end = new Date(reservation.endTime);
  
  // 计算可用时段总分钟数
  const availableStartParts = room.value!.availableStart.split(':');
  const availableEndParts = room.value!.availableEnd.split(':');
  const availableStartMinutes = parseInt(availableStartParts[0]) * 60 + parseInt(availableStartParts[1]);
  const availableEndMinutes = parseInt(availableEndParts[0]) * 60 + parseInt(availableEndParts[1]);
  const totalMinutes = availableEndMinutes - availableStartMinutes;
  
  // 计算块的起始位置和宽度
  const startMinutes = start.getHours() * 60 + start.getMinutes();
  const endMinutes = end.getHours() * 60 + end.getMinutes();
  
  const left = ((startMinutes - availableStartMinutes) / totalMinutes) * 100;
  const width = ((endMinutes - startMinutes) / totalMinutes) * 100;
  
  return {
    left: `${Math.max(0, left)}%`,
    width: `${Math.min(100 - left, width)}%`,
  };
}

// 加载会议室详情
async function loadRoomDetail() {
  loading.value = true;
  try {
    const res = await browseRoomByIdApi(route.params.id as string);
    room.value = res.data;
  } catch (error) {
    console.error('加载会议室详情失败', error);
    router.push('/rooms');
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  loadRoomDetail();
});
</script>

<style scoped>
.room-browse-detail {
  padding: 0;
}

.back-nav {
  margin-bottom: 16px;
}

.room-header {
  background: #fff;
  border-radius: 8px;
  padding: 24px;
  margin-bottom: 16px;
}

.room-title {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 16px;
}

.room-title h1 {
  font-size: 24px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.status-badge {
  padding: 6px 16px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: #fff;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #fff;
}

.room-meta {
  display: flex;
  gap: 24px;
  color: #606266;
  font-size: 14px;
}

.room-meta span {
  display: flex;
  align-items: center;
  gap: 4px;
}

.realtime-section,
.facilities-section,
.timeline-section,
.description-section {
  background: #fff;
  border-radius: 8px;
  padding: 24px;
  margin-bottom: 16px;
}

.realtime-section h3,
.facilities-section h3,
.timeline-section h3,
.description-section h3 {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 16px;
  margin-top: 0;
}

.meeting-cards {
  display: flex;
  gap: 16px;
}

.meeting-card {
  flex: 1;
  border-radius: 8px;
  padding: 16px;
  border: 1px solid #e4e7ed;
}

.meeting-card.current {
  background: #ecf5ff;
  border-color: #409eff;
}

.meeting-card.next {
  background: #fdf6ec;
  border-color: #e6a23c;
}

.meeting-card.free {
  background: #f0f9eb;
  border-color: #67c23a;
}

.meeting-label {
  font-size: 12px;
  color: #909399;
  margin-bottom: 8px;
}

.meeting-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 8px;
}

.meeting-time {
  font-size: 14px;
  color: #606266;
  margin-bottom: 4px;
}

.meeting-organizer {
  font-size: 13px;
  color: #909399;
}

.facility-list {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.facility-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: #f5f7fa;
  border-radius: 4px;
  font-size: 14px;
  color: #606266;
}

.facility-count {
  color: #909399;
  font-size: 12px;
}

.no-facility {
  color: #909399;
}

.timeline {
  padding: 8px 0;
}

.timeline-header {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #909399;
  margin-bottom: 8px;
}

.timeline-bar {
  height: 40px;
  background: #f0f9eb;
  border-radius: 4px;
  position: relative;
  overflow: hidden;
}

.timeline-block {
  position: absolute;
  top: 0;
  height: 100%;
  background: #e6a23c;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 12px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  padding: 0 8px;
}

.timeline-labels {
  display: flex;
  gap: 16px;
  margin-top: 8px;
  font-size: 12px;
}

.label-free {
  color: #67c23a;
}

.label-reserved {
  color: #e6a23c;
}

.description-section p {
  color: #606266;
  line-height: 1.6;
  margin: 0;
}

.action-section {
  background: #fff;
  border-radius: 8px;
  padding: 24px;
  display: flex;
  justify-content: center;
}
</style>