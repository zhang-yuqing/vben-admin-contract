<script lang="ts" setup>
import { ref,onMounted,h } from "vue";
import { Input, message,Button,Select,Tag,Tabs,Popconfirm  } from "ant-design-vue";
import { $t } from '#/locales';
import { getOperList } from '#/api'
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
    { field: 'createdTime', title: $t('page.operationLog.time'),slots: { default: 'createdTime' }},
    { field: 'operName', title: $t('page.operationLog.name')},
    { field: 'businessType', title: $t('page.operationLog.type'),slots: { default: 'businessType' } },
    { field: 'operUserName', title: $t('page.operationLog.user') },
    { field: 'userID', title: $t('page.operationLog.id') },
    { field: 'operIpAddr', title: $t('page.operationLog.ip')},
    // { field: 'appCode', title: $t('page.operationLog.address')},
    { field: 'appCode', title: $t('page.operationLog.code')},
    { field: 'deviceCount', title: $t('page.operationLog.state')},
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
  const { code,data,msg } = await getOperList(params);
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  data.items = data.list;
  console.log(data)
  return data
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
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Input',
      // 对应组件的参数
      componentProps: {
        placeholder:  $t('page.common.placeholder'),
      },
      // 字段名
      fieldName: 'operUserName',
      // 界面显示的label
      label: $t('page.operationLog.user'),
    },
     {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Input',
      // 对应组件的参数
      componentProps: {
        placeholder:  $t('page.common.placeholder'),
      },
      // 字段名
      fieldName: 'userID',
      // 界面显示的label
      label: $t('page.operationLog.id'),
    },
    {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Input',
      // 对应组件的参数
      componentProps: {
        placeholder:  $t('page.common.placeholder'),
      },
      // 字段名
      fieldName: 'operName',
      // 界面显示的label
      label: $t('page.operationLog.name'),
    },
    {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Select',
      componentProps: {
        allowClear: true,
        filterOption: true,
        // 1 GET 2 POST 3 HEAD 4 OPTIONS 5 PUT 6 DELETE 7 TRACE 8 CONNECT 9 其它
        options: [
          {label: $t('page.common.add'),value: 1},
          {label: $t('page.common.updateTip'),value: 2},
          {label: $t('page.common.delete'),value: 3},
          {label: $t('page.common.view'),value: 4},
          {label: $t('page.common.other'),value: 5},
        ],
        placeholder: $t('page.common.selectPlaceholder'),
        showSearch: true,
      },
      // 字段名
      fieldName: 'businessType',
      // 界面显示的label
      label: $t('page.operationLog.type'),
    },
     {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Input',
      // 对应组件的参数
      componentProps: {
        placeholder:  $t('page.common.placeholder'),
      },
      // 字段名
      fieldName: 'appCode',
      // 界面显示的label
      label: $t('page.operationLog.code'),
    },
  ],
  // 是否可展开
  showCollapseButton: false,
  submitButtonOptions: {
    content: $t('page.common.searchBtn'),
  },
  wrapperClass: 'grid-cols-2 md:grid-cols-3',
});
async function onSubmit(values) {
  let params = values
  fromInfo.value = Object.assign({},fromInfo.value,params)
  await tableApi.reload();
}
async function onReset() {
  resetForm();
  fromInfo.value = {
      // withAdminUser:true,
      // isGetAll: true,
      page:{
        page: 1,
        size: 20
      }
  }
  await tableApi.reload();
}

const childrenType = ref('add')
//新增
const projectId = ref(null)
const btnFunc = (type,obj) => {
  childrenType.value = type;
  obj == null ? '' : projectId.value = obj.projectID
  drawerApi.open();
}
</script>

<template>
  <div>
    <AnalysisChartCard class="w-100 mb-20 p-relative" :title="$t('page.projectManage.title')">
      <SearchForm />
      <Grid>
        <template #createdTime="{ row }">
         {{ handleTimestamp(row.createdTime) }}
        </template>
        <template #businessType="{ row }">
         {{ row.businessType === "1" ? $t('page.common.add') : 
            row.businessType === "2" ? $t('page.common.updateTip') : 
            row.businessType === "3" ? $t('page.common.delete'): $t('page.common.view')
         }}
        </template>
      </Grid>
    </AnalysisChartCard>
  </div>
</template>
<style lang="less" scoped>
:deep(.vxe-grid){
  padding: 8px 0;
}
</style>
