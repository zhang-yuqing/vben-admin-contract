<script lang="ts" setup>
import { ref,onMounted,h } from "vue";
import { Input, message,Button,Select,Tag,Tabs,Popconfirm  } from "ant-design-vue";
import { $t } from '#/locales';
import { getLoginList } from '#/api'
import { AnalysisChartCard, useVbenDrawer } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { useVbenForm } from '#/adapter/form';
import { handleIsCode,handleTimestamp } from '#/common'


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
        // return await getList(params)
      },
    },
  },
  rowConfig: {
    isHover: true,
  },
};

const [Grid,tableApi] = useVbenVxeGrid({ gridOptions });
const getList = async(params) => {
  const { code,data,msg } = await getLoginList(params);
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  data.items = data.list;
  console.log(data)
  return data
}


</script>

<template>
  <div>
    <AnalysisChartCard class="w-100 mb-20 p-relative" :title="$t('page.contractStatistics.title')">
      <SearchForm />
      <Grid>
       <!-- <template #createdTime="{ row }">
        {{ handleTimestamp(row.createdTime) }}
        </template> -->
      </Grid>
    </AnalysisChartCard>
  </div>
</template>
