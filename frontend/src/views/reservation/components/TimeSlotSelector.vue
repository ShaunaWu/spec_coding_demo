<template>
  <div class="time-slot-selector">
    <div class="selector-header">
      <h4>{{ date }} 可用时间段</h4>
      <span class="time-range">可用时段: {{ availableStart }} - {{ availableEnd }}</span>
    </div>

    <div v-if="loading" class="loading-wrapper">
      <el-skeleton :rows="8" animated />
    </div>

    <template v-else-if="slots.length > 0">
      <!-- 已选择的时间段提示 -->
      <div v-if="selectedRange" class="selected-info" :class="{ conflict: selectedHasConflict }">
        <el-icon v-if="!selectedHasConflict"><CircleCheck /></el-icon>
        <el-icon v-else><WarningFilled /></el-icon>
        <span>已选: {{ selectedRange.start }} - {{ selectedRange.end }}</span>
        <el-button size="small" type="danger" text @click="clearSelection">清除</el-button>
      </div>

      <!-- 冲突提示 -->
      <el-alert
        v-if="selectedHasConflict && conflictInfo"
        :title="`与「${conflictInfo.title}」(${conflictInfo.organizer}) 的时间段冲突`"
        type="error"
        show-icon
        :closable="false"
        style="margin-bottom: 12px"
      />

      <!-- 时间段网格 -->
      <div class="slot-grid">
        <div
          v-for="(slot, index) in slots"
          :key="index"
          class="slot-cell"
          :class="{
            'is-available': slot.isAvailable,
            'is-reserved': !slot.isAvailable,
            'is-selected-start': isSelectedStart(index),
            'is-selected-end': isSelectedEnd(index),
            'is-in-selected-range': isInSelectedRange(index),
            'has-conflict': hasConflictInSelected,
          }"
          @click="handleSlotClick(slot, index)"
        >
          <span class="slot-time">{{ slot.start }}-{{ slot.end }}</span>
          <span v-if="!slot.isAvailable && slot.reservation" class="slot-title">
            {{ slot.reservation.title }}
          </span>
          <span v-else-if="slot.isAvailable" class="slot-label">空闲</span>
        </div>
      </div>

      <!-- 图例 -->
      <div class="legend">
        <span><i class="dot free"></i>空闲可选</span>
        <span><i class="dot reserved"></i>已预约</span>
        <span><i class="dot selected"></i>已选中</span>
      </div>
    </template>

    <el-empty v-else description="暂无可用时间段" />
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue';
import { CircleCheck, WarningFilled } from '@element-plus/icons-vue';
import { getAvailableSlotsApi, checkConflictApi, TimeSlot, ConflictInfo } from '@/api/reservation';

const props = defineProps<{
  roomId: string;
  date: string;
}>();

const emit = defineEmits<{
  (e: 'select', range: { start: string; end: string; startTimeISO: string; endTimeISO: string; hasConflict: boolean }): void;
}>();

const loading = ref(false);
const slots = ref<TimeSlot[]>([]);
const availableStart = ref('09:00');
const availableEnd = ref('21:00');

// 选择状态
const selectedIndexStart = ref<number | null>(null);
const selectedIndexEnd = ref<number | null>(null);
const selectedRange = ref<{ start: string; end: string; startTimeISO: string; endTimeISO: string } | null>(null);
const selectedHasConflict = ref(false);
const conflictInfo = ref<ConflictInfo | null>(null);
const hasConflictInSelected = ref(false);

// 加载可用时间段
async function loadSlots() {
  if (!props.roomId || !props.date) return;
  loading.value = true;
  try {
    const res = await getAvailableSlotsApi(props.roomId, props.date);
    slots.value = res.data.slots;
    availableStart.value = res.data.availableStart;
    availableEnd.value = res.data.availableEnd;
    clearSelection();
  } catch (error) {
    console.error('加载可用时间段失败', error);
  } finally {
    loading.value = false;
  }
}

// 点击时间段
function handleSlotClick(slot: TimeSlot, index: number) {
  if (!slot.isAvailable) return;

  if (selectedIndexStart.value === null) {
    selectedIndexStart.value = index;
    selectedIndexEnd.value = index;
  } else if (selectedIndexEnd.value === null || index >= selectedIndexStart.value) {
    selectedIndexEnd.value = index;
  } else {
    selectedIndexStart.value = index;
    selectedIndexEnd.value = index;
  }

  updateSelectedRange();
}

// 更新选中范围
async function updateSelectedRange() {
  if (selectedIndexStart.value !== null && selectedIndexEnd.value !== null) {
    const startSlot = slots.value[selectedIndexStart.value];
    const endSlot = slots.value[selectedIndexEnd.value];

    const startTimeISO = new Date(`${props.date}T${startSlot.start}:00`).toISOString();
    const endTimeISO = new Date(`${props.date}T${endSlot.end}:00`).toISOString();

    selectedRange.value = {
      start: startSlot.start,
      end: endSlot.end,
      startTimeISO,
      endTimeISO,
    };

    await performConflictCheck(startTimeISO, endTimeISO);
  }
}

// 执行冲突检测
async function performConflictCheck(startTimeISO: string, endTimeISO: string) {
  try {
    const res = await checkConflictApi({
      roomId: props.roomId,
      startTime: startTimeISO,
      endTime: endTimeISO,
    });
    selectedHasConflict.value = res.data.hasConflict;
    conflictInfo.value = res.data.conflicts.length > 0 ? res.data.conflicts[0] : null;
    hasConflictInSelected.value = res.data.hasConflict;

    emit('select', {
      ...selectedRange.value!,
      hasConflict: res.data.hasConflict,
    });
  } catch (error) {
    console.error('冲突检测失败', error);
    selectedHasConflict.value = false;
    conflictInfo.value = null;
    hasConflictInSelected.value = false;
  }
}

// 清除选择
function clearSelection() {
  selectedIndexStart.value = null;
  selectedIndexEnd.value = null;
  selectedRange.value = null;
  selectedHasConflict.value = false;
  conflictInfo.value = null;
  hasConflictInSelected.value = false;
  emit('select', {} as any);
}

function isSelectedStart(index: number): boolean { return index === selectedIndexStart.value; }
function isSelectedEnd(index: number): boolean { return index === selectedIndexEnd.value; }
function isInSelectedRange(index: number): boolean {
  if (selectedIndexStart.value === null || selectedIndexEnd.value === null) return false;
  return index > selectedIndexStart.value && index < selectedIndexEnd.value;
}

watch(() => props.date, () => { loadSlots(); });

onMounted(() => { loadSlots(); });
</script>

<style scoped>
.time-slot-selector {
  background: #fff;
  border-radius: 8px;
  padding: 20px;
}

.selector-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
.selector-header h4 {
  margin: 0; font-size: 16px; font-weight: 600; color: #303133;
}
.time-range { font-size: 13px; color: #909399; }
.loading-wrapper { padding: 16px 0; }

.selected-info {
  display: flex; align-items: center; gap: 8px;
  padding: 10px 16px; background: #f0f9eb; border-radius: 6px;
  margin-bottom: 12px; color: #67C23A; font-size: 14px;
}
.selected-info.conflict { background: #fef0f0; color: #F56C6C; }

.slot-grid {
  display: flex; flex-direction: column; gap: 2px;
  max-height: 320px; overflow-y: auto;
  border: 1px solid #e4e7ed; border-radius: 4px;
}

.slot-cell {
  display: flex; align-items: center; justify-content: space-between;
  padding: 8px 12px; cursor: default; transition: all 0.15s ease;
  border-left: 3px solid transparent;
}
.slot-cell.is-available { cursor: pointer; background: #f5f7fa; }
.slot-cell.is-available:hover { background: #e6f0ff; }
.slot-cell.is-reserved { background: #fdf6ec; cursor: not-allowed; }

.slot-cell.is-selected-start, .slot-cell.is-selected-end {
  background: #d9ecff !important; border-left-color: #409EFF; font-weight: 600;
}
.slot-cell.is-in-selected-range { background: #ecf5ff; }
.slot-cell.has-conflict.is-selected-start,
.slot-cell.has-conflict.is-selected-end,
.slot-cell.has-conflict.is-in-selected-range {
  background: #fef0f0; border-left-color: #F56C6C;
}

.slot-time { font-size: 13px; color: #303133; font-weight: 500; min-width: 100px; }
.slot-title { font-size: 12px; color: #E6A23C; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 180px; }
.slot-label { font-size: 12px; color: #909399; }

.legend { display: flex; gap: 20px; margin-top: 12px; justify-content: center; font-size: 12px; color: #606266; }
.legend span { display: flex; align-items: center; gap: 4px; }
.dot { width: 10px; height: 10px; border-radius: 2px; display: inline-block; }
.dot.free { background: #f5f7fa; border: 1px solid #e4e7ed; }
.dot.reserved { background: #fdf6ec; border: 1px solid #E6A23C; }
.dot.selected { background: #d9ecff; border: 1px solid #409EFF; }
</style>
