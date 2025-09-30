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
    { field: 'createdTime', title: $t('page.loginLog.time'),slots: { default: 'createdTime' }},
    { field: 'userName', title: $t('page.loginLog.user')},
    { field: 'userID', title: $t('page.loginLog.id') },
    { field: 'loginLocation', title: $t('page.loginLog.addres') },
    { field: 'browser', title: $t('page.loginLog.type') },
    { field: 'ipAddr', title: $t('page.loginLog.ip')},
    { field: 'msg', title: $t('page.loginLog.state')},
    { field: 'appCode', title: $t('page.loginLog.code')},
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
  const { code,data,msg } = await getLoginList(params);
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
      label: $t('page.loginLog.user'),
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
      label: $t('page.loginLog.id'),
    },
     {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Input',
      // 对应组件的参数
      componentProps: {
        placeholder:  $t('page.common.placeholder'),
      },
      // 字段名
      fieldName: 'operLocation',
      // 界面显示的label
      label: $t('page.loginLog.addres'),
    },
     {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Input',
      // 对应组件的参数
      componentProps: {
        placeholder:  $t('page.common.placeholder'),
      },
      // 字段名
      fieldName: 'operIpAddr',
      // 界面显示的label
      label: $t('page.loginLog.ip'),
    },
     {
      component: 'RangePicker',
      defaultValue: undefined,
      fieldName: 'dateRangeList',
      label:  $t('page.loginLog.time'),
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
      label: $t('page.loginLog.code'),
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
  values.dateRangeList != undefined ? params.dateRange = {end:values.dateRangeList[1],start:values.dateRangeList[0]} : '';
  console.log(params)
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
 
</script>

<template>
  <div>
    <AnalysisChartCard class="w-100 mb-20 p-relative" :title="$t('page.projectManage.title')">
      <SearchForm />
      <Grid>
       <template #createdTime="{ row }">
        {{ handleTimestamp(row.createdTime) }}
          <!-- <Tag type="text" color="success" @click="btnFunc('view',row)" class="pointer">{{ $t('page.common.view') }}</Tag>
          <Popconfirm
              :title="$t('page.common.delTipTitle')"
              :ok-text="$t('page.common.confirm')"
              :cancel-text="$t('page.common.cancel')"
              @confirm="delInfo(row)"
              @cancel="cancel"
            >
              <Tag type="text" color="error" class="pointer" >{{ $t('page.common.delete') }}</Tag>
          </Popconfirm> -->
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
