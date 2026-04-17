import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';
import { isAuthenticated } from '@/utils/auth';

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/LoginView.vue'),
    meta: { requiresAuth: false },
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/register/RegisterView.vue'),
    meta: { requiresAuth: false },
  },
  {
    path: '/',
    name: 'MainLayout',
    component: () => import('@/views/layout/MainLayout.vue'),
    meta: { requiresAuth: true },
    redirect: '/home',
    children: [
      {
        path: 'home',
        name: 'Home',
        component: () => import('@/views/home/HomeView.vue'),
        meta: { title: '首页' },
      },
      // 会议室浏览（所有用户）
      {
        path: 'rooms',
        name: 'RoomBrowse',
        component: () => import('@/views/room-browse/RoomBrowseView.vue'),
        meta: { title: '会议室浏览' },
      },
      {
        path: 'rooms/:id',
        name: 'RoomBrowseDetail',
        component: () => import('@/views/room-browse/RoomBrowseDetail.vue'),
        meta: { title: '会议室详情' },
      },
      // 预约功能
      {
        path: 'reservation/create',
        name: 'ReservationCreate',
        component: () => import('@/views/reservation/ReservationCreate.vue'),
        meta: { title: '预约会议室' },
      },
      {
        path: 'reservation/:id',
        name: 'ReservationDetail',
        component: () => import('@/views/reservation/ReservationDetail.vue'),
        meta: { title: '预约详情' },
      },

      // 会议室管理（管理员）
      {
        path: 'room-manage',
        name: 'RoomManage',
        component: () => import('@/views/room-manage/RoomListView.vue'),
        meta: { title: '会议室管理', requiresAdmin: true },
      },
      {
        path: 'room-manage/create',
        name: 'RoomCreate',
        component: () => import('@/views/room-manage/RoomEditView.vue'),
        meta: { title: '新建会议室', requiresAdmin: true },
      },
      {
        path: 'room-manage/edit/:id',
        name: 'RoomEdit',
        component: () => import('@/views/room-manage/RoomEditView.vue'),
        meta: { title: '编辑会议室', requiresAdmin: true },
      },
      {
        path: 'room-manage/detail/:id',
        name: 'RoomDetail',
        component: () => import('@/views/room-manage/RoomDetailView.vue'),
        meta: { title: '会议室详情', requiresAdmin: true },
      },
    ],
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

// 路由守卫
router.beforeEach((to, _from, next) => {
  const authenticated = isAuthenticated();

  if (to.meta.requiresAuth && !authenticated) {
    // 需要认证但未登录，跳转到登录页
    next({ name: 'Login', query: { redirect: to.fullPath } });
  } else if (!to.meta.requiresAuth && authenticated && (to.name === 'Login' || to.name === 'Register')) {
    // 已登录禁止访问登录/注册页
    next({ name: 'Home' });
  } else {
    next();
  }
});

export default router;
