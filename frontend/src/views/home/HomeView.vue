<template>
  <div class="home-container">
    <h2>欢迎回来，{{ userStore.userInfo?.name || '用户' }}！</h2>
    <p>
      会议室预约系统帮助您高效管理会议室资源，提升会议效率。
      请通过左侧菜单导航至对应功能模块。
    </p>

    <el-row :gutter="20" style="max-width: 800px; margin: 40px auto 0">
      <el-col :span="8">
        <el-card shadow="hover">
          <template #header>
            <div style="text-align: center">
              <el-icon size="32" color="#409eff"><OfficeBuilding /></el-icon>
            </div>
          </template>
          <div style="text-align: center">
            <div style="font-size: 24px; font-weight: 600; color: #409eff">3</div>
            <div style="font-size: 14px; color: #909399; margin-top: 4px">可用会议室</div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card shadow="hover">
          <template #header>
            <div style="text-align: center">
              <el-icon size="32" color="#67c23a"><Calendar /></el-icon>
            </div>
          </template>
          <div style="text-align: center">
            <div style="font-size: 24px; font-weight: 600; color: #67c23a">0</div>
            <div style="font-size: 14px; color: #909399; margin-top: 4px">今日会议</div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card shadow="hover">
          <template #header>
            <div style="text-align: center">
              <el-icon size="32" color="#e6a23c"><Bell /></el-icon>
            </div>
          </template>
          <div style="text-align: center">
            <div style="font-size: 24px; font-weight: 600; color: #e6a23c">0</div>
            <div style="font-size: 14px; color: #909399; margin-top: 4px">未读通知</div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { useUserStore } from '@/stores/user';
import { OfficeBuilding, Calendar, Bell } from '@element-plus/icons-vue';

const userStore = useUserStore();
</script>
