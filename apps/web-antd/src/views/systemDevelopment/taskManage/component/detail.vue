<script setup lang="ts">
import { ref,onMounted,h,nextTick,defineExpose,watch } from "vue";
import { Input, message,Button,Select,Tag,Tabs ,Image,Popconfirm  } from "ant-design-vue";
import { $t } from '#/locales';
import { getJobTaskGroupInfo,getJobTaskList,delJobTaskInfo } from '#/api'
import { AnalysisChartCard } from '@vben/common-ui';
import { useVbenModal, VbenButton, useVbenDrawer } from '@vben/common-ui';
// import type { VxeGridProps } from '#/adapter/vxe-table';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import useClipboard from 'vue-clipboard3'
import InfoTemp from './info.vue'
import DetailInfoTemp from './detailInfo.vue'
import DetailTaskTemp from './detailTask.vue'
import { handleIsCode } from '#/common'
import Codemirror from "codemirror-editor-vue3";

const [Drawer, drawerApi] = useVbenDrawer();

const [Modal, modalApi] = useVbenModal();


const emit = defineEmits<{ select: [string] }>();
const tableList = ref([
  {
    data: [
      {
        label: $t('page.taskManage.name'),
      },
      {
        label:'name',
      },
      {
        label: $t('page.taskManage.code'),
      },
      {
        label:'code',
      },
    ]
  }
])

const detailInfo = ref({code:null,name:''})
const getInfoFunc = async (obj) => {
  acitveTab.value = 1;
  const { code,data,msg } = await getJobTaskGroupInfo({code:obj.code})
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  detailInfo.value = data
}

const acitveTab = ref(1)

//任务组信息
const tableInfoList = ref([
  {
    data: [
      {
        label: $t('page.taskManage.name'),
      },
      {
        label:'name',
      },
      {
        label: $t('page.taskManage.code'),
      },
      {
        label:'code',
      },
    ]
  },
  {
    data: [
      {
        label: $t('page.taskManage.level'),
      },
      {
        label:'priority',
      },
      {
        label: $t('page.taskManage.type'),
      },
      {
        label:'type',
      },
    ]
  },
  {
    data: [
      {
        label: $t('page.taskManage.type1'),
      },
      {
        label:'subType',
      },
      {
        label: $t('page.taskManage.envi'),
      },
      {
        label:'env',
      },
    ]
  }
])

//编辑信息
const type = ref('edit')
const refInfo = ref(null)
const showModel = () => {
  type.value = 'edit';
  drawerApi.open()
  nextTick(() => {
    refInfo.value.getInfo('edit',detailInfo.value)
  })
}

const handleModelEvent = async() => {
  drawerApi.close();
  await getInfoFunc(detailInfo.value)
}

const tableModelEvent = () => {
  drawerApi.close();
  tableApi.reload();
}

//任务组列表
//表格
const fromInfo = ref({
  page:{
    page: 1,
    size: 20
  },
  groupCode: detailInfo.value.code,
  name:"",
})

const selectTab = async () => {
  fromInfo.value.groupCode = detailInfo.value.code
}


const gridOptions = {
  columns: [
    { field: 'code', title: $t('page.taskManage.taskcode')},
    { field: 'name', title: $t('page.taskManage.taskName')},
    { field: 'type', title: $t('page.taskManage.taskType'),slots: { default: 'type' }},
    { field: 'priority', title: $t('page.taskManage.level') },
    {
      field: 'action',
      fixed: 'right',
      slots: { default: 'action' },
      title:$t('page.common.action'),
      width: 200,
    },
  ],
  pagerConfig: {},
  keepSource: true,
  proxyConfig: {
    ajax: {
      query: async ({ page }) => {
        fromInfo.value.page.page = page.currentPage
        fromInfo.value.page.size = page.pageSize
        let params = fromInfo.value;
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
  const { code,data,msg } = await getJobTaskList(params);
  if(!handleIsCode(code)){
    message.error(msg)
    return
  } 
  data.items = data.list || [];
  // console.log(data)
  return data
}


const searchFunc = () => {
  tableApi.reload();
}

//删除
const delInfo = async (obj) => {
  console.log(obj )
  const { code,msg } = await delJobTaskInfo({code:obj.code,groupCode:detailInfo.value.code})
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  message.success(msg)
  tableApi.reload();
}


//任务弹窗
const refDetailInfoTemp = ref(null)
const showTaskModel = (typeVal,obj) => {
  type.value = typeVal;
  let info = typeVal == 'add' ? detailInfo.value : obj
  drawerApi.open();
  nextTick(() => {
    refDetailInfoTemp.value.getInfo(typeVal,info)
  })
}
const refDetailTaskTemp = ref(null)

const showTaskDetailModel = (type,obj) => {
  console.log(1111)
  modalApi.open()
  obj.groupName = detailInfo.value.name;
  nextTick(() => {
    refDetailTaskTemp.value.setInfoFunc(type,obj)
  })
}

defineExpose({
  getInfoFunc
})

</script>


<template>
<div class="w-100">
  <div class="flex w-100" v-for="v in tableList" :key="v">
    <div class="tab-list-con" v-for="(item,i) in v.data" :key="i">
      <div v-if="i % 2 === 0" class="label-item">
        {{ item.label }}
      </div>
      <div v-else> 
        {{ detailInfo[item.label] }}
      </div>
    </div>
  </div>
  <Tabs class="w-100" v-model:activeKey="acitveTab" @change="selectTab">
    <TabPane :tab="$t('page.taskManage.info')" :key="1"></TabPane> 
    <TabPane :tab="$t('page.taskManage.list')" :key="2"></TabPane> 
  </Tabs>
  <div class="w-100" v-if="acitveTab == 1">
    <div class="text-right mb-10">
      <Tag type="text" color="processing" class="pointer" @click="showModel">{{ $t('page.common.edit') }}</Tag>
    </div>
    <div class="flex w-100" v-for="v in tableInfoList" :key="v">
      <div class="tab-list-con" v-for="(item,i) in v.data" :key="i">
        <div v-if="i % 2 === 0" class="label-item">
          {{ item.label }}
        </div>
        <div v-else> 
          {{ detailInfo[item.label] }}
        </div>
      </div>
    </div>
    <div class="w-100">
      <div class="tab-list-con single-row flex p-0">
        <div class="single-row-label"> {{ $t('page.taskManage.config') }} </div>
        <div class="single-row-con" style="padding-left:0">
          <Codemirror v-model:value="detailInfo.config" :height="200"></Codemirror>
        </div>
      </div>
    </div>
  </div>
  <div class="w-100" v-else>
    <div class="mb-10 flex">
      <div class="w-40 flex group-con">
        <Input allow-clear style="width:80%" class="mr-10" @change="clearInput" v-model:value="fromInfo.name" :placeholder="$t('page.userManage.placeholder')+$t('page.taskManage.taskName')"/>
        <Button  style="width:20%" type="primary" @click="searchFunc">{{ $t('page.userManage.searchBtn') }}</Button>
      </div>
      <div class="w-60 text-right">
        <Button type="primary" @click="showTaskModel('add',null)">{{ $t('page.common.add') }}</Button>
      </div>
    </div>
    <Grid>
      <template #type="{ row }">
        {{ row.type == 1 ? $t('page.taskManage.timing') : row.type == 2 ? $t('page.taskManage.delayed') : $t('page.taskManage.queueing') }}
      </template>
      <template #action="{ row }">
        <Tag type="text" color="success" class="pointer" @click="showTaskModel('view',row)">{{ $t('page.common.edit') }}</Tag>
        <Popconfirm
            :title="$t('page.common.delTipTitle')"
            :ok-text="$t('page.common.confirm')"
            :cancel-text="$t('page.common.cancel')"
            @confirm="delInfo(row)"
            @cancel="cancel"
          >
            <Tag type="text" color="error" class="pointer" >{{ $t('page.common.delete') }}</Tag>
        </Popconfirm>
        <Tag type="text" color="processing" class="pointer" @click="showTaskDetailModel('show',row)">{{ $t('page.common.view') }}</Tag>
      </template>
    </Grid>
  </div>
  
  <Drawer class="w-[800px]" :footer="false" :title="type == 'edit' ? $t('page.common.edit') : type == 'view' ? $t('page.common.edit') : type == 'show' ? $t('page.common.view') : $t('page.common.add')">
    <InfoTemp ref="refInfo" v-if="type == 'edit'" @handleModelEvent="handleModelEvent"/>
    <DetailInfoTemp ref="refDetailInfoTemp" v-else @handleModelEvent="tableModelEvent" />
  </Drawer>
  <Modal class="w-[800px]" :footer="false" :title="$t('page.common.view')">
    <DetailTaskTemp ref="refDetailTaskTemp"  @handleModelEvent="handleModelEvent"/>
  </Modal>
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
