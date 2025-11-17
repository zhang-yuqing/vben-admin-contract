<script lang="ts" setup>
import { ref,onMounted,h,nextTick,onUnmounted } from "vue";
import { Input, message,Button,Select,Tag,Tabs,Popconfirm,Alert  } from "ant-design-vue";
import { notification } from 'ant-design-vue'
import { $t } from '#/locales';
import { getUserAuthenticationList, } from '#/api'
import { useVbenModal, AnalysisChartCard, useVbenDrawer } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { useVbenForm } from '#/adapter/form';
import InfoTemp from './component/info.vue'
import CheckInfoTemp from './component/checkInfo.vue'

import { handleIsCode,handleTimestamp } from '#/common'
 
import { useRoute, useRouter } from 'vue-router';
const route = useRoute();
const router = useRouter();

const [Modal, modalApi] = useVbenModal();

//表格
const fromInfo = ref({
  page: 1,
  pageSize: 20,
  tenantCode:localStorage.getItem("tenantCode"),
  mobile: ""
})

const [Drawer, drawerApi] = useVbenDrawer();
const gridOptions = {
  columns: [
    { field: 'realName', title: $t('page.authentication.username')},
    { field: 'mobile', title: $t('page.authentication.phone')},
    { field: 'status', title: $t('page.common.status'),  slots: { default: 'status' } }, 
    {
      field: 'action',
      fixed: 'right',
      slots: { default: 'action' },
      title:$t('page.common.action'),
      width: 130,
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
  const { code,data,msg } = await getUserAuthenticationList(params);
  if(!handleIsCode(code)){
    message.error(msg)
    return
  } 
  data.items = data.list || [];
  // console.log(data)
  // let data = {items:null}
  // data.items = [
  //   {username: "cs",phone: "123456",status: 2}
  // ]
  return data
}

//搜索表单
const [SearchForm,{resetForm,setValues}] = useVbenForm({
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
      fieldName: 'realName',
      // 界面显示的label
      labelWidth: 50,
      label: $t('page.authentication.username'),
    },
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
      labelWidth: 50,
      label: $t('page.authentication.phone'),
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
    tenantCode:localStorage.getItem("tenantCode"),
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



//审核
const showCheckModel = () => {
    modalApi.open();
}

onMounted(() => {
  if(route.query.userMobile){
    setValues({mobile: route.query.userMobile});
    fromInfo.value.mobile = route.query.userMobile;
    tableApi.reload();
  }
})
</script>

<template>
  <div class="p-20">
    <AnalysisChartCard class="w-100 mb-20 p-relative" :title="$t('page.authentication.title')">
      <div class="flex">
        <SearchForm />
        <!-- <Button type="primary" class="ml-20" @click="showModel('add',null)">{{ $t('page.common.add') }}</Button> -->
      </div>
      <Grid>
         <template #status="{ row }">
          {{ 
              row.status == 1 ? $t('page.common.unverified') : 
              row.status == 2 ? $t('page.common.pendingReview') : 
              row.status == 3 ? $t('page.common.verified') : $t('page.common.authFailure')
           }}
         </template>
          
        <template #action="{ row }">
          <!-- <Tag type="text" color="success" class="pointer" @click="showModel('edit',row)">{{ $t('page.common.edit') }}</Tag> -->
          <Tag type="text" color="processing" class="pointer" @click="showModel('view',row)">{{ $t('page.common.view') }}</Tag>
          <!-- <Popconfirm
              :title="$t('page.common.delTipTitle')"
              :ok-text="$t('page.common.confirm')"
              :cancel-text="$t('page.common.cancel')"
              @confirm="delInfo(row)"
              @cancel="cancel"
            >
              <Tag type="text" color="error" class="pointer" >{{ $t('page.common.delete') }}</Tag>
          </Popconfirm> -->
           <Tag type="text" color="warning" class="pointer" v-if="row.status == 2" @click="showModel('check',row)">{{ $t('page.common.check') }}</Tag>
        </template>
      </Grid>
    </AnalysisChartCard>
    <Drawer  class="w-[800px]" :footer="false" :title="type == 'add' ? $t('page.common.add') : 
    type == 'edit' ? $t('page.common.edit') :  type == 'check' ? $t('page.common.check') : $t('page.common.view')">
      <CheckInfoTemp v-if="type == 'check'" ref="refInfoTemp" @handleModelEvent="handleModelEvent"/>
      <InfoTemp v-else ref="refInfoTemp" @handleModelEvent="handleModelEvent"/>
    </Drawer>
  </div>
</template>
<style lang="less" scoped>
.hint{
  max-height: 500px;
  overflow: hidden;
  overflow-y: auto;
}
.view-file{
  min-height: 200px;
  max-height: 500px;
  overflow: hidden;
  overflow-y: auto;
}
</style>
