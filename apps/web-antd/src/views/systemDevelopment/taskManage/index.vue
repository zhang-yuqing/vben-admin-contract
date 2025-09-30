<script lang="ts" setup>
import { ref,onMounted,h,nextTick } from "vue";
import { Input, message,Button,Select,Tag,Tabs,Popconfirm,Upload  } from "ant-design-vue";
import { $t } from '#/locales';
import { getJobTaskGroupList,delJobTaskGroupInfo } from '#/api'
import { useVbenModal,AnalysisChartCard, useVbenDrawer } from '@vben/common-ui';
import type { VxeGridProps,UploadProps } from '#/adapter/vxe-table';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import InfoTemp from './component/info.vue'
import DetailTemp from './component/detail.vue'
import { handleIsCode } from '#/common'
const [Drawer, drawerApi] = useVbenDrawer();


//表格
const fromInfo = ref({
  page:{
    page: 1,
    size: 20
  },
  group: "",
  name:"",
})



const gridOptions = {
  columns: [
    { field: 'code', title: $t('page.taskManage.code')},
    { field: 'name', title: $t('page.taskManage.name')},
    { field: 'type', title: $t('page.taskManage.type') },
    { field: 'subType', title: $t('page.taskManage.type1'),},
    { field: 'priority', title: $t('page.taskManage.level') },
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
const [Grid,tableApi] = useVbenVxeGrid({ gridOptions})
const getList = async(params) => {
  const { code,data,msg } = await getJobTaskGroupList(params);
  if(!handleIsCode(code)){
    message.error(msg)
    return
  } 
  data.items = data.list || [];
  // console.log(data)
  return data
}


//删除
const delInfo = async (obj) => {
  const { code,msg } = await delJobTaskGroupInfo({id:obj.id})
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  message.success(msg)
  tableApi.reload();
}

const type = ref('add')
const refInfo = ref(null)
const refDetailTemp = ref(null)
const showModel = (typeValue,obj) => {
  type.value = typeValue;
  drawerApi.open();
  nextTick(() => {
    typeValue == 'view' ? refDetailTemp.value.getInfoFunc(obj) : refInfo.value.getInfo(typeValue,obj)
  })
}

const handleModelEvent = () => {
  drawerApi.close();
  tableApi.reload();
}

</script>

<template>
  <div class="p-20">
    <AnalysisChartCard class="w-100 mb-20 p-relative" :title="$t('page.systemDevelopment.task')">
      <div class="mb-10 flex">
        <div class="w-40 flex group-con">
          <Input allow-clear style="width:80%" class="mr-10" @change="clearInput" v-model:value="fromInfo.name" :placeholder="$t('page.userManage.placeholder')+$t('page.moduleManage.name')"/>
          <Button  style="width:20%" type="primary" @click="searchFunc">{{ $t('page.userManage.searchBtn') }}</Button>
        </div>
        <div class="w-60 text-right">
          <Button type="primary" @click="showModel('add',null)">{{ $t('page.common.add') }}</Button>
        </div>
      </div>
      <Grid>
        <!-- <template #structType="{ row }">
          {{ row.structType == 1 ? $t('page.dictManage.list') : $t('page.dictManage.tree') }}
        </template>
        <template #bodyInfo="{ row }">
          <Tag :bordered="false" class="pointer" color="cyan" @click="viewBody(row)"> {{ $t('page.common.view') }} </Tag>
        </template> -->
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
          <Tag type="text" color="processing" class="pointer" @click="showModel('view',row)">{{ $t('page.common.view') }}</Tag>
        </template>
      </Grid>
    </AnalysisChartCard>
    <Drawer class="w-[800px]" :footer="false" :title="type == 'add' ? $t('page.common.add') : type == 'edit' ? $t('page.common.edit') :  $t('page.taskManage.title')">
      <DetailTemp ref="refDetailTemp" v-if="type == 'view'" @handleModelEvent="handleModelEvent"/>
      <InfoTemp ref="refInfo" v-else @handleModelEvent="handleModelEvent"/>
    </Drawer>
  </div>
</template>
