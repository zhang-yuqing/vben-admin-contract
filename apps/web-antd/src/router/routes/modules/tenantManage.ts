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
    name: 'contract-tenant-manage',
    path: '/contract-tenant-manage',
    // redirect: '/contract-template-manage',
    children: [ 
      {
        name: 'contract-template-manage',
        path: '/contract-template-manage',
        component: () => import('#/views/tenantManage/templateManage/index.vue'),
        meta: {
          icon: 'lucide:area-chart',
          title: $t('page.contractManage.title'),
        },
      },
      {
        name: 'contract-manage',
        path: '/contract-manage',
        component: () => import('#/views/tenantManage/tenantContractManage/index.vue'),
        meta: {
          icon: 'lucide:area-chart',
          title: $t('page.contractManage.title'),
        },
      },
      {
        name: 'contract-user-certification',
        path: '/contract-user-certification',
        component: () => import('#/views/tenantManage/userCertification/index.vue'),
        meta: {
          icon: 'lucide:area-chart',
          title: $t('page.authentication.title'),
        },
      },
      {
        name: 'contract-amount-statistics',
        path: '/contract-amount-statistics',
        component: () => import('#/views/tenantManage/contractStatistics/index.vue'),
        meta: {
          icon: 'lucide:area-chart',
          title: $t('page.contractStatistics.title'),
        },
      },
      {
        name: 'contract-repayment-prove',
        path: '/contract-repayment-prove',
        component: () => import('#/views/tenantManage/repaymentManage/index.vue'),
        meta: {
          icon: 'lucide:area-chart',
          title: $t('page.repaymentManage.title'),
        },
      },
      {
        name: 'client-contract-generation',
        path: '/client-contract-generation',
        component: () => import('#/views/tenantManage/contractGeneration/index.vue'),
        meta: {
          icon: 'lucide:area-chart',
          title: $t('page.contractGeneration.title'),
        },
      },
      {
        name: 'h5-contract-summary',
        path: '/h5-contract-summary',
        component: () => import('#/views/tenantManage/contractSummary/index.vue'),
        meta: {
          icon: 'lucide:area-chart',
          title: $t('page.contractGeneration.summaryTitle'),
        },
      },
      {
        name: 'contract-overdue-manage',
        path: '/contract-overdue-manage',
        component: () => import('#/views/tenantManage/overdueManage/index.vue'),
        meta: {
          icon: 'lucide:area-chart',
          title: $t('page.overdueManage.title'),
        },
      },
    ],
  },
];


export default routes;
