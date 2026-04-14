<template>
  <div class="room-browse-view">
    <!-- 筛选区域 -->
    <RoomFilter v-model="filterParams" @search="handleSearch" />

    <!-- 状态统计栏 -->
    <div class="status-stats">
      <div class="stat-card free">
        <div class="stat-count">{{ statusStats.free }}</div>
        <div class="stat-label">空闲</div>
      </div>
      <div class="stat-card reserved">
        <div class="stat-count">{{ statusStats.reserved }}</div>
        <div class="stat-label">已预约</div>
      </div>
      <div class="stat-card in-use">
        <div class="stat-count">{{ statusStats.inUse }}</div>
        <div class="stat-label">使用中</div>
      </div>
      <div class="stat-card unavailable">
        <div class="stat-count">{{ statusStats.unavailable }}</div>
        <div class="stat-label">不可用</div>
      </div>
    </div>

    <!-- 会议室卡片网格 -->
    <div class="room-grid" v-loading="loading">
      <div v-if="rooms.length === 0 && !loading" class="empty-state">
        <el-empty description="暂无会议室" />
      </div>
      <RoomCard
        v-for="room in rooms"
        :key="room.id"
        :room="room"
      />
    </div>

    <!-- 分页 -->
    <div class="pagination-wrapper" v-if="total > 0">
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :page-sizes="[10, 20, 50]"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handlePageChange"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import RoomFilter from './components/RoomFilter.vue';
import RoomCard from './components/RoomCard.vue';
import { browseRoomsApi, BrowseQueryParams, StatusStats, RoomWithStatus } from '@/api/room';

const loading = ref(false);
const rooms = ref<RoomWithStatus[]>([]);
const total = ref(0);
const currentPage = ref(1);
const pageSize = ref(10);

const filterParams = reactive<BrowseQueryParams>({});

const statusStats = reactive<StatusStats>({
  free: 0,
  reserved: 0,
  inUse: 0,
  unavailable: 0,
});

// 加载会议室列表
async function loadRooms() {
  loading.value = true;
  try {
    const params: BrowseQueryParams = {
      ...filterParams,
      page: currentPage.value,
      pageSize: pageSize.value,
    };
    const res = await browseRoomsApi(params);
    rooms.value = res.data.list;
    total.value = res.data.total;
    Object.assign(statusStats, res.data.statusStats);
  } catch (error) {
    console.error('加载会议室列表失败', error);
  } finally {
    loading.value = false;
  }
}

// 搜索
function handleSearch() {
  currentPage.value = 1;
  loadRooms();
}

// 分页大小变化
function handleSizeChange(size: number) {
  pageSize.value = size;
  currentPage.value = 1;
  loadRooms();
}

// 页码变化
function handlePageChange(page: number) {
  currentPage.value = page;
  loadRooms();
}

// 初始化
onMounted(() => {
  loadRooms();
});
</script>

<style scoped>
.room-browse-view {
  padding: 0;
}

.status-stats {
  display: flex;
  gap: 16px;
  margin-bottom: 16px;
}

.stat-card {
  flex: 1;
  background: #fff;
  border-radius: 8px;
  padding: 16px;
  text-align: center;
  border: 1px solid #e4e7ed;
}

.stat-card.free {
  border-left: 4px solid #67C23A;
}

.stat-card.reserved {
  border-left: 4px solid #E6A23C;
}

.stat-card.in-use {
  border-left: 4px solid #409EFF;
}

.stat-card.unavailable {
  border-left: 4px solid #909399;
}

.stat-count {
  font-size: 24px;
  font-weight: 600;
  color: #303133;
}

.stat-label {
  font-size: 13px;
  color: #909399;
  margin-top: 4px;
}

.room-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 16px;
}

@media (max-width: 1200px) {
  .room-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 900px) {
  .room-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 600px) {
  .room-grid {
    grid-template-columns: 1fr;
  }
}

.empty-state {
  grid-column: 1 / -1;
  padding: 40px;
  background: #fff;
  border-radius: 8px;
}

.pagination-wrapper {
  background: #fff;
  padding: 16px;
  border-radius: 4px;
  display: flex;
  justify-content: flex-end;
}
</style>