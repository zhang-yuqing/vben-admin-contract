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
    name: 'inform',
    path: '/inform',
    redirect: '/news-manage',
    children: [ 
      {
        name: 'news-manage',
        path: '/news-manage',
        component: () => import('#/views/noticeManagement/messageConfig/index.vue'),
        meta: {
          icon: 'lucide:area-chart',
          title: $t('page.noticeManagement.messageConfig'),
        },
      },
      {
        name: 'notice-manage',
        path: '/notice-manage',
        component: () => import('#/views/noticeManagement/passageConfig/index.vue'),
        meta: {
          icon: 'lucide:area-chart',
          title: $t('page.noticeManagement.passageConfig'),
        },
      },
      {
        name: 'template-manage',
        path: '/template-manage',
        component: () => import('#/views/noticeManagement/moduleConfig/index.vue'),
        meta: {
          icon: 'lucide:area-chart',
          title: $t('page.noticeManagement.moduleConfig'),
        },
      },
      {
        name: 'send-manage',
        path: '/send-manage',
        component: () => import('#/views/noticeManagement/inStateMassage/index.vue'),
        meta: {
          icon: 'lucide:area-chart',
          title: $t('page.noticeManagement.inStateMassage'),
        },
      },
    ],
  },
];


export default routes;
