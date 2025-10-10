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
    name: 'loan-manage',
    path: '/loan-manage',
    redirect: '/statistics-info',
    children: [ 
      {
        name: 'statistics-info',
        path: '/statistics-info',
        component: () => import('#/views/loanManage/statisticsInfo/index.vue'),
        meta: {
          icon: 'lucide:area-chart',
          title: $t('page.loanManage.statistics'),
        },
      },
      {
        name: 'loan-user-manage',
        path: '/loan-user-manage',
        component: () => import('#/views/loanManage/userManage/index.vue'),
        meta: {
          icon: 'lucide:area-chart',
          title: $t('page.loanManage.userManage'),
        },
      },
      {
        name: 'loan-config',
        path: '/loan-config',
        component: () => import('#/views/loanManage/loanConfig/index.vue'),
        meta: {
          icon: 'lucide:area-chart',
          title: $t('page.loanManage.loanConfig'),
        },
      },
      {
        name: 'text-manage',
        path: '/text-manage',
        component: () => import('#/views/loanManage/textMassage/index.vue'),
        meta: {
          icon: 'lucide:area-chart',
          title: $t('page.loanManage.textMassage'),
        },
      },
    ],
  },
];


export default routes;
