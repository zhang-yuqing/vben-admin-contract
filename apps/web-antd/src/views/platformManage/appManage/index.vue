<script lang="ts" setup>
import { ref,onMounted,h,nextTick } from "vue";
import { Input, message,Button,Select,Tag,Tabs,Popconfirm  } from "ant-design-vue";
import { $t } from '#/locales';
import { getAllAppList,delAllAppInfo } from '#/api'
import { AnalysisChartCard, useVbenDrawer } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import AddProject from './component/info.vue'
import ModuleTemp from './component/moduleInfo.vue'
import { handleIsCode } from '#/common'

const [Drawer, drawerApi] = useVbenDrawer();

const { TabPane } = Tabs;
const acitveTab = ref<number>(1)

//表格
const fromInfo = ref<Object>({
  page:{
    page: 1,
    size: 20
  },
  name:"",
})

const gridOptions = {
  columns: [
    { field: 'id', title: $t('page.platformAppManage.id'),width: 60},
    { field: 'name', title: $t('page.platformAppManage.name')},
    { 
      field: 'type', 
      title: $t('page.platformAppManage.type'),
      slots: { default: 'type' },
    },
    { 
      field: 'subType', 
      title: $t('page.platformAppManage.typeName'),
      slots: { default: 'subType' },
    },
    { field: 'code', title: $t('page.platformAppManage.num') },
    { field: 'desc', title: $t('page.platformAppManage.desc') },
    {
      field: 'action',
      fixed: 'right',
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
  const { code,data,msg } = await getAllAppList(params);
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  // data.list?.forEach(item => {
  //   item.userName = item.user.userName
  // })
  data.items = data.list || [];
  console.log('data',data)
  return data
}

//搜索
const searchFunc = () => {
  getList(fromInfo.value);
  tableApi.reload();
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
  drawerApi.destroyOnClose()
}

//删除
const delInfo = async (obj) => {
  const { code,msg } = await delAllAppInfo({id:obj.id})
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

//模块管理
const refModuleInfo = ref(null)
const moduleInfoFunc = (obj) => {
  type.value = 'moduel'
  console.log(type.value)
  drawerApi.open();
  nextTick(() => {
    refModuleInfo.value.setInfoFunc(obj)
  })
}

</script>

<template>
  <div class="p-20">
    <AnalysisChartCard class="w-100 mb-20 p-relative" :title="$t('page.platformAppManage.title')">
      <div class="mb-10 flex">
        <div class="w-40 flex group-con">
          <Input allow-clear style="width:80%" class="mr-10" @change="clearInput" v-model:value="fromInfo.name" :placeholder="$t('page.userManage.placeholder')"/>
          <Button  style="width:20%" type="primary" @click="searchFunc">{{ $t('page.userManage.searchBtn') }}</Button>
        </div>
        <div class="w-60 text-right">
          <Button type="primary" @click="addBtn">{{ $t('page.common.add') }}</Button>
        </div>
      </div>
      <Grid>
       <template #type="{ row }">
         <!-- web:web页面 app:应用 mini:小程序 -->
        {{ row.type == 'web' ? $t('page.common.web') : row.type == 'app' ? $t('page.common.app') : $t('page.common.mini') }}
       </template>
       <template #subType="{ row }">
        <!-- 子类型 小程序(wx:微信小程序 ding:钉钉小程序) app(android,ios) -->
        {{ row.subType == 'web' ? $t('page.common.web') : 
           row.subType == 'wx' ? $t('page.common.wx') : 
           row.subType == 'ding' ? $t('page.common.ding') : 
           row.subType == 'android' ? $t('page.common.android') : $t('page.common.ios') }}
       </template>
       <template #action="{ row }">
          <Tag type="text" color="processing" class="pointer" @click="moduleInfoFunc(row)">{{ $t('page.platformManage.module') }}</Tag>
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
    <Drawer class="w-[800px]" :footer="false" :title="type == 'add' ? $t('page.common.add') : $t('page.common.edit')">
      <AddProject :detailId="detailId" v-if="type != 'moduel'" ref="refInfo" @handleModelEvent="handleModelEvent"/>
      <ModuleTemp v-else ref="refModuleInfo" @handleModelEvent="handleModelEvent"/>
    </Drawer>
  </div>
</template>
<style lang="less" scoped>
:deep(.vxe-grid){
  padding: 8px 0;
}
</style>
