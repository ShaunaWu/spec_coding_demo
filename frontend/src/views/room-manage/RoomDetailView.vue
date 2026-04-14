<template>
  <div class="room-detail-view">
    <el-page-header @back="handleBack">
      <template #content>
        <span class="page-title">会议室详情</span>
      </template>
      <template #extra>
        <el-button type="primary" @click="handleEdit">
          <el-icon><Edit /></el-icon>
          编辑
        </el-button>
        <el-button type="danger" @click="handleDelete">
          <el-icon><Delete /></el-icon>
          删除
        </el-button>
      </template>
    </el-page-header>

    <el-descriptions
      v-if="room"
      :column="2"
      border
      style="max-width: 800px; margin-top: 20px"
      v-loading="loading"
    >
      <el-descriptions-item label="会议室名称">
        {{ room.name }}
      </el-descriptions-item>
      <el-descriptions-item label="状态">
        <el-tag :type="getStatusType(room.status)">
          {{ roomStatusLabels[room.status] }}
        </el-tag>
      </el-descriptions-item>
      <el-descriptions-item label="楼层">
        {{ room.floor }}
      </el-descriptions-item>
      <el-descriptions-item label="区域">
        {{ room.area }}
      </el-descriptions-item>
      <el-descriptions-item label="容量">
        {{ room.capacity }} 人
      </el-descriptions-item>
      <el-descriptions-item label="面积">
        {{ room.size ? `${room.size} 平方米` : '未设置' }}
      </el-descriptions-item>
      <el-descriptions-item label="可用时间">
        {{ room.availableStart }} - {{ room.availableEnd }}
      </el-descriptions-item>
      <el-descriptions-item label="创建时间">
        {{ formatDate(room.createdAt) }}
      </el-descriptions-item>
      <el-descriptions-item label="描述" :span="2">
        {{ room.description || '无' }}
      </el-descriptions-item>
      <el-descriptions-item label="图片" :span="2">
        <el-image
          v-if="room.image"
          :src="room.image"
          :preview-src-list="[room.image]"
          fit="cover"
          style="width: 200px; height: 150px"
        />
        <span v-else style="color: #999">无图片</span>
      </el-descriptions-item>
    </el-descriptions>

    <!-- 设施列表 -->
    <div v-if="room" class="facilities-section" style="margin-top: 20px">
      <h3 style="margin-bottom: 12px">配套设施</h3>
      <el-table :data="room.facilities" stripe style="width: 100%">
        <el-table-column label="设施类型" min-width="150">
          <template #default="{ row }">
            {{ facilityTypeLabels[row.facilityType] }}
          </template>
        </el-table-column>
        <el-table-column prop="count" label="数量" width="100" />
        <el-table-column prop="remark" label="备注" min-width="200">
          <template #default="{ row }">
            {{ row.remark || '无' }}
          </template>
        </el-table-column>
      </el-table>
      <el-empty v-if="!room.facilities?.length" description="暂无设施配置" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { Edit, Delete } from '@element-plus/icons-vue';
import {
  getRoomByIdApi,
  deleteRoomApi,
  roomStatusLabels,
  facilityTypeLabels,
  type Room,
  RoomStatus,
} from '@/api/room';

const router = useRouter();
const route = useRoute();

const room = ref<Room | null>(null);
const loading = ref(false);

// 获取状态标签类型
const getStatusType = (status: RoomStatus): string => {
  const types: Record<RoomStatus, string> = {
    [RoomStatus.AVAILABLE]: 'success',
    [RoomStatus.MAINTENANCE]: 'warning',
    [RoomStatus.DISABLED]: 'info',
  };
  return types[status] || 'info';
};

// 格式化日期
const formatDate = (dateStr: string): string => {
  return new Date(dateStr).toLocaleString('zh-CN');
};

// 加载会议室详情
async function loadRoomDetail() {
  const roomId = route.params.id as string;
  loading.value = true;
  try {
    const res = await getRoomByIdApi(roomId);
    room.value = res.data;
  } catch {
    // 错误已由 request 拦截器处理
  } finally {
    loading.value = false;
  }
}

// 编辑
function handleEdit() {
  router.push(`/room-manage/edit/${room.value?.id}`);
}

// 删除
async function handleDelete() {
  try {
    await ElMessageBox.confirm(`确定要删除会议室"${room.value?.name}"吗？`, '删除确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    });

    await deleteRoomApi(room.value!.id);
    ElMessage.success('删除成功');
    router.push('/room-manage');
  } catch {
    // 用户取消或请求失败
  }
}

// 返回列表
function handleBack() {
  router.push('/room-manage');
}

// 初始化
onMounted(() => {
  loadRoomDetail();
});
</script>

<style scoped>
.room-detail-view {
  padding: 20px;
}

.page-title {
  font-size: 18px;
  font-weight: 600;
}

.facilities-section {
  max-width: 800px;
}
</style>