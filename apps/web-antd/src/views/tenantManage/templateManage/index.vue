<script lang="ts" setup>
import { ref,onMounted,h,nextTick } from "vue";
import { Input, message,Button,Select,Tag,Tabs,Popconfirm,Dropdown,Menu,MenuItem,  } from "ant-design-vue";
import { $t } from '#/locales';
import { getUserApplicationContractList,delUserApplicationContractInfo } from '#/api'
import { AnalysisChartCard, useVbenDrawer } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { useVbenForm } from '#/adapter/form';
import InfoTemp from './component/info.vue'
import { handleIsCode,handleTimestamp ,downloadFile} from '#/common'


//表格
const fromInfo = ref({
  page: 1,
  pageSize: 20,
  tenantCode:localStorage.getItem("tenantCode"),
})

const [Drawer, drawerApi] = useVbenDrawer();
const gridOptions = {
  columns: [
    { field: 'title', title: $t('page.contractManage.name')},
    { field: 'status', title: $t('page.feedback.status'),slots: { default: 'status' }},
    { field: 'description', title: $t('page.contractManage.tempNote')},
    { field: 'createTime', title: $t('page.userManage.createTime'),slots: { default: 'createTime' }}, 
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
  const { code,data,msg } = await getUserApplicationContractList(params);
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
      fieldName: 'title',
      // 界面显示的label
      labelWidth: 120,
      label: $t('page.contractManage.name'),
    },
  ],
  // 是否可展开
  showCollapseButton: false,
  submitButtonOptions: {
    content: $t('page.common.searchBtn'),
  },
  wrapperClass: 'grid-cols-2 md:grid-cols-3 lg:grid-cols-2 xl:grid-cols-2',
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


//删除
const delInfo = async (obj) => {
  const { code,msg } = await delUserApplicationContractInfo(obj.id)
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  message.success(msg)
  await tableApi.reload()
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

const handleModelEvent = () => {
  drawerApi.close();
  tableApi.reload();
}

</script>

<template>
  <div class="p-20">
    <AnalysisChartCard class="w-100 mb-20 p-relative" :title="$t('page.contractManage.templete')">
      <div class="flex">
        <SearchForm />
        <Button type="primary" class="ml-20" @click="showModel('add',null)">{{ $t('page.common.add') }}</Button>
      </div>
      <Grid>
        <template #status="{ row }">
          {{ row.status == 1 ? $t('page.contractManage.state') :
           row.status == 2 ? $t('page.common.enable') : $t('page.common.forbidden')}}
        </template>
        <template #createTime="{ row }">
          {{ handleTimestamp(row.createTime) }}
        </template>
        <template #action="{ row }">
          <!-- <Tag type="text" color="cyan" class="pointer" @click="downFile(row)">{{ $t('page.contractManage.tempDown') }}</Tag>
          <Tag type="text" color="success" class="pointer" @click="showModel('edit',row)">{{ $t('page.common.edit') }}</Tag>
          <Tag type="text" color="processing" class="pointer" @click="showModel('view',row)">{{ $t('page.common.view') }}</Tag> -->
          <Popconfirm
              :title="$t('page.common.delTipTitle')"
              :ok-text="$t('page.common.confirm')"
              :cancel-text="$t('page.common.cancel')"
              @confirm="delInfo(row)"
              @cancel="cancel"
            >
              <Tag type="text" color="error" class="pointer" >{{ $t('page.common.delete') }}</Tag>
          </Popconfirm>
          <Dropdown>
            <Tag type="text" color="lime" class="pointer">{{ $t('page.common.more') }}</Tag>
            <template #overlay>
              <Menu>
                <MenuItem>
                  <Tag type="text" color="cyan" class="pointer" @click="downFile(row)">{{ $t('page.contractManage.tempDown') }}</Tag>
                </MenuItem>
                <MenuItem>
                  <Tag type="text" color="success" class="pointer" @click="showModel('edit',row)">{{ $t('page.common.edit') }}</Tag>
                </MenuItem>
                <MenuItem>
                  <Tag type="text" color="processing" class="pointer" @click="showModel('view',row)">{{ $t('page.common.view') }}</Tag>
                </MenuItem>
              </Menu>
            </template>
          </Dropdown>
        </template>
      </Grid>
    </AnalysisChartCard>
    <Drawer  class="w-[1000px]" :footer="false" :title="type == 'add' ? $t('page.common.add') : type == 'edit' ? $t('page.common.edit') :  $t('page.common.view')">
      <InfoTemp ref="refInfoTemp" @handleModelEvent="handleModelEvent"/>
    </Drawer>
  </div>
</template>
