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
    name: 'system-devops',
    path: '/system-devops',
    redirect: '/slot-manage',
    children: [ 
      {
        name: 'slot-manage',
        path: '/slot-manage',
        component: () => import('#/views/systemDevelopment/slotManage/index.vue'),
        meta: {
          icon: 'lucide:area-chart',
          title: $t('page.systemDevelopment.slot'),
        },
      },
      {
        name: 'dict',
        path: '/dict',
        component: () => import('#/views/systemDevelopment/dictManage/index.vue'),
        meta: {
          icon: 'lucide:area-chart',
          title: $t('page.systemDevelopment.dict'),
        },
      },
      {
        name: 'staticstics-config',
        path: '/staticstics-config',
        component: () => import('#/views/systemDevelopment/dataAnalysis/index.vue'),
        meta: {
          icon: 'lucide:area-chart',
          title: $t('page.systemDevelopment.data'),
        },
      },
      {
        name: 'task-manage',
        path: '/task-manage',
        component: () => import('#/views/systemDevelopment/taskManage/index.vue'),
        meta: {
          icon: 'lucide:area-chart',
          title: $t('page.systemDevelopment.task'),
        },
      },
    ],
  },
];


export default routes;
