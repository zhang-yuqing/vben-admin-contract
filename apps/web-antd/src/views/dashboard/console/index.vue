<script lang="ts" setup>
import { ref,onMounted,h } from "vue";
import type { AnalysisOverviewItem } from '@vben/common-ui';
import type { TabOption } from '@vben/types';
import { $t } from '@vben/locales';
import { getUserSelfInfo,getAllMenusApi } from '#/api'
import { handleTimestamp,handleIsCode } from '#/common'
import { Input, message,Button,Select,Tag,Tabs,Popconfirm,Upload  } from "ant-design-vue";

 
import {
  AnalysisChartCard,
  AnalysisChartsTabs,
  AnalysisOverview,
} from '@vben/common-ui';
import {
  SvgBellIcon,
  SvgCakeIcon,
  SvgCardIcon,
  SvgDownloadIcon,
} from '@vben/icons';

import visitModel from './visit.vue';
import resourceModel from './resource.vue';
import newsModel from './newsInfo.vue';
import userModel from './userInfo.vue';
import contractDataStatistics from './contractDataStatistics.vue'

//获取用户配置信息
const getSelfInfo = async() => {
  const { code,data,msg } = await getUserSelfInfo({code:"userOftenMenuDataSource"})
  if(!handleIsCode(code)){
    message.error(msg)
    return
  } 
  let info = JSON.stringify(data)
  localStorage.setItem('userSelft',info)
}

const showContractStatistics = ref(false)

const getList = async () => {
  const { code ,data ,msg } = await getAllMenusApi({"moduleCode":'systemManage'});
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  if(!data.list) return;
  let arr = data.list?.filter(item => item.path == "/contract-tenant-manage");
  showContractStatistics.value = arr[0]?.children.some(item => item.path === "/contract-amount-statistics")
}

onMounted(() => {
  getSelfInfo()
  getList();
})
</script>

<template>
  <div class="p-5">
    <!-- <AnalysisOverview :items="overviewItems" /> -->
    <div class="flex">
      <div class="left-con pr-20">
         <!-- <AnalysisChartCard class="w-100 mb-20" :title="$t('page.console.visitTitle')">
            <visitModel />
          </AnalysisChartCard> -->
          <AnalysisChartCard class="w-100 mb-20" :title="$t('page.console.resourceTitle')">
            <resourceModel />
          </AnalysisChartCard>
          <AnalysisChartCard class="w-100 contract" v-if="showContractStatistics"
            :title="$t('page.contractStatistics.periodType6') + $t('page.console.contractDataStatistics')">
            <contractDataStatistics />
          </AnalysisChartCard>
      </div>
      <div class="right-con pl-20">
      <AnalysisChartCard class="w-100 mb-20 p-relative" title="">
        <userModel class="model-style"/>
      </AnalysisChartCard>
      <AnalysisChartCard class="w-100" :title="$t('page.console.newsTitle')">
        <newsModel />
      </AnalysisChartCard>
      </div>
    </div>
    <div class="mt-5 w-full md:flex">
     
    </div>
  </div>
</template>
<style lang="less" scoped>
.left-con{
  width: 70%;
}
.right-con{
  min-width: 400px;
  width: 30%;
}
.model-style{
  margin-top: -20px;
  // position: absolute;
  // top: 20px;
}
:deep(.contract .flex-col){
  padding-bottom: 0 !important;
}
</style>
