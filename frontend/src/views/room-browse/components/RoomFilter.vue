<template>
  <div class="room-filter">
    <el-form :model="filterForm" inline class="filter-form">
      <!-- 搜索框 -->
      <el-form-item>
        <el-input
          v-model="filterForm.keyword"
          placeholder="搜索会议室名称"
          clearable
          style="width: 200px"
          @clear="handleSearch"
          @keyup.enter="handleSearch"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
      </el-form-item>

      <!-- 楼层选择 -->
      <el-form-item>
        <el-select
          v-model="filterForm.floor"
          placeholder="选择楼层"
          clearable
          style="width: 120px"
          @change="handleSearch"
        >
          <el-option v-for="floor in floors" :key="floor" :label="floor" :value="floor" />
        </el-select>
      </el-form-item>

      <!-- 容量范围 -->
      <el-form-item>
        <el-select
          v-model="filterForm.capacityRange"
          placeholder="容量范围"
          clearable
          style="width: 140px"
          @change="handleCapacityChange"
        >
          <el-option label="1-5人" value="1-5" />
          <el-option label="6-10人" value="6-10" />
          <el-option label="11-20人" value="11-20" />
          <el-option label="20人以上" value="21-100" />
        </el-select>
      </el-form-item>

      <!-- 设施类型 -->
      <el-form-item>
        <el-select
          v-model="filterForm.facilityTypes"
          placeholder="设施类型"
          multiple
          collapse-tags
          collapse-tags-tooltip
          clearable
          style="width: 180px"
          @change="handleSearch"
        >
          <el-option
            v-for="type in facilityTypes"
            :key="type"
            :label="facilityTypeLabels[type as FacilityType] || type"
            :value="type"
          />
        </el-select>
      </el-form-item>

      <!-- 搜索按钮 -->
      <el-form-item>
        <el-button type="primary" @click="handleSearch">
          <el-icon><Search /></el-icon>
          搜索
        </el-button>
        <el-button @click="handleReset">
          <el-icon><Refresh /></el-icon>
          重置
        </el-button>
      </el-form-item>
    </el-form>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue';
import { Search, Refresh } from '@element-plus/icons-vue';
import { FacilityType, facilityTypeLabels, getFloorsApi, getAvailableFacilityTypesApi } from '@/api/room';

interface FilterParams {
  keyword?: string;
  floor?: string;
  capacityMin?: number;
  capacityMax?: number;
  facilityTypes?: string;
}

const props = defineProps<{
  modelValue: FilterParams;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: FilterParams): void;
  (e: 'search'): void;
}>();

const filterForm = ref({
  keyword: props.modelValue.keyword || '',
  floor: props.modelValue.floor || '',
  capacityRange: '',
  facilityTypes: [] as string[],
});

const floors = ref<string[]>([]);
const facilityTypes = ref<string[]>([]);

// 加载楼层和设施类型
onMounted(async () => {
  try {
    const [floorsRes, typesRes] = await Promise.all([
      getFloorsApi(),
      getAvailableFacilityTypesApi(),
    ]);
    floors.value = floorsRes.data;
    facilityTypes.value = typesRes.data;
  } catch (error) {
    console.error('加载筛选选项失败', error);
  }
});

// 容量范围变化
function handleCapacityChange(value: string) {
  if (value) {
    const [min, max] = value.split('-').map(Number);
    filterForm.value.capacityRange = value;
    emit('update:modelValue', {
      ...props.modelValue,
      capacityMin: min,
      capacityMax: max,
    });
  } else {
    emit('update:modelValue', {
      ...props.modelValue,
      capacityMin: undefined,
      capacityMax: undefined,
    });
  }
  emit('search');
}

// 搜索
function handleSearch() {
  const params: FilterParams = {
    keyword: filterForm.value.keyword || undefined,
    floor: filterForm.value.floor || undefined,
    facilityTypes: filterForm.value.facilityTypes.length > 0 
      ? filterForm.value.facilityTypes.join(',') 
      : undefined,
  };

  // 添加容量范围
  if (filterForm.value.capacityRange) {
    const [min, max] = filterForm.value.capacityRange.split('-').map(Number);
    params.capacityMin = min;
    params.capacityMax = max;
  }

  emit('update:modelValue', params);
  emit('search');
}

// 重置
function handleReset() {
  filterForm.value = {
    keyword: '',
    floor: '',
    capacityRange: '',
    facilityTypes: [],
  };
  emit('update:modelValue', {});
  emit('search');
}

// 监听外部变化
watch(
  () => props.modelValue,
  (newVal) => {
    filterForm.value.keyword = newVal.keyword || '';
    filterForm.value.floor = newVal.floor || '';
    if (newVal.capacityMin && newVal.capacityMax) {
      filterForm.value.capacityRange = `${newVal.capacityMin}-${newVal.capacityMax}`;
    }
    if (newVal.facilityTypes) {
      filterForm.value.facilityTypes = newVal.facilityTypes.split(',');
    }
  },
  { deep: true }
);
</script>

<style scoped>
.room-filter {
  background: #fff;
  padding: 16px;
  border-radius: 4px;
  margin-bottom: 16px;
}

.filter-form {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.filter-form .el-form-item {
  margin-bottom: 0;
  margin-right: 8px;
}
</style>