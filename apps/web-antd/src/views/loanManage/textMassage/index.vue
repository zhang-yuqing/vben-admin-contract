<script lang="ts" setup>
import { ref,onMounted,h,nextTick } from "vue";
import { Input, message,Button,Select,Tag,Tabs,Popconfirm  } from "ant-design-vue";
import { $t } from '#/locales';
import { getSMSTextList,getTenantList } from '#/api'
import { AnalysisChartCard, useVbenDrawer } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { useVbenForm } from '#/adapter/form';
import InfoTemp from './component/info.vue'
import { handleIsCode,handleTimestamp } from '#/common'


import { CountTo } from 'vue3-count-to'; // 局部导入
const [Drawer, drawerApi] = useVbenDrawer();

//表格
const fromInfo = ref({
  page: 1,
  pageSize: 20,
  mobile:"",
  sendStatus:"",
  tenantCode:"",
})


const gridOptions = {
  columns: [
    { field: 'tenantCode', title: $t('page.loanTextMsg.tenantCode') },
    { field: 'mobile', title: $t('page.loanTextMsg.mobile')},
    { field: 'content', title: $t('page.loanTextMsg.content')},
    { field: 'results', title: $t('page.loanTextMsg.results'),},
    { field: 'checkNum', title: $t('page.loanTextMsg.checkNum') },
    { field: 'isVerify', title: $t('page.loanTextMsg.isVerify'), slots: { default: 'isVerify' }, },
    { field: 'sendStatus', title: $t('page.loanTextMsg.sendStatus'), slots: { default: 'sendStatus' }, },
    { field: 'sendTime', title: $t('page.loanTextMsg.sendTime'), slots: { default: 'sendTime' }, },
    {
      field: 'action',
      fixed: 'right',
      slots: { default: 'action' },
      title:$t('page.common.action'),
      width: 60,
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

const smsInfo = ref(0)
const getList = async(params) => {
  const { code,data,msg } = await getSMSTextList(params);
  if(!handleIsCode(code)){
    message.error(msg)
    return
  } 
  data.items = data.smsList || [];
  smsInfo.value = data.total
  // console.log(data)
  return data
}


//获取租户列表
const tenantData = ref([])
const getTenant = async () => {
  const { code,data,msg } = await getTenantList({page:{page:1,size:9999999}})
  if(!handleIsCode(code)){
    message.error(msg)
    return;
  }
  tenantData.value = data.list?.map(item => {return {label:item.name,value:item.code}});
  updateSchema([
     {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Select',
      // 对应组件的参数
      componentProps: {
        placeholder: $t('page.common.selectPlaceholder'),
        options:tenantData.value,
        onChange: (value) => {
          console.log(value)
        },
      },
      fieldName: 'tenantCode',
      label: $t('page.loanTextMsg.tenantCode'), 
    },
  ])
}

//搜索表单
const [SearchForm,{resetForm,updateSchema}] = useVbenForm({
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
      fieldName: 'mobile',
      // 界面显示的label
      label: $t('page.loanTextMsg.mobile'),
      labelWidth: 50, // 设置标签宽度为 120px
    },
     {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Select',
      // 对应组件的参数
      componentProps: {
        placeholder:  $t('page.common.placeholder'),
         options:[
          {
            label: $t('page.common.successStatus'),
            value: 1
          },
          {
            label: $t('page.common.errorStatus'),
            value: 2
          },
         ],
      },
      // 字段名
      fieldName: 'sendStatus',
      // 界面显示的label
      label: $t('page.loanTextMsg.sendStatus'),
       labelWidth: 60, // 设置标签宽度为 120px
    },
    {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Select',
      // 对应组件的参数
      componentProps: {
        placeholder: $t('page.common.selectPlaceholder'),
        options:tenantData.value,
        // onChange: (value) => {
        // },
      },
      fieldName: 'tenantCode',
      label: $t('page.loanTextMsg.tenantCode'), 
       labelWidth: 60, // 设置标签宽度为 120px
    },
    
  ],
  // 是否可展开
  showCollapseButton: false,
  submitButtonOptions: {
    content: $t('page.common.searchBtn'),
  },
  wrapperClass: 'grid-cols-4 md:grid-cols-5',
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
    mobile:"",
    sendStatus:"",
    tenantCode:"",
  }
  await tableApi.reload();
}

const refInfoTemp = ref(null)
const showModel = (obj) => {
  drawerApi.open();
  nextTick(() => {
    refInfoTemp.value.setInfoFunc(obj)
  })
}

onMounted(() => {
  getTenant()
})
</script>

<template>
  <div class="p-20">
    <AnalysisChartCard class="w-100 mb-20 p-relative" :title="$t('page.loanManage.textMassage')">
      
      <div class="flex">
        <SearchForm />
      </div>
      <div class="pl-10">
        <!-- <Tag color="success"> {{ $t('page.loanStatistics.total') + "：&nbsp;" + smsInfo + "&nbsp;" + $t('page.loanStatistics.articleText') }} </Tag> -->
        <Tag color="success"> 
          {{  $t('page.loanStatistics.total') }} :
          <CountTo :startVal="0" :endVal="smsInfo" :duration="2000"></CountTo>
          {{  $t('page.loanStatistics.articleText') }}
        </Tag>
      </div>
      <Grid>
        <template #isVerify="{ row }">
          {{ row.isVerify == 1 ? $t('page.common.yes') : $t('page.common.no') }}
        </template>
        <template #sendStatus="{ row }">
          {{ row.sendStatus == 2 ? $t('page.common.errorStatus') : $t('page.common.successStatus') }}
        </template>
        <template #sendTime="{ row }">
          {{ handleTimestamp(row.sendTime) }}
        </template>
        <template #action="{ row }">
          <Tag type="text" color="processing" class="pointer" @click="showModel(row)">{{ $t('page.common.view') }}</Tag>
        </template>
      </Grid>
    </AnalysisChartCard>
    <Drawer  class="w-[800px]" :footer="false" :title="$t('page.common.view')">
      <InfoTemp ref="refInfoTemp" />
    </Drawer>
  </div>
</template>
