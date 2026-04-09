<template>
  <div class="main-layout">
    <!-- 左侧边栏 -->
    <div class="main-sidebar">
      <div class="logo">
        <el-icon size="24" color="#fff"><OfficeBuilding /></el-icon>
        <span>会议室预约</span>
      </div>

      <el-menu
        :default-active="activeMenu"
        background-color="#304156"
        text-color="#bfcbd9"
        active-text-color="#409eff"
        router
      >
        <el-menu-item index="/home">
          <el-icon><HomeFilled /></el-icon>
          <span>首页概览</span>
        </el-menu-item>

        <el-menu-item index="/rooms" disabled>
          <el-icon><OfficeBuilding /></el-icon>
          <span>会议室浏览</span>
        </el-menu-item>

        <el-menu-item index="/my-meetings" disabled>
          <el-icon><Calendar /></el-icon>
          <span>我的会议</span>
        </el-menu-item>

        <el-menu-item v-if="isAdmin" index="/room-manage" disabled>
          <el-icon><Setting /></el-icon>
          <span>会议室管理</span>
        </el-menu-item>

        <el-menu-item v-if="isAdmin" index="/reports" disabled>
          <el-icon><DataAnalysis /></el-icon>
          <span>数据报表</span>
        </el-menu-item>
      </el-menu>
    </div>

    <!-- 右侧内容 -->
    <div style="flex: 1; display: flex; flex-direction: column">
      <!-- 顶部导航栏 -->
      <div class="main-header">
        <div style="font-size: 16px; font-weight: 600; color: #303133">
          会议室预约系统
        </div>

        <el-dropdown @command="handleCommand">
          <div style="display: flex; align-items: center; cursor: pointer">
            <el-avatar :size="32" style="background: #409eff">
              {{ userStore.userInfo?.name?.charAt(0) || 'U' }}
            </el-avatar>
            <span style="margin-left: 8px; font-size: 14px; color: #303133">
              {{ userStore.userInfo?.name || '用户' }}
            </span>
            <el-icon style="margin-left: 4px"><ArrowDown /></el-icon>
          </div>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item disabled>个人信息</el-dropdown-item>
              <el-dropdown-item divided command="logout">退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>

      <!-- 内容区 -->
      <div class="main-content">
        <router-view />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { useUserStore } from '@/stores/user';
import { HomeFilled, OfficeBuilding, Calendar, Setting, DataAnalysis, ArrowDown } from '@element-plus/icons-vue';

const route = useRoute();
const userStore = useUserStore();

const activeMenu = computed(() => route.path);
const isAdmin = computed(() => userStore.userInfo?.role === 'ADMIN');

onMounted(async () => {
  if (!userStore.userInfo) {
    try {
      await userStore.fetchUserInfo();
    } catch {
      // 获取用户信息失败，由路由守卫处理跳转
    }
  }
});

function handleCommand(command: string) {
  if (command === 'logout') {
    userStore.logout();
  }
}
</script>
