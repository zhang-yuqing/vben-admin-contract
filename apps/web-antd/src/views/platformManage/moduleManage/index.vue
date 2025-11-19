<script lang="ts" setup>
import { ref,onMounted,h,nextTick } from "vue";
import { Input, message,Button,Select,Tag,Tabs,Popconfirm,Upload,Dropdown,Menu,MenuItem,  } from "ant-design-vue";
import { $t } from '#/locales';
import { getModuleList,delModuleInfo,exportModuleMulti,importModuleMulti } from '#/api'
import { AnalysisChartCard, useVbenDrawer } from '@vben/common-ui';
import type { VxeGridProps,UploadProps } from '#/adapter/vxe-table';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { exportJson,convertProxyToFile,handleIsCode } from '#/common'

import FileTemp from './component/fileInfo.vue'
import subchildrenInfo from './component/subchildrenInfo.vue'
import ModuleTemp from './component/moduleInfo.vue'

const [Drawer, drawerApi] = useVbenDrawer();

const { TabPane } = Tabs;
const acitveTab = ref<number>(1)

//表格
const fromInfo = ref<Object>({
  page:{
    page: 1,
    size: 20,
    // orders: [{
    //   sort: 0
    // }]
  },

  name:"",
})

//选择导出数据
const moduleCodes = ref([])

const gridOptions = {
  columns: [
    { type: 'checkbox', width: 50 },
    { field: 'id', title: $t('page.moduleManage.id'),width: 60},
    { field: 'name', title: $t('page.moduleManage.name')},
    { 
      field: 'code', 
      title: $t('page.moduleManage.code'), 
    },
    { 
      field: 'path', 
      title: $t('page.moduleManage.path'), 
    },
    // { field: 'type', title: $t('page.moduleManage.appType') },
    // { field: 'subType', title: $t('page.moduleManage.type') },
    { 
      field: 'type', 
      title: $t('page.moduleManage.appType'),
      slots: { default: 'type' },
    },
    { 
      field: 'subType', 
      title: $t('page.moduleManage.type'),
      slots: { default: 'subType' },
    },
    { field: 'order', title: $t('page.moduleManage.sort') },
    { field: 'desc', title: $t('page.moduleManage.desc') },
    {
      field: 'action',
      fixed: 'right',
      align: 'left',
      slots: { default: 'action' },
      title:$t('page.common.action'),
      width: 260,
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

const exportFileName = ref('')

const [Grid,tableApi] = useVbenVxeGrid({ gridOptions,
  // 事件配置：处理复选框相关事件
  gridEvents: {
     checkboxChange: (params) => {
      // 更新选中状态
      // selectedRows.value = params.records;
      // selectedCount.value = params.records.length;
      // lastAction.value = '选中变化';
      // 可在这里处理业务逻辑（如实时更新批量操作按钮状态）
      moduleCodes.value = params.records.map(row => row.code);
      // console.log('选中的行数据:', params.records);
      // console.log('选中的code:', params.records.map(row => row.code));
    },
    checkboxAll: async (params) => {
      moduleCodes.value = params.records.map(row => row.code);
      // 全选/取消全选时触发
      // console.log('选中的code:', params.records.map(row => row.code));
    },
  }
});
const getList = async(params) => {
  const { code,data,msg } = await getModuleList(params);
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
const refModuleTemp = ref(null)
//新增
const addBtn = () => {
  type.value = "add";
  drawerApi.open();
  nextTick(() => {
    refModuleTemp.value.getInfo(type.value)
  })
  
}

const handleModelEvent = () => {
  tableApi.reload();
  drawerApi.close();
  // drawerApi.destroyOnClose()
}

//删除
const delInfo = async (obj) => {
  const { code,msg } = await delModuleInfo({id:obj.id})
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
    refModuleTemp.value.getInfo(type.value,obj)
  })
}

//菜单管理
const subInfo = ref(null)
const refSubIndexTemp = ref(null)
const moduleMenuFunc = (obj) => {
  subInfo.value = obj;
  type.value = "menu";
  drawerApi.open();
  nextTick(() => {
    refSubIndexTemp.value.setInfoFunc(obj)
  })
}

const moduleName = ref('');
const moduleCode = ref('')

//导入导出
const refFileTemp = ref(null)
const moduleFileFunc = (obj) => {
  type.value = "module";
  moduleName.value = obj.name;
  moduleCode.value = obj.code;
  drawerApi.open();
  nextTick(() => {
    refFileTemp.value.setInfo(obj)
  })
}

// 表格实例引用
const gridRef = ref(null);

const exportAllFunc = async (obj) => {
  exportFileName.value = moduleCodes.value.length == 1 ? moduleCodes.value[0] : $t('page.moduleManage.moduleList');
  const { code,data,msg} = await exportModuleMulti({moduleCodes:moduleCodes.value});
  if(!handleIsCode(code)){
    message.error(msg);
    return;
  }
  exportJson(exportFileName.value,data.modules)
}

const cancelModelEvent = () => {
  drawerApi.close();
}
// //模块管理
// const refModuleInfo = ref(null)
// const moduleInfoFunc = (obj) => {
//   type.value = 'moduel'
//   console.log(type.value)
//   drawerApi.open();
//   nextTick(() => {
//     refModuleInfo.value.setInfoFunc(obj)
//   })
// }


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
  const { code,msg } = await importModuleMulti(params)
  console.log(handleIsCode(code))
  if(!handleIsCode(code)){
    message.error(msg);
    return;
  }
  // message.success(msg);
  tableApi.reload();
}

</script>

<template>
  <div class="p-20">
    <AnalysisChartCard class="w-100 mb-20 p-relative" :title="$t('page.moduleManage.title')">
      <div class="mb-10 flex">
        <div class="w-40 flex group-con">
          <Input allow-clear style="width:80%" class="mr-10" @change="clearInput" v-model:value="fromInfo.name" :placeholder="$t('page.userManage.placeholder')+$t('page.moduleManage.name')"/>
          <Button  style="width:20%" type="primary" @click="searchFunc">{{ $t('page.userManage.searchBtn') }}</Button>
        </div>
        <div class="w-60 text-right">
          <Button type="primary" @click="exportAllFunc" ghost class="mr-20">
            {{moduleCodes.length == 0 ? $t('page.common.exportAll') : $t('page.common.exportSelect') }}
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
          <Button type="primary" @click="addBtn">{{ $t('page.common.add') }}</Button>
        </div>
      </div>
      <Grid ref="gridRef">
       <template #type="{ row }">
         <!-- 类型 1. 内部页面 2，iframe内嵌 3，外部链接跳转 4，微前端 -->
        <!-- {{ row.type == 1 ? $t('page.moduleManage.type1') : 
          row.type == 2 ? $t('page.moduleManage.type2') : 
         row.type == 3 ? $t('page.moduleManage.type3') : 
         $t('page.moduleManage.type4') }} {
            label: $t('page.common.web'),
            value: 1,
          },
          {
            label: $t('page.common.mini'),
            value: 2,
          },
          {
            label: $t('page.common.app'),
            value: 3,
          },-->
          {{ row.type == 1 ? $t('page.common.web') : 
            row.type == 2 ?  $t('page.common.mini') : $t('page.common.app')}}
         <!-- {{ row.type == 1 ? $t('page.common.webText') : 
            row.type == 2 ?  $t('page.common.iframeText') :
            row.type == 3 ?  $t('page.common.externalUrl') :  $t('page.common.microWeb') }} -->
       </template>
       <template #subType="{ row }">
        <!-- {{ row.subType == 1 ? $t('page.common.webText') : 
            row.subType == 2 ?  $t('page.common.iframeText') :
            row.subType == 3 ?  $t('page.common.externalUrl') :  $t('page.common.microWeb') }} -->
        {{ row.subType == 1 ? $t('page.moduleManage.type1') : 
          row.subType == 2 ? $t('page.moduleManage.type2') : 
         row.subType == 4 ? $t('page.moduleManage.type3') : 
         $t('page.moduleManage.type4') }}
       </template>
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
          <Dropdown>
            <Tag type="text" color="lime" class="pointer">{{ $t('page.common.more') }}</Tag>
            <template #overlay>
              <Menu>
                <MenuItem>
                  <Tag type="text" color="orange" class="pointer" @click="moduleFileFunc(row)">{{ $t('page.common.IEText') }}</Tag>
                </MenuItem>
                <MenuItem>
                  <Tag type="text" color="lime" class="pointer" v-if="row.subType !== 2 && row.subType !== 4" @click="moduleMenuFunc(row)">{{ $t('page.moduleManage.menu') }}</Tag>
                </MenuItem>
              </Menu>
            </template>
          </Dropdown>
          
        </template>
      </Grid>
    </AnalysisChartCard>
    <Drawer class="w-[800px]" 
      :footer="false" 
      :title="type == 'add' ? $t('page.common.add') : 
      type == 'edit' ? $t('page.common.edit') : 
      type == 'menu' ? $t('page.moduleManage.modelTitle') : 
      $t('page.moduleManage.name') + '&nbsp;:&nbsp;' + moduleName + '&nbsp;&nbsp;&nbsp&nbsp;&nbsp;&nbsp;&nbsp&nbsp;' +  $t('page.moduleManage.code') + '&nbsp;:&nbsp;' + moduleCode ">
      <ModuleTemp ref="refModuleTemp" v-if="type == 'add' || type == 'edit'" @handleModelEvent="handleModelEvent" />
      <div v-else-if="type == 'menu'">
        <subchildrenInfo ref="refSubIndexTemp" @handleModelEvent="handleModelEvent" />
      </div>
      <FileTemp ref="refFileTemp" v-else @handleModelEvent="handleModelEvent" @cancelModelEvent="cancelModelEvent" />
    </Drawer>
  </div>
</template>
<style lang="less" scoped>
:deep(.vxe-grid){
  padding: 8px 0;
}
.d-in-block{
  display: inline-block;
}
</style>
