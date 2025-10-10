<script lang="ts" setup>
import { ref,onMounted,h,defineProps,watchEffect,watch,nextTick } from "vue";
import { Input, message,Button,Select,Tag,Tabs, Upload,Table,Image,Switch,Alert, } from "ant-design-vue";
import { CloseCircleOutlined,PlusOutlined,LeftSquareOutlined,RightSquareOutlined,ExclamationCircleOutlined,MinusSquareOutlined } from '@ant-design/icons-vue';
import { $t } from '#/locales';

import { useVbenForm, z  } from '#/adapter/form';

import { getTenantList,setLoanConfigInfo,editLoanConfigInfo } from '#/api'
import { handleIsCode,handleTimestamp } from '#/common'
import { useVbenModal, VbenButton, useVbenDrawer,AnalysisChartCard } from '@vben/common-ui';
import Codemirror from "codemirror-editor-vue3";


const emit = defineEmits<{ select: [string] }>();
const detailInfo = ref({
  code:"",
  mobile:"",
  content:"",
  results:"",
  checkNum:"",
  isVerify:"",
  sendTime:"",
  createTime:"",
  deleteTime:"",
  sendStatus:"",
  tenantCode:"",
  updateTime:"",
})
const setInfoFunc = (obj) => {
  detailInfo.value = obj;
}

const detailData = ref([
  {
    data: [
      { label: $t('page.loanTextMsg.tenantCode') },
      { label:'tenantCode' },
      { label: $t('page.loanTextMsg.mobile') },
      { label:'mobile' },
    ]
  },
  {
    data: [
      { label: $t('page.loanTextMsg.content') },
      { label:'content' },
      { label: $t('page.loanTextMsg.results') },
      { label:'results' },
    ]
  },
  {
    data: [
      { label: $t('page.loanTextMsg.checkNum') },
      { label:'checkNum' },
      { label: $t('page.loanTextMsg.isVerify') },
      { label:'isVerify' },
    ]
  },
  {
    data: [
      { label: $t('page.loanTextMsg.sendTime') },
      { label:'sendTime' },
      { label: $t('page.loanTextMsg.sendStatus') },
      { label:'sendStatus' },
    ]
  },
])

defineExpose({
  setInfoFunc
}) 
</script>

<template>
  <div class="w-100">
    <div class="flex w-100" v-for="v in detailData" :key="v">
      <div class="tab-list-con" v-for="(item,i) in v.data" :key="i">
        <div v-if="i % 2 === 0" class="label-item">
          {{ item.label }}
        </div>
        <div v-else class="con-item"> 
          {{ item.label == 'sendTime' ? handleTimestamp(detailInfo[item.label]) : 
          item.label == 'isVerify' ? detailInfo[item.label] == 0 ? $t('page.common.no') : $t('page.common.yes') :
          item.label == 'sendStatus' ? detailInfo[item.label] == 0 ? $t('page.common.errorStatus') : $t('page.common.successStatus') :
           detailInfo[item.label] }}
        </div>
      </div>
    </div>
  </div>
</template>
<style lang="less" scoped>
.con-item{
  max-width: 200px;
  word-wrap: break-word !important;
}
.tab-list-con{
  width: 33.33333%;
  // height: 40px;
  padding: 10px;
  font-size: 12px;
  // min-height: 52px;
  vertical-align: middle; 
  align-items: center !important;
}
.tab-list-con:nth-child(odd){
  width: 20%;
  min-width: 80px;
  background-color: rgba(238, 238, 238, 0.3);
  border-bottom: 1px solid rgba(238, 238, 238, 0.1);

}
.tab-list-con:nth-child(even){
  background-color: rgba(238, 238, 238, 0.1);
  border-bottom: 1px solid rgba(238, 238, 238, 0.3);
}
</style>
