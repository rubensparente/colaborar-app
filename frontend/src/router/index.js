import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '../store/auth';
import Login from '../views/Login.vue';
import Feed from '../views/Feed.vue';
import Profile from '../views/Profile.vue';
import Chat from '../views/Chat.vue';
import AdminDashboard from '../views/admin/AdminDashboard.vue';
import UsersManagement from '../views/admin/UsersManagement.vue';
import UnitsManagement from '../views/admin/UnitsManagement.vue';
import ModerationQueue from '../views/admin/ModerationQueue.vue';
import AdminLogs from '../views/admin/AdminLogs.vue';

const routes = [
  { path: '/login', component: Login },
  { path: '/', component: Feed, meta: { auth: true } },
  { path: '/profile/:id', component: Profile, meta: { auth: true } },
  { path: '/chat/:id?', component: Chat, meta: { auth: true } },
  { path: '/admin', component: AdminDashboard, meta: { auth: true, admin: true } },
  { path: '/admin/users', component: UsersManagement, meta: { auth: true, admin: true } },
  { path: '/admin/units', component: UnitsManagement, meta: { auth: true, admin: true } },
  { path: '/admin/moderation', component: ModerationQueue, meta: { auth: true, admin: true } },
  { path: '/admin/logs', component: AdminLogs, meta: { auth: true, admin: true } }
];

export const router = createRouter({ history: createWebHistory(), routes });

router.beforeEach((to) => {
  const auth = useAuthStore();
  if (to.meta.auth && !auth.isLogged) return '/login';
  if (to.meta.admin && !auth.isAdmin) return '/';
});
