
<script lang="ts" setup>
import { ref,onMounted,h,defineProps,watch,defineExpose } from "vue";
import { Input, message,Button,Select,Tag,Tabs,InputSearch, Upload,Table,Image,Radio,Card,RadioGroup,RadioButton,Checkbox,Spin,TabPane } from "ant-design-vue";
import { CloseCircleOutlined,PlusOutlined,LeftSquareOutlined,RightSquareOutlined } from '@ant-design/icons-vue';
import { $t } from '#/locales';

import type { VxeGridProps } from '#/adapter/vxe-table';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { useVbenModal, VbenButton, useVbenDrawer } from '@vben/common-ui';
import { useVbenForm, z  } from '#/adapter/form';
import { getProjectAuthList,delMultiProjectAuth,setCreateProjectAuth,
delProjectAuth,setProjectAuth,getUserList,getRoleList } from '#/api' 
import { handleTimestamp,handleIsCode } from '#/common'


const emit = defineEmits<{ select: [string] }>();

const props = defineProps({
  projectId:{
    type: String,
    default: null
  },
})

//搜索
const projectId = ref(null)
const fromInfo = ref({
  targetType:'role',
  projectID: projectId.value == null ? props.projectId : projectId.value,
  targetID: '',
  page:{
    page: 1,
    size: 20
  }
})
const gridOptions = {
  columns: [
    { 
      field: 'projectID', 
      title:'', 
      type: 'checkbox',
      width: 50,
     },
    { 
      field: 'targetID', 
      title: $t('page.userManage.modelRoleName'),
      slots: { default: 'targetID' },
    },
    { 
      field: 'authType', 
      title: $t('page.common.authLevel'),
      slots: { default: 'authType' },
   },
    { 
      field: 'updatedTime', 
      title: $t('page.common.updateTime'),
      slots: { default: 'updatedTime' },
    },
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
        params.targetID == '' ? delete params.targetID : ''
        return await getList(params)
      },
    },
  },
  rowConfig: {
    isHover: true,
  },
};
const [Grid,tableApi] = useVbenVxeGrid({ gridOptions });

const getList = async (params) => {
  const {code,data,msg} = await getProjectAuthList(params)
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  // let list = [];
  // data.list?.forEach(item => {
  //   let obj = {...item,...item.user}
  //   list.push(obj)
  // })
  data.items = data.list;
  return data
}

const cancelAuth = async(type,obj) => {
  const params = {
    "targetIDs": [],
    "targetType":  fromInfo.value.targetType,
    "projectID": fromInfo.value.projectID
  }
  const records = tableApi.grid.getCheckboxRecords();
  const ids = records.map(item => item.targetID);
  params.targetIDs = type == 'single' ? [ obj.targetID ] : ids
  const { code,msg } = await delMultiProjectAuth(params);
  if(!handleIsCode(code)){
    message.error(msg)
    return;
  }
  message.success(msg)
  await tableApi.reload();
  // console.log(params)
}

const allRoleData = ref([])
const getRole = async () => {
  const { code,data,msg } = await getRoleList();
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  allRoleData.value = data.list;
}

const setTableFunc = async(obj) => {
  fromInfo.value = obj;
  await tableApi.reload();
  // console.log("组件内方法被调用")
}

const handleRoleFunc = (id) => {
  let name = "";
  let arr = allRoleData.value?.filter(item => item.id == id);
  name = arr[0]?.name
  return name;
}

defineExpose({
  setTableFunc
})

onMounted(async() => {
  await getRole()
})
// 监听对象类型 props（需要深度监听）
watch(() => props.projectId,
  (newVal, oldVal) => {
    // console.log('projectId 变化:', newVal, oldVal);
    projectId.value = newVal;
  },
  { deep: true } // 深度监听对象内部属性变化
);

</script>
<template>
  <div class="con">
   <Grid>
    <template #targetID="{ row }">
      <div> {{ handleRoleFunc(row.targetID) }} </div>
    </template>
    <template #authType="{ row }">
      <div> {{ row.authType == 1 ? $t('page.common.managementAuth') : row.authType == 2 ? $t('page.common.readWriteAuth') : $t('page.common.readAuth') }} </div>
    </template>
    <template #updatedTime="{ row }">
      <div> {{ handleTimestamp(row.updatedTime) }} </div>
    </template>
    <template #action="{ row }">
      <Tag type="text" color="error" class="pointer" @click="cancelAuth('single',row)" >{{ $t('page.common.delAuth') }}</Tag>
    </template>
   </Grid>
  </div>
</template>
