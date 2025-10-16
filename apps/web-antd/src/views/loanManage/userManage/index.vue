<script lang="ts" setup>
import { ref,onMounted,h,nextTick } from "vue";
import { Input, message,Button,Select,Tag,Tabs,Popconfirm  } from "ant-design-vue";
import { $t } from '#/locales';
import { getLoanUserList, } from '#/api'
import { AnalysisChartCard, useVbenDrawer } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { useVbenForm } from '#/adapter/form';
import InfoTemp from './component/info.vue'
import { handleIsCode } from '#/common'


const [Drawer, drawerApi] = useVbenDrawer();

//表格
const fromInfo = ref({
  page: 1,
  pageSize: 20,
  mobile:"",
  nickname:"",
  realName:"",
  email:"",
  channel:"",
  account:""
})


const gridOptions = {
  columns: [
    { field: 'account', title: $t('page.loanUser.account')},
    { field: 'realName', title: $t('page.loanUser.realName')},
    { field: 'nickname', title: $t('page.loanUser.nickname'),},
    { field: 'isDisable', title: $t('page.loanUser.isDisable') },
    { field: 'isNewUser', title: $t('page.loanUser.isNewUser') },
    { field: 'mobile', title: $t('page.loanUser.mobile') },
    { field: 'email', title: $t('page.loanUser.email') },
    { field: 'sn', title: $t('page.loanUser.sn') },
    { field: 'sex', title: $t('page.loanUser.sex') },
    {
      field: 'action',
      fixed: 'right',
      slots: { default: 'action' },
      title:$t('page.common.action'),
      width: 140,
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
  const { code,data,msg } = await getLoanUserList(params);
  if(!handleIsCode(code)){
    message.error(msg)
    return
  } 
  data.items = data.list || [];
  // console.log(data)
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
      fieldName: 'account',
      // 界面显示的label
      label: $t('page.loanUser.account'),
    },
     {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Input',
      // 对应组件的参数
      componentProps: {
        placeholder:  $t('page.common.placeholder'),
      },
      // 字段名
      fieldName: 'realName',
      // 界面显示的label
      label: $t('page.loanUser.realName'),
    },
    //  {
    //   // 组件需要在 #/adapter.ts内注册，并加上类型
    //   component: 'Input',
    //   // 对应组件的参数
    //   componentProps: {
    //     placeholder:  $t('page.common.placeholder'),
    //   },
    //   // 字段名
    //   fieldName: 'nickname',
    //   // 界面显示的label
    //   label: $t('page.loanUser.nickname'),
    // },
    //  {
    //   // 组件需要在 #/adapter.ts内注册，并加上类型
    //   component: 'Input',
    //   // 对应组件的参数
    //   componentProps: {
    //     placeholder:  $t('page.common.placeholder'),
    //   },
    //   // 字段名
    //   fieldName: 'email',
    //   // 界面显示的label
    //   label: $t('page.loanUser.email'),
    // },
    // {
    //   // 组件需要在 #/adapter.ts内注册，并加上类型
    //   component: 'Input',
    //   // 对应组件的参数
    //   componentProps: {
    //     placeholder:  $t('page.common.placeholder'),
    //   },
    //   // 字段名
    //   fieldName: 'mobile',
    //   // 界面显示的label
    //   label: $t('page.loanUser.mobile'),
    // },
  ],
  // 是否可展开
  showCollapseButton: false,
  submitButtonOptions: {
    content: $t('page.common.searchBtn'),
  },
  wrapperClass: 'grid-cols-2 md:grid-cols-3  md:grid-cols-5',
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
    nickname:"",
    realName:"",
    email:"",
    channel:"",
    account:""
  }
  await tableApi.reload();
}

const refInfoTemp = ref(null)
const type = ref('add')
const showModel = (typeValue,obj) => {
  type.value = typeValue;
  drawerApi.open();
  nextTick(() => {
    refInfoTemp.value.setInfoFunc(type,obj)
  })
}

const handleModelEvent = () => {
  drawerApi.close();
  tableApi.reload();
}
</script>

<template>
  <div class="p-20">
    <AnalysisChartCard class="w-100 mb-20 p-relative" :title="$t('page.loanManage.userManage')">
      <div class="flex">
        <SearchForm />
        <Button type="primary" class="ml-20" @click="showModel('add',null)">{{ $t('page.common.add') }}</Button>
      </div>
      <Grid>
        <template #action="{ row }">
          <Tag type="text" color="success" class="pointer" @click="showModel('edit',row)">{{ $t('page.common.edit') }}</Tag>
          <Tag type="text" color="processing" class="pointer" @click="showModel('view',row)">{{ $t('page.common.view') }}</Tag>
        </template>
      </Grid>
    </AnalysisChartCard>
    <Drawer  class="w-[800px]" :footer="false" :title="type == 'add' ? $t('page.common.add') : type == 'edit' ? $t('page.common.edit') :  $t('page.common.view')">
      <InfoTemp ref="refInfoTemp" @handleModelEvent="handleModelEvent"/>
    </Drawer>
  </div>
</template>
