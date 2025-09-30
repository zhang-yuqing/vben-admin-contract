<script lang="ts" setup>
import { ref,onMounted,h,nextTick } from "vue";
import { Input, message,Button,Select,Tag,Tabs,Popconfirm } from "ant-design-vue";
import { $t } from '#/locales';
import { getSyncCenterList,delSyncCenterInfo,executeSyncCenterInfo } from '#/api'
import { AnalysisChartCard } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { useVbenModal, VbenButton, useVbenDrawer } from '@vben/common-ui';
import ModelTemp from './component/model.vue'
import DingtalkDrawer from './component/dingtalkDrawer.vue'
import WechatDrawer from './component/wechatDrawer.vue'
import { handleTimestamp,handleIsCode } from '#/common'

const [Modal, modalApi] = useVbenModal();

const [Drawer, drawerApi] = useVbenDrawer();


const { TabPane } = Tabs;
const acitveTab = ref<number>(1)
const isDisabledBtn = ref<boolean>(false)
//表格
const fromInfo = ref<Object>({
  direction: acitveTab.value,
  page:{
    page: 1,
    size: 20
  }
})

const gridOptions = {
  columns: [
    { field: 'id', title: $t('page.syncCenter.id')},
    { field: 'thirdType',slots: { default: 'thirdType' }, title: $t('page.syncCenter.object')},
    { field: 'syncMode',slots: { default: 'syncMode' }, title: $t('page.syncCenter.pattern') },
    { field: 'createdTime',slots: { default: 'createdTime' }, title: $t('page.common.createTime') },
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

const [Grid,tableApi] = useVbenVxeGrid({ gridOptions });
const getList = async(params) => {
  const { code,data,msg } = await getSyncCenterList(params);
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  data.list.length == 0 ? isDisabledBtn.value = false : isDisabledBtn.value = true;
  data.items = data.list;
  return data
}
const selectTab = () => {
  console.log(acitveTab.value)
  getList(fromInfo.value)
}

const drawerType = ref('dingtalk');
const dingtalkRef = ref(null);

const handleModelEvent = (val) => {
  drawerType.value = val;
  infoType.value = 'add';
  infoId.value = null;
  modalApi.close();
  drawerApi.open();
}

const handleFunc = async () => {
  tableApi.reload();
  drawerApi.close();
}


//删除
const delInfo = async (obj) => {
  let params = {id:obj.id}
  const { code,msg } = await delSyncCenterInfo(params)
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  message.success(msg)
  await tableApi.reload(); 
}
const infoId = ref(null)
//查看&编辑
const infoType = ref('edit')
const openDrawer = (type,obj) => {
  infoId.value = obj.id;
  infoType.value = type;
  drawerApi.open();
  // nextTick(()=> {
  //   dingtalkRef.value.setInfoEvent(acitveTab.value)
  // })
}

//执行
const executionInfo = async (obj) => {
  const { code,msg } = await executeSyncCenterInfo({jobID:obj.id});
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  message.success(msg)
}

</script>

<template>
  <div class="p-20">
    <AnalysisChartCard class="w-100 p-relative card-no-title" title="">
      <Tabs v-model:activeKey="acitveTab" @change="selectTab">
        <TabPane :tab="$t('page.syncCenter.tabUp')" :key="1"></TabPane>
        <TabPane :tab="$t('page.syncCenter.tabDown')" disabled :key="2"></TabPane>
      </Tabs>
      <div class="">
        <Button type="primary" :disabled="isDisabledBtn" @click="() => modalApi.open()">{{ $t('page.syncCenter.createBtnText') }}</Button>
      </div>
      <Grid>
        <template #thirdType="{ row }">
          {{ row.thirdType == 'ding' ? $t('page.common.dingtalk') : $t('page.common.wechat') }}
        </template>
         <template #syncMode="{ row }">
          {{ row.syncMode == 1 ? $t('page.syncCenter.timingType1') : row.syncMode == 2 ? $t('page.syncCenter.timingType2') : $t('page.syncCenter.timingType3') }}
        </template>
         <template #createdTime="{ row }">
          {{ handleTimestamp(row.createdTime) }}
        </template>
        <!-- <template #status="{ row }">
          <Tag :color="row.status == 1 ? 'error' : row.status == 2 ? 'warning' : 'success' ">
            {{ row.status == 1 ? $t('page.status.pendingAcceptance') : row.status == 2 ? $t('page.status.underProcessing') : $t('page.status.completed') }}
          </Tag>
        </template> -->
        <template #action="{ row }">
          <Popconfirm
              :title="$t('page.common.isExecution')"
              :ok-text="$t('page.common.confirm')"
              :cancel-text="$t('page.common.cancel')"
              @confirm="executionInfo(row)"
              @cancel="cancel"
            >
              <Tag type="text" color="cyan" class="pointer" >{{ $t('page.common.execution') }}</Tag>
          </Popconfirm>
          <!-- <Tag type="text" color="warning" class="pointer" @click="openDrawer('edit',row)">{{ $t('page.common.edit') }}</Tag> -->
          <Tag type="text" color="success" class="pointer" @click="openDrawer('view',row)">{{ $t('page.common.view') }}</Tag>
          <Popconfirm
              :title="$t('page.common.delTipTitle')"
              :ok-text="$t('page.common.confirm')"
              :cancel-text="$t('page.common.cancel')"
              @confirm="delInfo(row)"
              @cancel="cancel"
            >
              <Tag type="text" color="error" class="pointer" >{{ $t('page.common.delete') }}</Tag>
          </Popconfirm>
        </template>
      </Grid>
    </AnalysisChartCard>
    <Modal class="w-[600px]" :footer="false" :title="$t('page.syncCenter.modelTitle')">
      <ModelTemp @handleModelEvent="handleModelEvent"/>  
    </Modal>
    <Drawer class="w-[900px]" :footer="false" :destroyOnClose="true" :title="infoType == 'view' ? $t('page.syncCenter.viewDrawerTitle') : $t('page.syncCenter.addDrawerTitle')">
      <DingtalkDrawer v-if="drawerType == 'dingtalk'" @handleFunc="handleFunc" :infoType="infoType" :infoId="infoId" :direction="acitveTab" ref="dingtalkRef" />
      <WechatDrawer v-else />
    </Drawer>
  </div>
</template>
<style lang="less" scoped>
:deep(.vxe-grid){
  padding: 8px 0;
}
:deep(.card-no-title .flex) {
  padding-bottom: 0px !important;
}
</style>
