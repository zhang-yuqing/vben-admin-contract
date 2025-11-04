<script lang="ts" setup>
import { ref,onMounted,h,nextTick } from "vue";
import { Input, message,Button,Select,Tag,Tabs,Popconfirm  } from "ant-design-vue";
import { $t } from '#/locales';
import { getLoginList } from '#/api'
import { AnalysisChartCard, useVbenDrawer } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { useVbenForm } from '#/adapter/form';
import { handleIsCode,handleTimestamp,downloadFile } from '#/common'
import InfoTemp from './component/info.vue'
import CheckInfoTemp from './component/checkInfo.vue'

const [Drawer, drawerApi] = useVbenDrawer();

const { TabPane } = Tabs;
const acitveTab = ref<number>(1)

//表格
const fromInfo = ref<Object>({
  // withAdminUser:true,
  // isGetAll: true,
  page:{
    page: 1,
    size: 20
  }
})

const gridOptions = {
  columns: [
    // { field: 'createdTime', title: $t('page.loginLog.time'),slots: { default: 'createdTime' }},
    { field: 'sum', title: $t('page.contractStatistics.sum') },
    { field: 'name', title: $t('page.contractStatistics.name')},
    { field: 'phone', title: $t('page.contractStatistics.phone') },
    {
      field: 'action',
      fixed: 'right',
      slots: { default: 'action' },
      title:$t('page.common.action'),
      width: 240,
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
  return  {items:[{name: "cs"}]}
  // const { code,data,msg } = await getLoginList(params);
  // if(!handleIsCode(code)){
  //   message.error(msg)
  //   return
  // }
  // data.items = data.list;
  // console.log(data)
  // return data
}


//删除
const delInfo = async (obj) => {
  // const { code,msg } = await delUserApplicationContractInfo(obj.id)
  // if(!handleIsCode(code)){
  //   message.error(msg)
  //   return
  // }
  // message.success(msg)
  // await tableApi.reload()
}


const refInfoTemp = ref(null)
const type = ref('add')
const showModel = (typeValue,obj) => {
  type.value = typeValue;
  drawerApi.open();
  nextTick(() => {
    refInfoTemp.value.setInfoFunc(typeValue,obj)
  })
}

const downFile = (row) => {
  let fileName = row.fileUrl?.split('/').pop()
  fileName = fileName.split('.').shift()
  downloadFile(row.fileUrl,fileName)
}

</script>

<template>
  <div class="p-20">
    <AnalysisChartCard class="w-100 mb-20 p-relative" :title="$t('page.repaymentManage.title')">
      <SearchForm />
      <Grid>
       <template #action="{ row }">
          <Tag type="text" color="cyan" class="pointer" @click="downFile(row)">{{ $t('page.repaymentManage.fileDown') }}</Tag>
          <Tag type="text" color="processing" class="pointer" @click="showModel('view',row)">{{ $t('page.common.view') }}</Tag>
          <Popconfirm
              :title="$t('page.common.delTipTitle')"
              :ok-text="$t('page.common.confirm')"
              :cancel-text="$t('page.common.cancel')"
              @confirm="delInfo(row)"
              @cancel="cancel"
            >
              <Tag type="text" color="error" class="pointer" >{{ $t('page.common.delete') }}</Tag>
          </Popconfirm>
          <Tag type="text" color="warning" class="pointer" @click="showModel('check',row)">{{ $t('page.common.check') }}</Tag>
        </template>
      </Grid>
    </AnalysisChartCard>
    <Drawer  class="w-[800px]" :footer="false" :title="type == 'check' ? $t('page.common.check') : $t('page.common.view')">
      <CheckInfoTemp v-if="type == 'check'" ref="refInfoTemp" @handleModelEvent="handleModelEvent"/>
      <InfoTemp v-else ref="refInfoTemp" @handleModelEvent="handleModelEvent"/>
    </Drawer>
  </div>
</template>
