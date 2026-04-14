<template>
  <div class="room-card" @click="handleClick">
    <!-- 实时状态标识 -->
    <div class="status-badge" :style="{ backgroundColor: statusColor }">
      <span class="status-dot"></span>
      <span class="status-text">{{ statusLabel }}</span>
    </div>

    <!-- 会议室信息 -->
    <div class="room-info">
      <h3 class="room-name">{{ room.name }}</h3>
      <div class="room-meta">
        <span class="meta-item">
          <el-icon><Location /></el-icon>
          {{ room.floor }} {{ room.area }}
        </span>
        <span class="meta-item">
          <el-icon><User /></el-icon>
          {{ room.capacity }}人
        </span>
      </div>

      <!-- 设施标签 -->
      <div class="facility-tags">
        <el-tag
          v-for="facility in room.facilities.slice(0, 3)"
          :key="facility.id"
          size="small"
          type="info"
        >
          {{ facilityTypeLabels[facility.facilityType as FacilityType] }}
          {{ facility.count > 1 ? `(${facility.count})` : '' }}
        </el-tag>
        <el-tag v-if="room.facilities.length > 3" size="small" type="info">
          +{{ room.facilities.length - 3 }}
        </el-tag>
      </div>

      <!-- 当前/下场会议 -->
      <div class="meeting-info" v-if="room.currentMeeting || room.nextMeeting">
        <div v-if="room.currentMeeting" class="current-meeting">
          <el-icon><VideoCamera /></el-icon>
          <span>当前: {{ room.currentMeeting.title }}</span>
        </div>
        <div v-if="room.nextMeeting && !room.currentMeeting" class="next-meeting">
          <el-icon><Clock /></el-icon>
          <span>下场: {{ room.nextMeeting.title }} ({{ formatTime(room.nextMeeting.startTime) }})</span>
        </div>
      </div>
    </div>

    <!-- 操作按钮 -->
    <div class="room-actions">
      <el-button type="primary" size="small" @click.stop="handleClick">
        查看详情
      </el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { Location, User, VideoCamera, Clock } from '@element-plus/icons-vue';
import {
  RoomWithStatus,
  RoomRealtimeStatus,
  FacilityType,
  facilityTypeLabels,
  realtimeStatusLabels,
  realtimeStatusColors,
} from '@/api/room';

const props = defineProps<{
  room: RoomWithStatus;
}>();

const router = useRouter();

// 状态颜色
const statusColor = computed(() => realtimeStatusColors[props.room.realtimeStatus]);

// 状态标签
const statusLabel = computed(() => realtimeStatusLabels[props.room.realtimeStatus]);

// 格式化时间
function formatTime(time: string) {
  const date = new Date(time);
  return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
}

// 点击卡片
function handleClick() {
  router.push(`/rooms/${props.room.id}`);
}
</script>

<style scoped>
.room-card {
  background: #fff;
  border-radius: 8px;
  padding: 16px;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 1px solid #e4e7ed;
  position: relative;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.room-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.status-badge {
  position: absolute;
  top: 12px;
  right: 12px;
  padding: 4px 12px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #fff;
}

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #fff;
}

.room-info {
  flex: 1;
}

.room-name {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 8px;
  margin-top: 0;
}

.room-meta {
  display: flex;
  gap: 12px;
  color: #606266;
  font-size: 13px;
  margin-bottom: 8px;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.facility-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-bottom: 12px;
}

.meeting-info {
  padding: 8px;
  background: #f5f7fa;
  border-radius: 4px;
  font-size: 12px;
  color: #606266;
}

.current-meeting,
.next-meeting {
  display: flex;
  align-items: center;
  gap: 4px;
}

.current-meeting {
  color: #409eff;
}

.room-actions {
  margin-top: 12px;
  display: flex;
  justify-content: flex-end;
}
</style>