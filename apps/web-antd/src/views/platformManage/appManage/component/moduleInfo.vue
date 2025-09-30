<script lang="ts" setup>
import { ref,onMounted,h,defineProps,watchEffect,watch,nextTick } from "vue";
import { Input, message,Button,Select,Tag,Tabs, Upload,Table,Image,Switch,Alert } from "ant-design-vue";
import { CloseCircleOutlined,PlusOutlined,LeftSquareOutlined,RightSquareOutlined,ExclamationCircleOutlined,MinusSquareOutlined } from '@ant-design/icons-vue';
import { $t } from '#/locales';

import { useVbenForm, z  } from '#/adapter/form';

import { getTenantAppModuleList,updateAppAuth,getAppAuth } from '#/api'

const emit = defineEmits<{ select: [string] }>();

const tenantCode = localStorage.getItem('tenantCode');

import { handleTimestamp,handleIsCode } from '#/common'


//获取租户应用模块列表

const tableColumns = ref([
  {key:'id', dataIndex: 'name', title: $t('page.common.moduleName') },
  {key:'id',dataIndex: 'type', title: $t('page.common.moduleType') },
  {key:'id',dataIndex: 'path', title: $t('page.common.modulePath') },
  {key:'id',dataIndex: 'url', title: $t('page.common.moduleUrl') },
  {key:'id',dataIndex: 'desc', title: $t('page.common.moduleDesc') },
])


const tableData = ref([])



const getAppList = async () => {
  const {code,data,msg} = await getTenantAppModuleList({"code":tenantCode,"appCode":"core"})
  if(!handleIsCode(code)){
    message.error(msg);
    return;
  }
  data.list?.forEach(item => {
    item.type = item.type == 1 ? $t('page.common.webText') : 
    item.type == 2 ?  $t('page.common.iframeText') :
    item.type == 3 ?  $t('page.common.externalUrl') :  $t('page.common.microWeb')
  })
  
  // data.list?.forEach(item => {
  //   item.path = item.path == 'system' ? 'systemManage' : item.path
  // })
  tableData.value = data.list
  
}
const appCode = ref('')


const setInfoFunc = async (obj) => {
  appCode.value = obj.code;
  selectedRowKeys.value.length = 0;
  selectData.value.length = 0;
  await getAuth(obj.code)
}

//获取权限
const selectData = ref([])
const getAuth = async (val) => {

  const { code,data,msg } = await getAppAuth({code:val});
  if(!handleIsCode(code)){
    message.error(msg)
    return;
  }
  // await nextTick(); // 等待表格渲染
  selectData.value = data.moduleCodes || []; 
  setTimeout(() => {
    setValueInfo()
  },500)
}
const selectedRowKeys = ref([])
const rowFunc = {
  type: 'checkbox',
  defaultSelectedRowKeys: selectedRowKeys.value,
  onChange: async (selectedRowKeys, selectedRows) => {
    // console.log(selectedRowKeys)
    const pathList = new Set(selectedRowKeys)
    const arr = tableData.value.filter(item => pathList.has(item.id))
    const codes = arr.map(item => item.code);
    const params = {
      code:appCode.value,
      moduleCodes:codes
    }
    const { code,msg } = await updateAppAuth(params)
    if(!handleIsCode(code)){
      message.error(msg)
      return;
    }
    message.success(msg)
    // console.log(`selectedRowKeys: ${selectedRowKeys}`, 'selectedRows: ', selectedRows);
  },
  onSelect: async (record,selected) => {
    if(!selected){
      // await delMoudelInfo(record.path)
    }
  }
};


const setValueInfo = () => {
  const ids = tableData.value.filter(item => selectData.value.includes(item.code)).map(obj => obj.id);
  console.log(ids)
  ids.forEach(item => {
    selectedRowKeys.value.push(item)
  })
  console.log(selectedRowKeys.value)
  // return record.code
}

defineExpose({
  setInfoFunc
})

onMounted(async() => {
  await getAppList()
})


</script>


<template>
  <div class="con">
    <Button @click="setValueInfo">手动赋值</Button>
    <!-- :row-key="(record) => record.code"  -->
     <Table :row-selection="rowFunc" :pagination="false" 
      :row-key="(record) => record.id" 
      :columns="tableColumns" 
      :data-source="tableData"></Table>
  </div>
</template>
