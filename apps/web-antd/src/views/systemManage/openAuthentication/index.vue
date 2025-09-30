<script lang="ts" setup>
import { ref,onMounted,h,nextTick } from "vue";
import { Input, message,Button,Select,Tag,Tabs,Popconfirm  } from "ant-design-vue";
import { $t } from '#/locales';
import { getOpenAccessList,delOpenAccessInfo } from '#/api'
import { AnalysisChartCard, useVbenDrawer } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import AddProject from './component/info.vue'
import { handleIsCode } from '#/common'
const [Drawer, drawerApi] = useVbenDrawer();

const { TabPane } = Tabs;
const acitveTab = ref<number>(1)

//表格
const fromInfo = ref<Object>({
  page:{
    page: 1,
    size: 20
  }
})

const gridOptions = {
  columns: [
    { field: 'id', title: $t('page.openAuthentication.num')},
    { field: 'code', title: $t('page.openAuthentication.code')},
    { field: 'userName', title: $t('page.openAuthentication.user') },
    { field: 'userID', title: $t('page.openAuthentication.userID') },
    { field: 'ipRange', title: $t('page.openAuthentication.ip') },
    { field: 'desc', title: $t('page.departmentManage.desc') },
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
  const { code,data,msg } = await getOpenAccessList(params);
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  data.list?.forEach(item => {
    item.userName = item.user.userName
  })
  data.items = data.list || [];
  // console.log(data)
  return data
}

const type = ref('add')
//新增
const addBtn = () => {
  type.value = "add";
  drawerApi.open();
  nextTick(() => {
    refInfo.value.resetFunc()
  })
  
}

const handleModelEvent = () => {
  tableApi.reload();
  drawerApi.close();
}

//删除
const delInfo = async (obj) => {
  const { code,msg } = await delOpenAccessInfo({id:obj.id})
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  message.success(msg)
  tableApi.reload();
}

const detailId = ref(null)
const refInfo =ref(null)
const editInfo = (obj) => {
  type.value = "edit";
  detailId.value = obj.id;
  drawerApi.open();
  nextTick(() => {
    refInfo.value.getOpenAuthInfo(obj)
  })
}

</script>

<template>
  <div class="p-20">
    <AnalysisChartCard class="w-100 mb-20 p-relative" :title="$t('page.openAuthentication.title')">
      <div class="mb-10">
        <Button type="primary" @click="addBtn">{{ $t('page.common.add') }}</Button>
      </div>
      <Grid>
       <template #action="{ row }">
          <Tag type="text" color="success" class="pointer" @click="editInfo(row)">{{ $t('page.common.edit') }}</Tag>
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
    <Drawer class="w-[600px]" :footer="false" :title="type == 'add' ? $t('page.common.add') : $t('page.common.edit')">
      <AddProject :detailId="detailId" ref="refInfo" @handleModelEvent="handleModelEvent"/>
    </Drawer>
  </div>
</template>
<style lang="less" scoped>
:deep(.vxe-grid){
  padding: 8px 0;
}
</style>
