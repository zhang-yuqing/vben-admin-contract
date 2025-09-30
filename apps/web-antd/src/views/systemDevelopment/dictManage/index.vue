<script lang="ts" setup>
import { ref,onMounted,h,nextTick } from "vue";
import { Input, message,Button,Select,Tag,Tabs,Popconfirm,Upload  } from "ant-design-vue";
import { $t } from '#/locales';
import { getDictList,getDictDetailList,delDictInfo,exportDictMulti,importDictMulti } from '#/api'
import { useVbenModal,AnalysisChartCard, useVbenDrawer } from '@vben/common-ui';
import type { VxeGridProps,UploadProps } from '#/adapter/vxe-table';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import InfoTemp from './component/info.vue' 
import DetailTemp from './component/detail.vue' 
import { exportJson,handleIsCode } from '#/common'
import Codemirror from "codemirror-editor-vue3";
const [Drawer, drawerApi] = useVbenDrawer();

const [Modal, modalApi] = useVbenModal();

const { TabPane } = Tabs;

//表格
const fromInfo = ref({
  page:{
    page: 1,
    size: 20
  },
  group: "",
  name:"",
})

//导航栏类型
const acitveTab = ref(null)
const tabList = ref([])
const getTabList = async () => {
  const { code,data,msg } = await getDictDetailList({dictCode: "dictGroup"});
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  tabList.value = data.list || []
  tabList.value.unshift({label: $t('page.dictManage.tab1'),value: ''})
  acitveTab.value = data.list[0]?.value
}


//导航栏切换
const selectTab = () => {
  // getTabList();
  fromInfo.value.group = acitveTab.value;
  tableApi.reload();
}




const gridOptions = {
  columns: [
    { type: 'checkbox', width: 50 },
    { field: 'id', title: $t('page.dictManage.id')},
    { field: 'name', title: $t('page.dictManage.name')},
    { field: 'code', title: $t('page.dictManage.code') },
    { field: 'body', title: $t('page.dictManage.text'),slots: { default: 'bodyInfo' } },
    { field: 'desc', title: $t('page.common.desc') },
    { field: 'structType', title: $t('page.dictManage.type'),slots: { default: 'structType' } },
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
const dictCodes = ref([])

const [Grid,tableApi] = useVbenVxeGrid({ gridOptions,
  // 事件配置：处理复选框相关事件
  gridEvents: {
     checkboxChange: (params) => {
      // 更新选中状态
      // selectedRows.value = params.records;
      // selectedCount.value = params.records.length;
      // lastAction.value = '选中变化';
      // 可在这里处理业务逻辑（如实时更新批量操作按钮状态）
      dictCodes.value = params.records.map(row => row.code);
      console.log('选中的行数据:', dictCodes.value);
      // console.log('选中的code:', params.records.map(row => row.code));
    },
    checkboxAll: async (params) => {
      dictCodes.value = params.records.map(row => row.code);
      // 全选/取消全选时触发
      // console.log('选中的code:', params.records.map(row => row.code));
    },
  }
});


const getList = async(params) => {
  const { code,data,msg } = await getDictList(params);
  if(!handleIsCode(code)){
    message.error(msg)
    return
  } 
  data.items = data.list || [];
  // console.log(data)
  return data
}

const type = ref('add')


const handleModelEvent = () => {
  tableApi.reload();
  drawerApi.close();
}

//删除
const delInfo = async (obj) => {
  const { code,msg } = await delDictInfo({id:obj.id})
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  message.success(msg)
  tableApi.reload();
}

const detailId = ref(null)
const refInfo =ref(null)
const refDetailTemp = ref(null)
const viewTitle = ref('')
const showModel = (typeValue,obj) => {
  type.value = typeValue;
  viewTitle.value = obj !== null ? $t('page.dictManage.name') +":" + obj.name + "         " + 
  $t('page.dictManage.code') +":" + obj.code + "          " + 
  $t('page.dictManage.group') + ":" + obj.group : '';
  drawerApi.open();
  nextTick(() => {
   typeValue == 'view' ? refDetailTemp.value.getInfo(typeValue,obj) : refInfo.value.getInfo(typeValue,obj)
  })
}

//查看
const viewInfo = (obj) => {
  type.value = "view";
  detailId.value = obj.id;
  drawerApi.open();
}

//自定义字典
const bodyValue = ref('')
const viewBody = (obj) => {
  bodyValue.value = obj.body;
  modalApi.open();
}


// 表格实例引用

const exportAllFunc = async (obj) => {
  const { code,data,msg} = await exportDictMulti({dictCodes:dictCodes.value});
  if(!handleIsCode(code)){
    message.error(msg);
    return;
  }
  exportJson($t('page.dictManage.fileName'),data.dicts)
}

const beforeUpload = (file: UploadProps['fileList'][number]) => {
  const isJpgOrPng = file.type === 'application/json';
  if (!isJpgOrPng) {
    message.error($t('page.common.upFileTip'));
    return false; // 阻止文件上传流程
  }
  return false
};
const handleChange = (info) => {
  console.log(info)
  const { file } = info;
  const fileInfo = file
  if(!fileInfo) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      importFile(e.target.result);
      // message.success($t('page.common.successStatus'))
    }catch (err) {
      message.error(err)
    }
  }
  reader.readAsText(fileInfo) 
};
const isNext = ref(0)
const importFile = async (val) => {
  isNext.value ++;
  console.log(isNext.value)
  const params = {
    modules:val
  }
  const { code,msg } = await importDictMulti(params)
  console.log(handleIsCode(code))
  if(!handleIsCode(code)){
    message.error(msg);
    return;
  }
  // message.success(msg);
  tableApi.reload();
}

const onSubmit = () => {
  tableApi.reload();
}

const onReset = () => {
  fromInfo.value.name = ""
  tableApi.reload();
}

onMounted(() => {
  getTabList();
})

</script>

<template>
  <div class="p-20">
    <AnalysisChartCard class="w-100 mb-20 p-relative" :title="$t('page.systemDevelopment.dict')">
      <div class="flex">
        <div class="w-40">
          <Input allow-clear class="mr-10" v-model:value="fromInfo.name" :placeholder="$t('page.userManage.placeholder')+$t('page.dictManage.name')"/>
        </div>
        <div class="w-60 ml-20">
          <div class="mb-10">
            <Button class="mr-20" type="default" @click="onReset">{{ $t('page.common.reset') }}</Button>
            <Button class="mr-20" type="primary" @click="onSubmit">{{ $t('page.common.searchBtn') }}</Button>
            <Button type="primary" @click="exportAllFunc" ghost class="mr-20">
              {{dictCodes.length == 0 ? $t('page.common.exportAll') : $t('page.common.exportSelect') }}
            </Button>
            <Upload 
              class="d-in-block"
              name="file"  
              :action="false"
              :multiple="false"
              :showUploadList="false"
              :before-upload="beforeUpload"
              @change="handleChange"
              >
              <Button type="primary" @click="importFunc" ghost class="mr-20">{{ $t('page.common.importText') }}</Button>
            </Upload>
            <Button type="primary" @click="showModel('add',null)">{{ $t('page.common.add') }}</Button>
          </div>
        </div>
      </div>
      
      <Tabs v-model:activeKey="acitveTab" @change="selectTab">
        <TabPane v-for="item in tabList" :tab="item.label" :key="item.value"></TabPane> 
      </Tabs>
      <Grid>
        <template #structType="{ row }">
          {{ row.structType == 1 ? $t('page.dictManage.list') : $t('page.dictManage.tree') }}
        </template>
        <template #bodyInfo="{ row }">
          <Tag :bordered="false" class="pointer" color="cyan" @click="viewBody(row)"> {{ $t('page.common.view') }} </Tag>
        </template>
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
    <Drawer class="w-[800px]" :footer="false" :title="type == 'add' ? $t('page.common.add') : type == 'edit' ? $t('page.common.edit') : viewTitle">
      <DetailTemp ref="refDetailTemp" v-if="type == 'view'" @handleModelEvent="handleModelEvent"/>
      <InfoTemp ref="refInfo" v-else @handleModelEvent="handleModelEvent"/>
    </Drawer>
    <Modal class="w-[600px]" :footer="false" :title="$t('page.common.view') + $t('page.dictManage.text')">
      <Codemirror v-model:value="bodyValue" :height="1000"></Codemirror>
    </Modal>
  </div>
</template>
<style lang="less" scoped>
:deep(.vxe-grid){
  padding: 8px 0;
}
</style>
