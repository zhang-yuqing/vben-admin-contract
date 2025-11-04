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
    name: 'system-manage',
    path: '/system-manage',
    children: [
      // {
      //   name: 'system',
      //   path: '/system',
      //   component: () => import('#/views/systemManage/system/index.vue'),
      //   meta: {
      //     icon: 'lucide:area-chart',
      //     title: $t('page.dashboard.system'),
      //   },
      // },
      {
        name: 'user-manage',
        path: '/user-manage',
        component: () => import('#/views/systemManage/userManage/index.vue'),
        meta: {
          icon: 'lucide:area-chart',
          title: $t('page.system.userManage'),
        },
      },
      {
        name: 'feedback',
        path: '/feedback',
        component: () => import('#/views/systemManage/feedback/index.vue'),
        meta: {
          icon: 'lucide:area-chart',
          title: $t('page.system.feedback'),
        },
      },
      {
        name: 'sync-center',
        path: '/sync-center',
        component: () => import('#/views/systemManage/syncCenter/index.vue'),
        meta: {
          icon: 'lucide:area-chart',
          title: $t('page.system.syncCenter'),
        },
      },
      {
        name: 'department-manage',
        path: '/department-manage',
        component: () => import('#/views/systemManage/departmentManage/index.vue'),
        meta: {
          icon: 'lucide:area-chart',
          title: $t('page.system.departmentManage'),
        },
      },
      {
        name: 'role-manage',
        path: '/role-manage',
        component: () => import('#/views/systemManage/roleManage/index.vue'),
        meta: {
          icon: 'lucide:area-chart',
          title: $t('page.system.roleManage'),
        },
      },
      {
        name: 'project-manage',
        path: '/project-manage',
        component: () => import('#/views/systemManage/projectManage/index.vue'),
        meta: {
          icon: 'lucide:area-chart',
          title: $t('page.system.projectManage'),
        },
      },
      {
        name: 'tenant-configuration',
        path: '/tenant-configuration',
        component: () => import('#/views/systemManage/tenantConfiguration/index.vue'),
        meta: {
          icon: 'lucide:area-chart',
          title: $t('page.system.tenantConfiguration'),
        },
      },
      {
        name: 'oem-configuration',
        path: '/oem-configuration',
        component: () => import('#/views/systemManage/oemConfiguration/index.vue'),
        meta: {
          icon: 'lucide:area-chart',
          title: $t('page.system.oemConfiguration'),
        },
      },
      {
        name: 'open-authentication',
        path: '/open-authentication',
        component: () => import('#/views/systemManage/openAuthentication/index.vue'),
        meta: {
          icon: 'lucide:area-chart',
          title: $t('page.system.openAuthentication'),
        },
      },
      {
        name: 'protocol-manage',
        path: '/protocol-manage',
        component: () => import('#/views/systemManage/protocolManage/index.vue'),
        meta: {
          icon: 'lucide:area-chart',
          title: $t('page.system.protocolManage'),
        },
      },
      {
        name: 'project-detail',
        path: '/project-detail',
        component: () => import('#/views/systemManage/projectDetail/index.vue'),
        meta: {
          icon: 'lucide:area-chart',
          title: $t('page.system.projectDetail'),
        },
      },
      {
        name: 'app-configuration',
        path: '/app-configuration',
        component: () => import('#/views/systemManage/appConfiguration/index.vue'),
        meta: {
          icon: 'lucide:area-chart',
          title: $t('page.system.appConfiguration'),
        },
      },
    ],
  },
];


export default routes;
