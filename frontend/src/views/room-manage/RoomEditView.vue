<template>
  <div class="room-edit-view">
    <el-page-header @back="handleBack">
      <template #content>
        <span class="page-title">{{ isEdit ? '编辑会议室' : '新建会议室' }}</span>
      </template>
    </el-page-header>

    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="120px"
      style="max-width: 800px; margin-top: 20px"
      v-loading="loading"
    >
      <el-form-item label="会议室名称" prop="name">
        <el-input v-model="formData.name" placeholder="请输入会议室名称" maxlength="100" show-word-limit />
      </el-form-item>

      <el-form-item label="楼层" prop="floor">
        <el-input v-model="formData.floor" placeholder="请输入楼层，如：3楼" maxlength="50" show-word-limit />
      </el-form-item>

      <el-form-item label="区域" prop="area">
        <el-input v-model="formData.area" placeholder="请输入区域，如：A区" maxlength="50" show-word-limit />
      </el-form-item>

      <el-form-item label="容量" prop="capacity">
        <el-input-number v-model="formData.capacity" :min="1" :max="1000" placeholder="请输入容量" />
        <span style="margin-left: 8px; color: #999">人</span>
      </el-form-item>

      <el-form-item label="面积">
        <el-input-number v-model="formData.size" :min="0" :precision="2" placeholder="请输入面积（可选）" />
        <span style="margin-left: 8px; color: #999">平方米</span>
      </el-form-item>

      <el-form-item label="图片">
        <el-input v-model="formData.image" placeholder="请输入图片地址（可选）" />
      </el-form-item>

      <el-form-item label="描述">
        <el-input
          v-model="formData.description"
          type="textarea"
          :rows="3"
          placeholder="请输入会议室描述（可选）"
          maxlength="500"
          show-word-limit
        />
      </el-form-item>

      <el-form-item label="状态">
        <el-radio-group v-model="formData.status">
          <el-radio value="AVAILABLE">可用</el-radio>
          <el-radio value="MAINTENANCE">维护中</el-radio>
          <el-radio value="DISABLED">已停用</el-radio>
        </el-radio-group>
      </el-form-item>

      <el-form-item label="可用时间">
        <el-time-select
          v-model="formData.availableStart"
          placeholder="开始时间"
          :max-time="formData.availableEnd"
          start="06:00"
          step="00:30"
          end="23:00"
        />
        <span style="margin: 0 8px">至</span>
        <el-time-select
          v-model="formData.availableEnd"
          placeholder="结束时间"
          :min-time="formData.availableStart"
          start="06:00"
          step="00:30"
          end="23:00"
        />
      </el-form-item>

      <!-- 设施配置 -->
      <el-form-item label="设施配置">
        <div class="facilities-section">
          <div v-for="(facility, index) in formData.facilities" :key="index" class="facility-item">
            <el-select v-model="facility.facilityType" placeholder="选择设施类型" style="width: 200px">
              <el-option
                v-for="(label, value) in facilityTypeLabels"
                :key="value"
                :label="label"
                :value="value"
              />
            </el-select>
            <el-input-number v-model="facility.count" :min="1" :max="10" style="width: 120px; margin-left: 8px" />
            <el-input
              v-model="facility.remark"
              placeholder="备注（可选）"
              style="width: 200px; margin-left: 8px"
              maxlength="200"
            />
            <el-button type="danger" link @click="removeFacility(index)" style="margin-left: 8px">
              <el-icon><Delete /></el-icon>
              删除
            </el-button>
          </div>

          <el-button type="primary" link @click="addFacility">
            <el-icon><Plus /></el-icon>
            添加设施
          </el-button>
        </div>
      </el-form-item>

      <el-form-item>
        <el-button type="primary" @click="handleSubmit" :loading="submitting">
          {{ isEdit ? '保存' : '创建' }}
        </el-button>
        <el-button @click="handleBack">取消</el-button>
      </el-form-item>
    </el-form>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { ElMessage, type FormInstance, type FormRules } from 'element-plus';
import { Delete, Plus } from '@element-plus/icons-vue';
import {
  getRoomByIdApi,
  createRoomApi,
  updateRoomApi,
  facilityTypeLabels,
  FacilityType,
  RoomStatus,
  type CreateRoomParams,
  type CreateFacilityParams,
} from '@/api/room';

const router = useRouter();
const route = useRoute();

// 判断是编辑还是创建
const roomId = computed(() => route.params.id as string | undefined);
const isEdit = computed(() => !!roomId.value);

// 表单数据
const formData = ref<CreateRoomParams>({
  name: '',
  floor: '',
  area: '',
  capacity: 10,
  status: RoomStatus.AVAILABLE,
  availableStart: '09:00',
  availableEnd: '21:00',
  facilities: [],
});

// 表单校验规则
const formRules: FormRules = {
  name: [{ required: true, message: '请输入会议室名称', trigger: 'blur' }],
  floor: [{ required: true, message: '请输入楼层', trigger: 'blur' }],
  area: [{ required: true, message: '请输入区域', trigger: 'blur' }],
  capacity: [{ required: true, message: '请输入容量', trigger: 'change' }],
};

const formRef = ref<FormInstance>();
const loading = ref(false);
const submitting = ref(false);

// 加载会议室详情（编辑模式）
async function loadRoomDetail() {
  if (!roomId.value) return;

  loading.value = true;
  try {
    const res = await getRoomByIdApi(roomId.value);
    const room = res.data;
    formData.value = {
      name: room.name,
      floor: room.floor,
      area: room.area,
      capacity: room.capacity,
      size: room.size,
      image: room.image,
      description: room.description,
      status: room.status as RoomStatus,
      availableStart: room.availableStart,
      availableEnd: room.availableEnd,
      facilities: room.facilities?.map((f) => ({
        facilityType: f.facilityType as FacilityType,
        count: f.count,
        remark: f.remark,
      })) || [],
    };
  } catch {
    // 错误已由 request 拦截器处理
  } finally {
    loading.value = false;
  }
}

// 添加设施
function addFacility() {
  formData.value.facilities?.push({
    facilityType: FacilityType.PROJECTOR,
    count: 1,
    remark: '',
  });
}

// 删除设施
function removeFacility(index: number) {
  formData.value.facilities?.splice(index, 1);
}

// 提交表单
async function handleSubmit() {
  const valid = await formRef.value?.validate();
  if (!valid) return;

  submitting.value = true;
  try {
    if (isEdit.value) {
      await updateRoomApi(roomId.value!, {
        name: formData.value.name,
        floor: formData.value.floor,
        area: formData.value.area,
        capacity: formData.value.capacity,
        size: formData.value.size,
        image: formData.value.image,
        description: formData.value.description,
        status: formData.value.status,
        availableStart: formData.value.availableStart,
        availableEnd: formData.value.availableEnd,
      });
      ElMessage.success('更新成功');
    } else {
      await createRoomApi(formData.value);
      ElMessage.success('创建成功');
    }
    router.push('/room-manage');
  } catch {
    // 错误已由 request 拦截器处理
  } finally {
    submitting.value = false;
  }
}

// 返回列表
function handleBack() {
  router.push('/room-manage');
}

// 初始化
onMounted(() => {
  if (isEdit.value) {
    loadRoomDetail();
  }
});
</script>

<style scoped>
.room-edit-view {
  padding: 20px;
}

.page-title {
  font-size: 18px;
  font-weight: 600;
}

.facilities-section {
  width: 100%;
}

.facility-item {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
}
</style>