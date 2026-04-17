<template>
  <div class="reservation-detail" v-loading="loading">
    <!-- 返回导航 -->
    <div class="back-nav">
      <el-button @click="goBack">
        <el-icon><ArrowLeft /></el-icon>返回
      </el-button>
    </div>

    <template v-if="reservation">
      <!-- 状态标签 -->
      <div class="detail-header">
        <h2>{{ reservation.title }}</h2>
        <el-tag :type="statusTagType" size="large" effect="dark">{{ statusLabel }}</el-tag>
      </div>

      <el-row :gutter="20">
        <!-- 左侧：预约信息 -->
        <el-col :span="16">
          <el-card shadow="never" class="info-card">
            <template #header><span>预约信息</span></template>
            <el-descriptions :column="2" border>
              <el-descriptions-item label="会议室名称">{{ reservation.room.name }}</el-descriptions-item>
              <el-descriptions-item label="会议状态">
                <el-tag :type="statusTagType" size="small">{{ statusLabel }}</el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="开始时间">{{ formatDateTime(reservation.startTime) }}</el-descriptions-item>
              <el-descriptions-item label="结束时间">{{ formatDateTime(reservation.endTime) }}</el-descriptions-item>
              <el-descriptions-item label="参会人数">{{ reservation.expectedAttendees }} 人</el-descriptions-item>
              <el-descriptions-item label="签到码" v-if="reservation.checkInCode">
                <div class="checkin-code">{{ reservation.checkInCode }}</div>
              </el-descriptions-item>
              <el-descriptions-item v-if="reservation.description" label="会议描述" :span="2">
                {{ reservation.description }}
              </el-descriptions-item>
            </el-descriptions>
          </el-card>
        </el-col>

        <!-- 右侧：操作面板 -->
        <el-col :span="8">
          <el-card shadow="never" class="action-card">
            <template #header><span>操作</span></template>
            <div class="action-list">
              <!-- 候补位置 -->
              <div v-if="reservation.waitlistPosition" class="waitlist-info">
                <el-tag type="warning">候补中 · 第 {{ reservation.waitlistPosition }} 位</el-tag>
              </div>

              <!-- 签到码展示 -->
              <div v-if="reservation.status === 'PENDING' && reservation.checkInCode" class="code-display">
                <p>签到码（请截图或保存）</p>
                <div class="qrcode-box">
                  <span class="code-text">{{ reservation.checkInCode }}</span>
                </div>
              </div>

              <!-- 会议室信息 -->
              <div class="room-mini-card">
                <h5>会议室信息</h5>
                <p>名称: {{ reservation.room.name }}</p>
                <p>楼层: {{ reservation.room.floor }}</p>
                <p>容量: {{ reservation.room.capacity }} 人</p>
                <p>可用时段: {{ reservation.room.availableStart }} - {{ reservation.room.availableEnd }}</p>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ArrowLeft } from '@element-plus/icons-vue';
import { getReservationByIdApi, Reservation, reservationStatusLabels } from '@/api/reservation';

const route = useRoute();
const router = useRouter();

const loading = ref(false);
const reservation = ref<Reservation | null>(null);

const statusLabel = computed(() => {
  if (!reservation.value) return '';
  return reservationStatusLabels[reservation.value.status as keyof typeof reservationStatusLabels] || reservation.value.status;
});

const statusTagType = computed((): 'primary' | 'success' | 'warning' | 'info' | 'danger' => {
  const map: Record<string, 'primary' | 'success' | 'warning' | 'info' | 'danger'> = {
    PENDING: 'warning', CHECKED_IN: 'primary', IN_PROGRESS: 'success',
    COMPLETED: 'info', CANCELLED: 'danger', NO_SHOW: 'danger', AUTO_RELEASED: 'info',
  };
  if (!reservation.value) return 'info';
  return map[reservation.value.status] || 'info';
});

function formatDateTime(isoStr: string): string {
  const date = new Date(isoStr);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const h = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  return `${y}-${m}-${d} ${h}:${min}`;
}

function goBack() { router.back(); }

async function loadDetail() {
  loading.value = true;
  try {
    const res = await getReservationByIdApi(route.params.id as string);
    reservation.value = res.data;
  } catch (error) {
    console.error('加载预约详情失败', error);
    router.push('/rooms');
  } finally {
    loading.value = false;
  }
}

onMounted(() => { loadDetail(); });
</script>

<style scoped>
.reservation-detail { padding: 0; }
.back-nav { margin-bottom: 16px; }
.detail-header {
  display: flex; align-items: center; gap: 16px;
  background: #fff; border-radius: 8px; padding: 20px 24px; margin-bottom: 16px;
}
.detail-header h2 { margin: 0; font-size: 22px; color: #303133; }
.info-card, .action-card { margin-bottom: 16px; }
.action-list { display: flex; flex-direction: column; gap: 16px; }
.waitlist-info { text-align: center; }
.code-display p { font-size: 13px; color: #909399; text-align: center; margin-bottom: 8px; }
.qrcode-box {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 12px; padding: 24px; text-align: center;
}
.code-text {
  font-size: 28px; font-weight: 700; letter-spacing: 6px;
  color: #fff; font-family: 'Courier New', monospace;
}
.room-mini-card {
  background: #f5f7fa; border-radius: 8px; padding: 16px;
}
.room-mini-card h5 { margin: 0 0 10px 0; font-size: 14px; color: #303133; }
.room-mini-card p { margin: 4px 0; font-size: 13px; color: #606266; }
</style>
