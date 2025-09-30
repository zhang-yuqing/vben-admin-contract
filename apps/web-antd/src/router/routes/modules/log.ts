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
    name: 'sys-log-manage',
    path: '/sys-log-manage',
    redirect: '/login-manage',
    children: [ 
      {
        name: 'login-manage',
        path: '/login-manage',
        component: () => import('#/views/sysLogManage/loginLog/index.vue'),
        meta: {
          icon: 'lucide:area-chart',
          title: $t('page.noticeMenu.loginLog'),
        },
      },
      {
        name: 'opt-manage',
        path: '/opt-manage',
        component: () => import('#/views/sysLogManage/operationLog/index.vue'),
        meta: {
          icon: 'lucide:area-chart',
          title: $t('page.noticeMenu.operationLog'),
        },
      },
    ],
  },
];


export default routes;
