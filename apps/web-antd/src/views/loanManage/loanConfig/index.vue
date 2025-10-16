<script lang="ts" setup>
import { ref,onMounted,h,nextTick } from "vue";
import { Input, message,Button,Select,Tag,Tabs,Popconfirm,Upload  } from "ant-design-vue";
import { $t } from '#/locales';
import { getLoanConfigList,delLoanConfigInfo,getTenantList } from '#/api'
import { useVbenModal,AnalysisChartCard, useVbenDrawer } from '@vben/common-ui';
import type { VxeGridProps,UploadProps } from '#/adapter/vxe-table';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { useVbenForm } from '#/adapter/form';
import InfoTemp from './component/info.vue'
// import MultilangTemp from './component/multilang.vue'
import { handleIsCode } from '#/common'
const [Drawer, drawerApi] = useVbenDrawer();


//表格
const fromInfo = ref({
  page: 1,
  pageSize: 20,
  name: "",
  // tenantCode: ""
})
 
const gridOptions = {
  columns: [
    { field: 'tenantCode', title: $t('page.loanTextMsg.tenantCode')},
    { field: 'name', title: $t('page.loanConfig.name'),}, 
    { field: 'type', title: $t('page.loanConfig.type')},
    { field: 'value', title: $t('page.loanConfig.value'),}, 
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
  const { code,data,msg } = await getLoanConfigList(params);
  if(!handleIsCode(code)){
    message.error(msg)
    return
  } 
  data.items = data.omitempty || [];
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
    labelClass: "label-style",
    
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
      fieldName: 'name',
      // 界面显示的label
      label: $t('page.loanConfig.name'),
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
    },
  ],
  // 是否可展开
  showCollapseButton: false,
  submitButtonOptions: {
    content: $t('page.common.searchBtn'),
  },
  wrapperClass: 'grid-cols-2 md:grid-cols-3 md:grid-cols-5',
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
    name: "",
    // tenantCode: ""
  }
  await tableApi.reload();
}

//删除
const delInfo = async (obj) => {
  const { code,msg } = await delLoanConfigInfo(obj.id)
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  message.success(msg)
  tableApi.reload();
}

const type = ref('add')
const refInfo = ref(null)
const refMultilangTemp = ref(null)
const showModel = (typeValue,obj) => {
  type.value = typeValue;
  drawerApi.open();
  nextTick(() => {
    typeValue == 'view' ?  refMultilangTemp.value.setInfoFunc(typeValue,obj) : refInfo.value.setInfoFunc(typeValue,obj)
  })
}

const handleModelEvent = () => {
  drawerApi.close();
  tableApi.reload();
}

onMounted(() => {
  getTenant();
})

</script>

<template>
  <div class="p-20">
    <AnalysisChartCard class="w-100 mb-20 p-relative" :title="$t('page.loanManage.loanConfig')">
      <div class="flex">
        <SearchForm />
        <Button type="primary" class="ml-20" @click="showModel('add',null)">{{ $t('page.common.add') }}</Button>
      </div>
      <Grid>
        <template #action="{ row }">
          <Tag type="text" color="success" class="pointer" @click="showModel('edit',row)">{{ $t('page.common.edit') }}</Tag>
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
    <Drawer class="w-[800px]" :footer="false" :title="type == 'add' ? $t('page.common.add') : type == 'edit' ? $t('page.common.edit') :  $t('page.languageManage.multilang')">
      <!-- <MultilangTemp ref="refMultilangTemp" v-if="type == 'view'" @handleModelEvent="handleModelEvent"/>-->
      <InfoTemp ref="refInfo" @handleModelEvent="handleModelEvent"/> 
    </Drawer>
  </div>
</template>
<style lang="less" scoped>
.label-style{
  width: 50px;
}
</style>
