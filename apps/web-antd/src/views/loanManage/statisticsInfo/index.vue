<script lang="ts" setup>
import { ref,onMounted,h,nextTick } from "vue";
import { Input, message,Button,Select,Tag,Tabs,Popconfirm,Statistic  } from "ant-design-vue";
import { $t } from '#/locales';
import type { AnalysisOverviewItem } from '@vben/common-ui';
import { getSMSStatistics,getConfigStatistics } from '#/api'
import { AnalysisChartCard, useVbenDrawer ,AnalysisOverview} from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { handleIsCode } from '#/common'

import { CountTo } from 'vue3-count-to'; // 局部导入
import {
  SvgBellIcon,
  SvgCakeIcon,
  SvgCardIcon,  
  SvgDownloadIcon,
} from '@vben/icons';


const overviewItems = ref([
  // {
  //   icon: SvgCardIcon,
  //   title: '用户量',
  //   totalTitle: '总用户量',
  //   totalValue: 120_000,
  //   value: 2000,
  // },
  {
    icon: SvgCakeIcon,
    title: $t('page.loanStatistics.textMsgTotal'),
    totalTitle: $t('page.loanStatistics.total'),
    totalValue: 500_000,
    valueTitle: $t('page.loanStatistics.successCount'),
    value: 20_000,
  },
  // {
  //   icon: SvgBellIcon,
  //   title: $t('page.loanStatistics.configTotal'),
  //   totalTitle: $t('page.loanStatistics.total'),
  //   totalValue: 50_000,
  //   valueTitle: $t('page.loanStatistics.typeCount'),
  //   value: 5000,
  // },
])

const getSms = async() => {
  const { code,data,msg } = await getSMSStatistics();
  if(!handleIsCode(code)){
    message.error(msg);
    return;
  }
  overviewItems[0].totalValue = data.totalCount || 0
  overviewItems[0].value = data.typeCount
}

const getConfig = async () => {
  const { code,data,msg } = await getConfigStatistics();
  if(!handleIsCode(code)){
    message.error(msg);
    return;
  }
  overviewItems[1].totalValue = data.totalCount
  overviewItems[1].value = data.successCount
}


onMounted(() => {
  getSms();
  // getConfig();
})
</script>

<template>
  <div class="p-20">
    <!-- <AnalysisChartCard class="w-100 mb-20 p-relative" :title="$t('page.loanManage.statistics')"> -->
      <div class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-2">
        <template v-for="(item,i) in overviewItems" :key="item.title">
          <AnalysisChartCard :title="item.title" class="font-16">
            <div class="flex">
              <div class="w-50">
                {{ item.valueTitle }}
              </div>
              <div class="w-50 text-right count-style">
                <CountTo :startVal="0" :endVal="item.totalValue" :duration=" i == 1 ? 2000 : 2500"></CountTo>
              </div>
            </div>
            <div class="flex">
              <div class="w-50">
                {{ item.totalTitle }}
              </div>
              <div class="w-50 text-right count-style">
                <CountTo :startVal="0" :endVal="item.totalValue" :duration=" i == 1 ? 2000 : 2500"></CountTo>
              </div>
            </div>
          </AnalysisChartCard>
        </template>
      </div>
    <!-- </AnalysisChartCard> -->
  </div>
</template>
<style lang="less" scoped>
:deep(.text-xl){
  font-size: 16px !important;
}
.count-style{
  font-weight: bold;
  font-size: 20px;
}
</style>
