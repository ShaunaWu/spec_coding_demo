<template>
  <div class="reservation-form">
    <el-form ref="formRef" :model="form" :rules="rules" label-width="100px" label-position="top">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="会议主题" prop="title">
            <el-input v-model="form.title" placeholder="请输入会议主题" maxlength="100" show-word-limit />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="参会人数" prop="expectedAttendees">
            <el-input-number
              v-model="form.expectedAttendees"
              :min="1"
              :max="roomCapacity"
              controls-position="right"
              style="width: 100%"
            />
            <div class="capacity-hint">会议室容量: {{ roomCapacity }} 人</div>
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item label="参会人员">
            <el-input
              v-model="form.attendees"
              placeholder="可选，多个人员用逗号分隔"
              maxlength="500"
              show-word-limit
            />
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item label="会议描述">
            <el-input
              v-model="form.description"
              type="textarea"
              placeholder="可选，请输入会议描述"
              :rows="3"
              maxlength="500"
              show-word-limit
            />
          </el-form-item>
        </el-col>
      </el-row>

      <!-- 已选时间段展示 -->
      <div class="selected-time-info" v-if="timeRange && timeRange.start">
        <el-descriptions title="已选时间段" :column="2" border size="small">
          <el-descriptions-item label="日期">{{ selectedDate }}</el-descriptions-item>
          <el-descriptions-item label="时间">{{ timeRange.start }} - {{ timeRange.end }}</el-descriptions-item>
        </el-descriptions>
      </div>

      <!-- 规则提示 -->
      <div class="rule-tips">
        <el-alert type="info" show-icon :closable="false">
          <template #title>
            <div style="font-size: 12px; line-height: 1.8">
              <div>单次预约最长 4 小时 | 每日最多预约 5 次</div>
              <div>可预约未来 30 天内的会议 | 参会人数不能超过会议室容量</div>
            </div>
          </template>
        </el-alert>
      </div>
    </el-form>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';
import type { FormInstance, FormRules } from 'element-plus';

const props = defineProps<{
  roomCapacity: number;
  roomId: string;
  selectedDate: string;
  timeRange?: { start: string; end: string; startTimeISO: string; endTimeISO: string } | null;
}>();

const emit = defineEmits<{ (e: 'submit', form: any): void }>();

const formRef = ref<FormInstance>();

const form = reactive({
  title: '',
  expectedAttendees: 2,
  attendees: '',
  description: '',
});

const rules: FormRules = {
  title: [
    { required: true, message: '请输入会议主题', trigger: 'blur' },
    { min: 1, max: 100, message: '主题长度在1到100个字符之间', trigger: 'blur' },
  ],
  expectedAttendees: [
    { required: true, message: '请输入参会人数', trigger: 'blur' },
  ],
};

async function validateAndSubmit() {
  if (!props.timeRange || !props.timeRange.start) {
    return { valid: false, message: '请先选择时间段' };
  }
  if (!formRef.value) return { valid: false };

  try {
    await formRef.value.validate();
    const submitData = {
      roomId: props.roomId,
      title: form.title,
      expectedAttendees: form.expectedAttendees,
      attendees: form.attendees || undefined,
      description: form.description || undefined,
      startTime: props.timeRange.startTimeISO,
      endTime: props.timeRange.endTimeISO,
    };
    emit('submit', submitData);
    return { valid: true };
  } catch (error) {
    return { valid: false, message: '请完善表单信息' };
  }
}

defineExpose({ validateAndSubmit });
</script>

<style scoped>
.reservation-form {
  background: #fff;
  border-radius: 8px;
  padding: 24px;
}
.capacity-hint { font-size: 12px; color: #909399; margin-top: 4px; }
.selected-time-info { margin-bottom: 16px; }
.rule-tips { margin-top: 8px; }
</style>
