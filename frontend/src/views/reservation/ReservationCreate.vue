<template>
  <div class="reservation-create" v-loading="submitting">
    <!-- 返回导航 -->
    <div class="back-nav">
      <el-button @click="goBack"><el-icon><ArrowLeft /></el-icon>返回</el-button>
    </div>

    <h2 class="page-title">预约会议室 - {{ roomName }}</h2>

    <el-row :gutter="20">
      <!-- 左侧：时间段选择 -->
      <el-col :span="14">
        <TimeSlotSelector
          ref="slotSelectorRef"
          :room-id="roomId"
          :date="selectedDate"
          @select="handleTimeSelect"
        />
      </el-col>

      <!-- 右侧：预约表单 -->
      <el-col :span="10">
        <!-- 日期选择 -->
        <div class="date-picker-section">
          <h4>选择日期</h4>
          <el-date-picker
            v-model="datePickerValue"
            type="date"
            placeholder="选择日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            :disabled-date="disabledDate"
            style="width: 100%"
          />
        </div>

        <!-- 预约表单 -->
        <ReservationForm
          ref="formRef"
          :room-capacity="roomCapacity"
          :room-id="roomId"
          :selected-date="selectedDate"
          :time-range="selectedTimeRange"
          @submit="onSubmitForm"
        />

        <!-- 操作按钮 -->
        <div class="action-buttons">
          <el-button
            type="primary"
            size="large"
            style="width: 100%"
            :disabled="!canSubmit"
            :loading="submitting"
            @click="onSubmit"
          >
            <el-icon><Check /></el-icon>确认预约
          </el-button>

          <el-button
            v-if="selectedHasConflict && conflictReservations.length > 0"
            type="warning"
            size="large"
            style="width: 100%; margin-top: 12px"
            @click="handleJoinWaitlist"
          >
            加入候补队列
          </el-button>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ArrowLeft, Check } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import TimeSlotSelector from './components/TimeSlotSelector.vue';
import ReservationForm from './components/ReservationForm.vue';
import {
  createReservationApi,
  joinWaitlistApi,
} from '@/api/reservation';
import { getRoomByIdApi } from '@/api/room';

const route = useRoute();
const router = useRouter();

// 从路由参数获取会议室ID
const roomId = route.query.roomId as string;
const roomName = ref('会议室');
const roomCapacity = ref(10);

// 日期相关
const selectedDate = ref('');
const datePickerValue = ref('');

function disabledDate(date: Date) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const maxDate = new Date(today);
  maxDate.setDate(maxDate.getDate() + 30);
  return date < today || date > maxDate;
}

// 时间选择
const formRef = ref();
const selectedTimeRange = ref<{ start: string; end: string; startTimeISO: string; endTimeISO: string } | null>(null);
const selectedHasConflict = ref(false);
const conflictReservations = ref<any[]>([]);

const canSubmit = computed(() => {
  return selectedTimeRange.value !== null && !selectedHasConflict.value;
});

// 提交状态
const submitting = ref(false);

// 处理时间选择
function handleTimeSelect(range: any) {
  if (range && range.start) {
    selectedTimeRange.value = range;
    selectedHasConflict.value = range.hasConflict || false;
  } else {
    selectedTimeRange.value = null;
    selectedHasConflict.value = false;
  }
}

const submitFormData = ref<any>(null);

// 提交预约
async function onSubmit() {
  if (!formRef.value) return;

  // 先调用子组件的验证方法
  const result = await formRef.value.validateAndSubmit();
  if (!result.valid) {
    if (result.message) {
      ElMessage.warning(result.message);
    }
    return;
  }

  // submitFormData 已由子组件的 emit('submit') 设置
  if (!submitFormData.value) return;

  submitting.value = true;
  try {
    await createReservationApi(submitFormData.value);
    ElMessage.success('预约成功！正在跳转到详情页...');
    setTimeout(() => {
      goBack();
    }, 1500);
  } catch (error: any) {
    // 错误已由拦截器处理
  } finally {
    submitting.value = false;
  }
}

// 表单提交（来自子组件）
function onSubmitForm(form: any) {
  submitFormData.value = form;
}

// 加入候补
async function handleJoinWaitlist() {
  if (!selectedTimeRange.value) return;
  submitting.value = true;
  try {
    await joinWaitlistApi({
      roomId,
      startTime: selectedTimeRange.value.startTimeISO,
      endTime: selectedTimeRange.value.endTimeISO,
    });
    ElMessage.success('已加入候补队列！');
    goBack();
  } catch (error: any) {
    // 错误由拦截器处理
  } finally {
    submitting.value = false;
  }
}

// 返回
function goBack() {
  if (route.query.from === 'detail') {
    router.push(`/rooms/${roomId}`);
  } else {
    router.push('/rooms');
  }
}

// 加载会议室信息
async function loadRoomInfo() {
  try {
    const res = await getRoomByIdApi(roomId);
    roomName.value = res.data.name;
    roomCapacity.value = res.data.capacity;
  } catch (error) {
    console.error('加载会议室信息失败', error);
  }
}

// 初始化日期为今天
function initDate() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  selectedDate.value = `${y}-${m}-${d}`;
  datePickerValue.value = `${y}-${m}-${d}`;
}

// 监听日期选择器变化
watch(datePickerValue, (val) => {
  if (val) {
    selectedDate.value = val;
  }
});

onMounted(() => {
  initDate();
  if (roomId) {
    loadRoomInfo();
  }
});
</script>

<style scoped>
.reservation-create { padding: 0; }
.back-nav { margin-bottom: 16px; }
.page-title { font-size: 20px; font-weight: 600; color: #303133; margin-bottom: 20px; }

.date-picker-section {
  background: #fff; border-radius: 8px; padding: 16px 20px; margin-bottom: 16px;
}
.date-picker-section h4 {
  font-size: 14px; font-weight: 600; color: #303133; margin: 0 0 12px 0;
}

.action-buttons { margin-top: 20px; }
</style>
