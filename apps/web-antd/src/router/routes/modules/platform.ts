import type { RouteRecordRaw } from 'vue-router';

import { useAccessStore } from '@vben/stores';
import { $t } from '#/locales';

const routes: RouteRecordRaw[] = [
  {
    meta: {
      icon: 'lucide:layout-dashboard',
      order: -1,
      title: $t('page.system.title'),
    },
    name: 'platform-manage',
    path: '/platform-manage',
    redirect: '/tenant-manage',
    children: [
      {
        name: 'tenant-manage',
        path: '/tenant-manage',
        component: () => import('#/views/platformManage/tenantManage/index.vue'),
        meta: {
          icon: 'lucide:area-chart',
          title: $t('page.platformManage.tenant'),
        },
      },
      {
        name: 'app-manage',
        path: '/app-manage',
        component: () => import('#/views/platformManage/appManage/index.vue'),
        meta: {
          icon: 'lucide:area-chart',
          title: $t('page.platformManage.app'),
        },
      },
      {
        name: 'module-manage',
        path: '/module-manage',
        component: () => import('#/views/platformManage/moduleManage/index.vue'),
        meta: {
          icon: 'lucide:area-chart',
          title: $t('page.platformManage.module'),
        },
      },
      {
        name: 'auth-manage',
        path: '/auth-manage',
        component: () => import('#/views/platformManage/authManage/index.vue'),
        meta: {
          icon: 'lucide:area-chart',
          title: $t('page.platformauthManage.title'),
        },
      },
      {
        name: 'notice-configuration',
        path: '/notice-configuration',
        component: () => import('#/views/platformManage/noticeConfiguration/index.vue'),
        meta: {
          icon: 'lucide:area-chart',
          title: $t('page.platformManage.notice'),
        },
      },
      {
        name: 'language-manage',
        path: '/language-manage',
        component: () => import('#/views/platformManage/languageManage/index.vue'),
        meta: {
          icon: 'lucide:area-chart',
          title: $t('page.platformManage.language'),
        },
      },
    ],
  },
];


export default routes;
