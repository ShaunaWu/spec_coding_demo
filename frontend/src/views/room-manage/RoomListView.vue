<template>
  <div class="room-list-view">
    <!-- 搜索和筛选区域 -->
    <div class="filter-section">
      <el-input
        v-model="keyword"
        placeholder="搜索会议室名称"
        clearable
        style="width: 200px"
        @keyup.enter="handleSearch"
      >
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>

      <el-select v-model="filterFloor" placeholder="选择楼层" clearable style="width: 150px">
        <el-option v-for="floor in floors" :key="floor" :label="floor" :value="floor" />
      </el-select>

      <el-select v-model="filterStatus" placeholder="选择状态" clearable style="width: 150px">
        <el-option
          v-for="(label, value) in roomStatusLabels"
          :key="value"
          :label="label"
          :value="value"
        />
      </el-select>

      <el-button type="primary" @click="handleSearch">
        <el-icon><Search /></el-icon>
        搜索
      </el-button>

      <el-button @click="handleReset">
        <el-icon><Refresh /></el-icon>
        重置
      </el-button>

      <el-button type="primary" @click="handleCreate">
        <el-icon><Plus /></el-icon>
        新建会议室
      </el-button>
    </div>

    <!-- 会议室列表 -->
    <el-table :data="roomList" v-loading="loading" stripe style="width: 100%">
      <el-table-column prop="name" label="会议室名称" min-width="150" />
      <el-table-column prop="floor" label="楼层" width="100" />
      <el-table-column prop="area" label="区域" width="100" />
      <el-table-column prop="capacity" label="容量" width="80">
        <template #default="{ row }">
          {{ row.capacity }}人
        </template>
      </el-table-column>
      <el-table-column label="设施" min-width="200">
        <template #default="{ row }">
          <el-tag
            v-for="facility in row.facilities"
            :key="facility.id"
            size="small"
            style="margin-right: 4px"
          >
            {{ facilityTypeLabels[facility.facilityType] }} {{ facility.count > 1 ? `(${facility.count})` : '' }}
          </el-tag>
          <span v-if="!row.facilities?.length" style="color: #999">无设施</span>
        </template>
      </el-table-column>
      <el-table-column label="可用时间" width="120">
        <template #default="{ row }">
          {{ row.availableStart }} - {{ row.availableEnd }}
        </template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="getStatusType(row.status)">
            {{ roomStatusLabels[row.status] }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="200" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" link @click="handleView(row)">
            <el-icon><View /></el-icon>
            查看
          </el-button>
          <el-button type="primary" link @click="handleEdit(row)">
            <el-icon><Edit /></el-icon>
            编辑
          </el-button>
          <el-button type="danger" link @click="handleDelete(row)">
            <el-icon><Delete /></el-icon>
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <div class="pagination-section">
      <el-pagination
        v-model:current-page="page"
        v-model:page-size="pageSize"
        :page-sizes="[10, 20, 50, 100]"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handlePageChange"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { Search, Refresh, Plus, View, Edit, Delete } from '@element-plus/icons-vue';
import {
  getRoomsApi,
  deleteRoomApi,
  getFloorsApi,
  roomStatusLabels,
  facilityTypeLabels,
  type Room,
  RoomStatus,
} from '@/api/room';

const router = useRouter();

// 数据
const roomList = ref<Room[]>([]);
const floors = ref<string[]>([]);
const loading = ref(false);
const total = ref(0);
const page = ref(1);
const pageSize = ref(10);

// 筛选条件
const keyword = ref('');
const filterFloor = ref('');
const filterStatus = ref<RoomStatus | ''>('');

// 获取状态标签类型
const getStatusType = (status: RoomStatus): string => {
  const types: Record<RoomStatus, string> = {
    [RoomStatus.AVAILABLE]: 'success',
    [RoomStatus.MAINTENANCE]: 'warning',
    [RoomStatus.DISABLED]: 'info',
  };
  return types[status] || 'info';
};

// 加载会议室列表
async function loadRooms() {
  loading.value = true;
  try {
    const res = await getRoomsApi({
      page: page.value,
      pageSize: pageSize.value,
      keyword: keyword.value || undefined,
      floor: filterFloor.value || undefined,
      status: filterStatus.value || undefined,
    });
    roomList.value = res.data.list;
    total.value = res.data.total;
  } catch {
    // 错误已由 request 拦截器处理
  } finally {
    loading.value = false;
  }
}

// 加载楼层列表
async function loadFloors() {
  try {
    const res = await getFloorsApi();
    floors.value = res.data;
  } catch {
    // 错误已由 request 拦截器处理
  }
}

// 搜索
function handleSearch() {
  page.value = 1;
  loadRooms();
}

// 重置筛选
function handleReset() {
  keyword.value = '';
  filterFloor.value = '';
  filterStatus.value = '';
  page.value = 1;
  loadRooms();
}

// 创建会议室
function handleCreate() {
  router.push('/room-manage/create');
}

// 查看详情
function handleView(row: Room) {
  router.push(`/room-manage/detail/${row.id}`);
}

// 编辑会议室
function handleEdit(row: Room) {
  router.push(`/room-manage/edit/${row.id}`);
}

// 删除会议室
async function handleDelete(row: Room) {
  try {
    await ElMessageBox.confirm(`确定要删除会议室"${row.name}"吗？`, '删除确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    });

    await deleteRoomApi(row.id);
    ElMessage.success('删除成功');
    loadRooms();
  } catch {
    // 用户取消或请求失败
  }
}

// 分页变化
function handleSizeChange() {
  page.value = 1;
  loadRooms();
}

function handlePageChange() {
  loadRooms();
}

// 初始化
onMounted(() => {
  loadRooms();
  loadFloors();
});
</script>

<style scoped>
.room-list-view {
  padding: 20px;
}

.filter-section {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.pagination-section {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>