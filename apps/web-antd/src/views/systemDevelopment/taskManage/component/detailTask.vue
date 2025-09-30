<script lang="ts" setup>
import { ref,onMounted,h,defineProps,watchEffect,watch,nextTick,defineExpose } from "vue";
import { Input, message,Button,Select,Tag,Tabs, Upload,Table,Image,Switch,Alert, } from "ant-design-vue";
import { CloseCircleOutlined,PlusOutlined,LeftSquareOutlined,RightSquareOutlined,ExclamationCircleOutlined,MinusSquareOutlined } from '@ant-design/icons-vue';
import { $t } from '#/locales';

import { useVbenForm, z  } from '#/adapter/form';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { useVbenModal,AnalysisChartCard, useVbenDrawer } from '@vben/common-ui';
import { setJobTaskSend, } from '#/api'
import { handleIsCode,ArrObjectConversion,ObjectArrConversion } from '#/common'
import Codemirror from "codemirror-editor-vue3";

import { getJobTaskLogList } from '#/api'

const [Modal, modalApi] = useVbenModal();

const emit = defineEmits<{ select: [string] }>();

//任务组信息
const tableInfoList = ref([
  {
    data: [
      {
        label: $t('page.taskManage.name'),
      },
      {
        label:'groupName',
      },
      {
        label: $t('page.taskManage.code'),
      },
      {
        label:'groupCode',
      },
    ]
  },
  {
    data: [
      {
        label: $t('page.taskManage.taskcode'),
      },
      {
        label:'code',
      },
      {
        label: $t('page.taskManage.taskName'),
      },
      {
        label:'name',
      },
    ]
  },
  {
    data: [
      {
        label: $t('page.taskManage.taskLevel'),
      },
      {
        label:'priority',
      },
      {
        label: $t('page.taskManage.taskType'),
      },
      {
        label:'type',
      },
    ]
  },
  {
    data: [
      {
        label: 'topics',
      },
      {
        label:'topics',
      },
      {
        label: $t('page.feedback.status'),
      },
      {
        label:'status',
      },
    ]
  }
])

const detailInfo = ref({
  groupName:"",
  groupCode:"",
  code:"",
  name:"",
  priority:"",
  type:"",
  topics:"",
  status:""
})

const params = ref('')
const paramQueue = ref({})
const setInfoFunc = (val,obj) => {
  detailInfo.value = obj
  fromInfo.value.groupCode = obj.groupCode
  fromInfo.value.taskCode = obj.code
  let info  = JSON.parse(obj.params)
  paramQueue.value = info
  params.value = `{
    "topic": "{${info.topic}}",
    "payload": "{${info.payload}}" 
  }`
  console.log(detailInfo.value)

}

//表格
const fromInfo = ref({
  page:{
    page: 1,
    size: 20
  },
  groupCode: '',
  taskCode: '',
})
const gridOptions = {
  columns: [
    { field: 'id', title: 'id' ,width: 50},
    { field: 'code', title: $t('page.taskManage.taskcode'),width: 100},
    { field: 'resultCode', title:'resultCode',width: 200},
    { field: 'resultMsg', title:'resultMsg',width: 200},
    { field: 'priority', title: $t('page.taskManage.executeTime') ,width: 200},
    { field: 'params', title:'params',slots: { default: 'params' },width: 200},
    { field: 'script', title:'script',slots: { default: 'script' },width: 200},
    { field: 'sql', title:'sql',slots: { default: 'sql' },width: 200},
  ],
  pagerConfig: {},
  keepSource: true,
  proxyConfig: {
    ajax: {
      query: async ({ page }) => {
        fromInfo.value.page.page = page.currentPage
        fromInfo.value.page.size = page.pageSize
        let params = fromInfo.value;
        if(!fromInfo.value.groupCode) return;
        return await getList(params)
      },
    },
  },
  rowConfig: {
    isHover: true,
  },
};
const [Grid,tableApi] = useVbenVxeGrid({ gridOptions})
const getList = async(params) => {
  const { code,data,msg } = await getJobTaskLogList(params);
  if(!handleIsCode(code)){
    message.error(msg)
    return
  } 
  data.items = data.list || [];
  // console.log(data)
  return data
}

//执行任务
const sendTask = async() => {
  let parmas = {
    code: fromInfo.value.taskCode,
    groupCode: fromInfo.value.groupCode,
    paramQueue: paramQueue.value
  }
  const { code,msg } = await setJobTaskSend(parmas)
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  message.success(msg);
  tableApi.reload();
}

const refreshTask = () => {
  tableApi.reload();
}

defineExpose({
  setInfoFunc
})
</script>
<template>
  <div class="w-100">
    <div class="text-right mb-10">
      <Tag color="success" class="pointer" @click="sendTask"> {{ $t('page.taskManage.executeTask') }} </Tag>
    </div>
    <div class="flex w-100" v-for="v in tableInfoList" :key="v">
      <div class="tab-list-con" v-for="(item,i) in v.data" :key="i">
        <div v-if="i % 2 === 0" class="label-item">
          {{ item.label }}
        </div>
        <div v-else> 
          <div v-if="item.label == 'status'">
            {{ detailInfo[item.label] == 1 ? $t('page.taskManage.normal') :
            detailInfo[item.label] == 2 ? $t('page.taskManage.waitRun') :
            detailInfo[item.label] == 3 ? $t('page.taskManage.waitPause') :
            detailInfo[item.label] == 4 ? $t('page.taskManage.pause') : $t('page.taskManage.waitDel') }}
          </div>
          <div v-else-if="item.label == 'type'">
            {{ detailInfo[item.label] == 1 ? $t('page.taskManage.timing') :
            detailInfo[item.label] == 2 ? $t('page.taskManage.delayed') :
            $t('page.taskManage.queueing') }}
          </div>
          <div v-else>
            {{ detailInfo[item.label] }}
          </div>
        </div>
      </div>
    </div>
    <div class="w-100">
      <div class="tab-list-con single-row flex p-0">
        <div class="single-row-label"> {{ $t('page.taskManage.taskParam') }} </div>
        <div class="single-row-con" style="padding-left:0">
          <Codemirror v-model:value="params" :height="200"></Codemirror>
        </div>
      </div>
    </div>
    <div class="flex my-10">
      <div class="w-50">
        {{ $t('page.taskManage.taskLog') }}
      </div>
      <div class="w-50 text-right">
        <Tag color="success" class="pointer" @click="refreshTask"> {{ $t('page.taskManage.resetLog') }} </Tag>
      </div>
    </div>
    <Grid>
      <template #params="{ row }">
        {{ row.params }}
        <!-- <Codemirror v-model:value="row.params" :height="200"></Codemirror> -->
      </template>
      <template #script="{ row }">
        {{ row.script }}
        <!-- <Codemirror v-model:value="row.script" :height="200"></Codemirror> -->
      </template>
      <template #sql="{ row }">
        {{ row.sql }}
        <!-- <Codemirror v-model:value="row.sql" :height="200"></Codemirror> -->
      </template>
    </Grid>
  </div>
</template>

<style lang="less" scoped>
.cont{
  max-height: 500px;
  overflow: hidden;
  overflow-y: auto;
}
 .p-0{
  padding: 0 !important;
 }
.single-row{
  width: 100% !important;
  // padding: 10px !important;
}
.single-row-label{
  width: 18%;
  padding: 10px;
}
.single-row-con{
  padding: 10px;
  width: calc(82% - 10px);
  margin-left: 5px;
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
