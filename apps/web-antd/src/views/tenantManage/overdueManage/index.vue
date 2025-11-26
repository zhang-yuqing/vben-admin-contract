<script lang="ts" setup>
import { ref,onMounted,h,nextTick,onUnmounted } from "vue";
import { Input, message,Button,Select,Tag,Tabs,Popconfirm,Alert,List,ListItem,ListItemMeta,Dropdown,Menu,MenuItem  } from "ant-design-vue";
import { notification } from 'ant-design-vue'
import { $t } from '#/locales';
import { getOverdueBlacklistUserList,delOverdueBlacklistUserInfo } from '#/api'
import { useVbenModal, AnalysisChartCard, useVbenDrawer } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { useVbenForm } from '#/adapter/form';
import InfoTemp from './component/info.vue'

import { useRouter } from 'vue-router';
const router = useRouter();

import { handleIsCode,handleTimestamp,downloadFile,handleTimesString,handleDateYYDDMM } from '#/common'
 
const [Modal, modalApi] = useVbenModal();
const tenantCode = localStorage.getItem("tenantCode");

//表格
const fromInfo = ref({
  page: 1,
  pageSize: 20,
})

const [Drawer, drawerApi] = useVbenDrawer();
const gridOptions = {
  columns: [
    { field: 'username', title: $t('page.overdueManage.name')},
    { field: 'phone', title: $t('page.overdueManage.phone')},
    { field: 'source', title: $t('page.overdueManage.source')},
    {
      field: 'action',
      fixed: 'right',
      // align: 'left',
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
        fromInfo.value.page = page.currentPage
        fromInfo.value.pageSize = page.pageSize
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
  const { code,data,msg } = await getOverdueBlacklistUserList(params);
  if(!handleIsCode(code)){
    message.error(msg)
    return
  } 
  let obj = {
    items:data.data || []
  };
  return obj
}

//搜索表单
const [SearchForm,{resetForm}] = useVbenForm({
  // 默认展开
  collapsed: false,
  // 所有表单项共用，可单独在表单内覆盖
  commonConfig: {
    // 所有表单项
    componentProps: {
      class: 'w-full',
    },
  },
  // 提交函数
  handleSubmit: onSubmit,
  handleReset: onReset,
  // 垂直布局，label和input在不同行，值为vertical
  // 水平布局，label和input在同一行
  layout: 'horizontal',
  schema: [
    {
      component: 'Input',
      componentProps: {
        placeholder:  $t('page.common.placeholder'),
      },
      fieldName: 'username',
      labelWidth: 80,
      label: $t('page.overdueManage.name'),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder:  $t('page.common.placeholder'),
      },
      fieldName: 'phone',
      labelWidth: 80,
      label: $t('page.overdueManage.phone'),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder:  $t('page.common.placeholder'),
      },
      fieldName: 'source',
      labelWidth: 80,
      label: $t('page.overdueManage.source'),
    },
  ],
  // 是否可展开
  showCollapseButton: false,
  submitButtonOptions: {
    content: $t('page.common.searchBtn'),
  },
  wrapperClass: 'grid-cols-4',
});
async function onSubmit(values) {
  let params = values
  // values.dateRangeList != undefined ? params.dateRange = {end:values.dateRangeList[1],start:values.dateRangeList[0]} : '';
  console.log(params)
  fromInfo.value = Object.assign({},fromInfo.value,params)
  await tableApi.reload();
}
async function onReset() {
  resetForm();
  fromInfo.value = {
    page: 1,
    pageSize: 20,
  }
  await tableApi.reload();
}



const refInfoTemp = ref(null)
const type = ref('add')
const showModel = (typeValue,obj) => {
  type.value = typeValue;
  drawerApi.open();
  console.log(typeValue)
  nextTick(() => {
    refInfoTemp.value.setInfoFunc(typeValue,obj)
  })
}

const handleModelEvent = () => {
  drawerApi.close();
  tableApi.reload();
}
//删除
const delInfo = async (obj) => {
  const { code,msg } = await delOverdueBlacklistUserInfo(obj.id)
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  message.success(msg)
  await tableApi.reload()
}
</script>

<template>
  <div class="p-20">
    <AnalysisChartCard class="w-100 mb-20 p-relative" :title="$t('page.overdueManage.title')">
      <div class="flex">
        <SearchForm />
        <Button type="primary" class="ml-20" @click="showModel('add',null)">{{ $t('page.common.add') }}</Button>
      </div>
      <Grid>
        <template #scheduledRepaymentDate="{ row }">
          {{ 
              handleDateYYDDMM(row.scheduledRepaymentDate)
           }}
         </template>
        <template #createTime="{ row }">
          {{ 
              handleTimesString(row.createTime)
           }}
         </template>
        <template #action="{ row }">
          <Tag type="text" color="processing" class="pointer" @click="showModel('view',row)">{{ $t('page.common.view') }}</Tag>
          <Tag type="text" color="success" class="pointer" v-if="row.tenantCode == tenantCode" @click="showModel('edit',row)">{{ $t('page.common.edit') }}</Tag>
          <Popconfirm
              :title="$t('page.common.delTipTitle')"
              :ok-text="$t('page.common.confirm')"
              :cancel-text="$t('page.common.cancel')"
              @confirm="delInfo(row)"
              @cancel="cancel"
            >
              <Tag type="text" color="error" v-if="row.tenantCode == tenantCode" class="pointer">{{ $t('page.common.delete') }}</Tag>
          </Popconfirm>
        </template>
      </Grid>
    </AnalysisChartCard>
    <Drawer  class="w-[800px]" :footer="false" :title="type == 'add' ? $t('page.common.add') : 
    type == 'edit' ? $t('page.common.edit') : $t('page.common.view')">
      <InfoTemp ref="refInfoTemp" @handleModelEvent="handleModelEvent"/>
    </Drawer>
  </div>
</template>
<style lang="less" scoped>

</style>
