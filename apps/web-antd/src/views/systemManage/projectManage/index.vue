<script lang="ts" setup>
import { ref,onMounted,h } from "vue";
import { Input, message,Button,Select,Tag,Tabs,Popconfirm  } from "ant-design-vue";
import { $t } from '#/locales';
import { getProjectList,delProjectInfo } from '#/api'
import { AnalysisChartCard, useVbenDrawer } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { useVbenForm } from '#/adapter/form';
import AddProject from './component/project.vue'
import ProjectDetail from './component/detail.vue'
import { handleIsCode } from '#/common'


const [Drawer, drawerApi] = useVbenDrawer();

const { TabPane } = Tabs;
const acitveTab = ref<number>(1)

//表格
const fromInfo = ref<Object>({
  withAdminUser:true,
  isGetAll: true,
  page:{
    page: 1,
    size: 20
  }
})

const gridOptions = {
  columns: [
    { field: 'projectID', title: $t('page.projectManage.id')},
    { field: 'projectName', title: $t('page.projectManage.name')},
    { field: 'userName', title: $t('page.projectManage.administrator') },
    { field: 'isSysCreated', title: $t('page.projectManage.systemCreation') },
    { field: 'areaCount', title: $t('page.projectManage.regions') },
    { field: 'deviceCount', title: $t('page.projectManage.devices')},
    {
      field: 'action',
      fixed: 'right',
      slots: { default: 'action' },
      title:$t('page.common.action'),
      width: 150,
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
  const { code,data,msg } = await getProjectList(params);
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  let list = data.list?.map(item => {
    item.userName = item.adminUser.userName
    return item
  })
  data.items = list;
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
      fieldName: 'projectName',
      // 界面显示的label
      label: $t('page.projectManage.name'),
    },
     {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Input',
      // 对应组件的参数
      componentProps: {
        placeholder:  $t('page.common.placeholder'),
      },
      // 字段名
      fieldName: 'projectID',
      // 界面显示的label
      label: $t('page.projectManage.id'),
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
  let params = {
    projectName : values.projectName,
    projectIDs : [ values.projectID ]
  }
  fromInfo.value = Object.assign({},params,fromInfo.value)
  await tableApi.reload();
}
async function onReset() {
  resetForm();
  fromInfo.value = {
      withAdminUser:true,
      isGetAll: true,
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

//删除
const delInfo = async (obj) => {
  const { code,msg } = await delProjectInfo({projectID:obj.projectID})
  if(!handleIsCode(code)){
    message.error(msg);
    return;
  }
  message.success(msg);
  await tableApi.reload();
}

const handleModelEvent = async () => {
  drawerApi.close();
  await tableApi.reload();
}
</script>

<template>
  <div>
    <AnalysisChartCard class="w-100 mb-20 p-relative" :title="$t('page.projectManage.title')">
      <div class="mb-10">
        <Button type="primary" @click="btnFunc('add',null)">{{ $t('page.common.add') }}</Button>
      </div>
      <SearchForm />
      <Grid>
       <template #action="{ row }">
          <Tag type="text" color="success" @click="btnFunc('view',row)" class="pointer">{{ $t('page.common.view') }}</Tag>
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
    <Drawer class="w-[1000px]" :footer="false" :title="childrenType == 'add' ? $t('page.common.add') : $t('page.common.view')">
      <AddProject v-if="childrenType == 'add'" @handleModelEvent="handleModelEvent"/>
      <ProjectDetail v-else :projectId="projectId"></ProjectDetail>
    </Drawer>
  </div>
</template>
<style lang="less" scoped>
:deep(.vxe-grid){
  padding: 8px 0;
}
</style>
