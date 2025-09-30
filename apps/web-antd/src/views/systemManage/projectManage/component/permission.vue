
<script lang="ts" setup>
import { ref,onMounted,h,defineProps,watch,nextTick } from "vue";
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
import RoleTable from './roleTable.vue'


const emit = defineEmits<{ select: [string] }>();

const [Modal, modalApi] = useVbenModal();

const props = defineProps({
  projectId:{
    type: String,
    default: '1'
  },
})


//搜索
const projectId = ref(null)
const fromInfo = ref({
  targetType:'user',
  projectID: projectId.value == null ? props.projectId : projectId.value,
  targetID: '',
  page:{
    page: 1,
    size: 20
  }
})

const onSearch = async () => {
  await tableApi.reload()
}


// 存储选中用户
const selectedUser = ref<number[]>([]);

const gridOptions = {
  columns: [
    { 
      field: 'projectID', 
      title:'', 
      type: 'checkbox',
      width: 50,
     },
    { field: 'userName', title: $t('page.common.userNo') },
    { field: 'phone', title: $t('page.common.userPhone')},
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


//新增用户权限
const modelAllData = ref([])

//新增角色权限
const modelAllRoleTable = ref([])
const modelRoleColumns = ref([
  { key: 'userID', dataIndex: 'userName', title: $t('page.userManage.userName')},
  { key: 'userID', dataIndex: 'phone', title: $t('page.common.userPhone')},
  { key: 'userID', dataIndex: 'email', title: $t('page.userManage.modelEmail')},
])
const selectedData = ref([])
const selectedTable = ref([])
const rowSelection = {
  onChange: (selectedRowKeys, selectedRows) => {
    selectedTable.value = selectedRows;
    // console.log(`selectedRowKeys: ${selectedRowKeys}`, 'selectedRows: ', selectedRows);
  },
};

const allData = ref([])

const getList = async (params) => {
  const {code,data,msg} = await getProjectAuthList(params)
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  let list = [];
  data.list?.forEach(item => {
    let obj = {...item,...item.user}
    list.push(obj)
  })
  data.items = list;
  allData.value = list; 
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

const roleTableRef = ref(null)

//切换导航栏
const swithTabFunc = async () => {
  if(fromInfo.value.targetType == 'role'){
    nextTick(() => {
      roleTableRef.value.setTableFunc(fromInfo.value)
    })
  }
  // tableApi.reload()
  allCount.value = 0;
  selectCount.value = 0;
  allData.value = [];
  modelAllData.value = [];
  selectedData.value = [];
  selectedTable.value = [];
  fromInfo.value.targetType == 'user' ? 
  modelRoleColumns.value = [
    { key: 'userID', dataIndex: 'userName', title: $t('page.userManage.userName')},
    { key: 'userID', dataIndex: 'phone', title: $t('page.common.userPhone')},
    { key: 'userID', dataIndex: 'email', title: $t('page.userManage.modelEmail')},
  ]
  : modelRoleColumns.value = [
      { key: 'userID', dataIndex: 'name', title: $t('page.userManage.modelRoleName')},
      { key: 'userID', dataIndex: 'desc', title: $t('page.common.desc')},
    ];
  await getList(fromInfo.value);

}

//新增授权

const allCount = ref(0);
const selectCount = ref(0);
const backupAllData = ref([])
const backupSelectedData = ref([])
const searchAllValue = ref('')
const searchSelectValue = ref('')
const addAuth = async () => {
  modalApi.open();
  searchAllValue.value = "";
  searchSelectValue.value = "";
  const { code,data,msg } = fromInfo.value.targetType == 'user' ? await getUserList() : await getRoleList();
  if(!handleIsCode(code)){
    message.error(msg);
    return;
  }
  // fromInfo.value.targetType == 'user' ? modelAllData.value = data.list 
  // : modelAllRoleTable.value = data.list;
  let list = [];
  let datas = [];
  if(fromInfo.value.targetType == "user"){
    const Ids = new Set(allData.value.map(item => item.userID));
    list = data.list.filter(item => !Ids.has(item.userID));
  }else{
    const idData = new Set(allData.value.map(item => Number(item.targetID)));
    list = data.list.filter(item => !idData.has(item.id));
    datas = data.list.filter(item => idData.has(item.id));
    // console.log(list,datas)

  }
  // console.log(data.list,allData.value)
  selectedData.value = fromInfo.value.targetType == "user" ? allData.value : datas;
  modelAllData.value = selectedData.value.length == 0 ? data.list : list;
  allCount.value = modelAllData.value.length;
  selectCount.value = selectedData.value.length;
  backupAllData.value = modelAllData.value;
  backupSelectedData.value = selectedData.value;
}


const delSelectedEvent = () => {
  let list = selectedTable.value.concat(modelAllData.value)
  modelAllData.value = filterDataFunc(list);
  selectedData.value = headleData(selectedData.value,list);
  allCount.value = modelAllData.value.length;
  selectCount.value = selectedData.value.length;
  selectedTable.value = [];
}

const addSelectedEvent = () => {
  // console.log(selectedTable.value)
  let list = selectedTable.value.concat(selectedData.value)
  selectedData.value = filterDataFunc(list);
  modelAllData.value = headleData(modelAllData.value,list);
  // console.log(modelAllData.value)
  allCount.value = modelAllData.value.length;
  selectCount.value = selectedData.value.length;
  selectedTable.value = [];
}

//授权级别
const [BaseForm, formApi] = useVbenForm({
  showDefaultActions:false,
  // 所有表单项共用，可单独在表单内覆盖
  commonConfig: {
    // 所有表单项
    componentProps: {
      class: 'w-full',
    },
  },
  // 使用 tailwindcss grid布局
  // 提交函数
  // handleSubmit: onSubmit,
  // 垂直布局，label和input在不同行，值为vertical
  layout: 'horizontal',
  // 水平布局，label和input在同一行
  schema: [
    {
      component: 'Select',
      componentProps: {
        allowClear: true,
        filterOption: true,
        options: [
          {
            label: $t('page.common.managementAuth'),
            value: 1,
          },
          {
            label: $t('page.common.readWriteAuth'),
            value: 2,
          },
          {
            label: $t('page.common.readAuth'),
            value: 3,
          },
        ],
        placeholder: $t('page.common.selectPlaceholder'),
        showSearch: true,
      },
      fieldName: 'authType',
      label: $t('page.common.authLevel'),
      rules: 'required',
    },
  ],
  wrapperClass: 'grid-cols-1 md:grid-cols-2',
});
 

//数组去重
const filterDataFunc = (list) => {
  const idSet = new Set();
  const uniqueArr = list.filter(item => {
    // 如果id未出现过，添加到Set并保留该对象
    const type = fromInfo.value.targetType == "user" ? item.userID : item.id;
    if (!idSet.has(type)) {
      idSet.add(type);
      return true;
    }
    return false;
  });
  return uniqueArr
}
//过滤相同的数据
const headleData = (arr1,arr2) => {
  // 1. 提取b数组中的所有id并转为Set（优化查询效率）
  const bIds =  fromInfo.value.targetType == "user" ? new Set(arr2.map(item => item.userID)) : new Set(arr2.map(item => item.id));
  // 2. 过滤a数组，保留id不在b中的对象
  const result =  fromInfo.value.targetType == "user" ? arr1.filter(item => !bIds.has(item.userID)) :  arr1.filter(item => !bIds.has(item.id));
  return result;
}

//保存权限设置
const submitInfo = async () => {
  let values = await formApi.getValues()

  if(!values.authType){
    let tip = $t('page.common.selectPlaceholder') + $t('page.common.authLevel')
    message.error(tip)
    return
  }
  let targetID = fromInfo.value.targetType == "user" ? selectedData.value?.map(item => item.userID) : selectedData.value?.map(item => item.id);
  const params = {
    authType:values.authType,
    "targetID": targetID,
    "targetType":  fromInfo.value.targetType,
    "projectID": fromInfo.value.projectID
  }
  const {code,msg} = await setCreateProjectAuth(params);
  if(!handleIsCode(code)){
    message.error(msg);
    return
  }
  message.success(msg);
  modalApi.close();
  fromInfo.value.targetType == 'user' ? await tableApi.reload() : nextTick(() => {roleTableRef.value.setTableFunc(fromInfo.value)})
}

const onModelSearch = (type) => {
  if(type == 'all'){
    // console.log(backupAllData.value,backupSelectedData.value)
    if(fromInfo.value.targetType == 'user'){
      modelAllData.value = searchAllValue.value == '' ? backupAllData.value : backupAllData.value.filter(item => item.userName.indexOf(searchAllValue.value) != -1)
      return;
    }
    modelAllData.value = searchAllValue.value == '' ? backupAllData.value : backupAllData.value.filter(item => item.name.indexOf(searchAllValue.value) != -1)
    return;
  }
  if(fromInfo.value.targetType == 'user'){
    selectedData.value = searchSelectValue.value == '' ? backupSelectedData.value : backupSelectedData.value.filter(item => item.userName.indexOf(searchSelectValue.value) != -1)
    return;
  }
  selectedData.value = searchSelectValue.value == '' ? backupSelectedData.value : backupSelectedData.value.filter(item => item.name.indexOf(searchSelectValue.value) != -1)
}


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
    <Tabs v-model:activeKey="fromInfo.targetType" @change="swithTabFunc">
      <TabPane key="user" :tab="$t('page.projectManage.userAuth')">
        <div class="flex">
          <div class="w-30 mr-20">
            <InputSearch
              v-model:value="fromInfo.targetID"
              :placeholder="$t('page.userManage.userID')"
              enter-button
              @search="onSearch"
            />
          </div>
          <div class="w-50">
            <Button type="default mr-20" @click="cancelAuth('multi')">{{ $t('page.common.delAuth') }}</Button>
            <Button type="primary" @click="addAuth">{{ $t('page.common.addAuth') }}</Button>
          </div>
        </div>
        <div class="mt-10">
          <Grid>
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
      </TabPane>
      <TabPane key="role" :tab="$t('page.projectManage.roleAuth')">
        <div class="flex">
          <div class="w-30 mr-20">
            <InputSearch
              v-model:value="fromInfo.targetID"
              :placeholder="$t('page.roleManage.roleId')"
              enter-button
              @search="onSearch"
            />
          </div>
          <div class="w-50">
            <Button type="default mr-20" @click="cancelAuth('multi')">{{ $t('page.common.delAuth') }}</Button>
            <Button type="primary" @click="addAuth">{{ $t('page.common.addAuth') }}</Button>
          </div>
        </div>
        <div class="mt-10">
          <RoleTable ref="roleTableRef" :projectId="fromInfo.projectId"/>
        </div>
      </TabPane>
    </Tabs>
    <Modal class="w-[1000px]" :footer="false" :title="$t('page.common.add')"> 
      <div class="w-100 flex">
        <div class="w-50 mr-10">
          <Card :title="allCount + $t('page.common.allDataTitle')">
            <div class="search mb-10">
              <InputSearch
                v-model:value="searchAllValue"
                :placeholder="$t('page.common.placeholder')"
                enter-button
                @search="onModelSearch('all')"
              />
            </div>
            <div v-if="fromInfo.targetType == 'user'">
              <Table :row-selection="rowSelection" :pagination="false" :scroll="{ y: 500 }" 
              :rowKey="(record => record.userID)" :columns="modelRoleColumns" 
              :data-source="modelAllData"></Table>
            </div>
            <div v-else>
              <Table :row-selection="rowSelection" :pagination="false" :scroll="{ y: 500 }" 
              :rowKey="(record => record.id)" :columns="modelRoleColumns" 
              :data-source="modelAllData"></Table>
            </div>
          </Card>
        </div>
        <div class="directive text-center">
          <div class="mb-10 pointer" @click="delSelectedEvent"><LeftSquareOutlined /></div>
          <div class="mt-10 pointer" @click="addSelectedEvent"><RightSquareOutlined /></div>
        </div>
        <div class="w-50 ml-10">
          <Card :title="selectCount + $t('page.common.selectDataTitle')">
            <div class="search mb-10">
              <InputSearch
                v-model:value="searchSelectValue"
                :placeholder="$t('page.common.placeholder')"
                enter-button
                @search="onModelSearch('single')"
              />
            </div>
            <div v-if="fromInfo.targetType == 'user'">
              <Table  :row-selection="rowSelection" :pagination="false" 
              :scroll="{ y: 500 }" :rowKey="(record => record.userID)" 
              :columns="modelRoleColumns" 
              :data-source="selectedData"></Table>
            </div>
            <div v-else>
              <Table :row-selection="rowSelection" :pagination="false" 
                :scroll="{ y: 500 }" :rowKey="(record => record.id)" 
                :columns="modelRoleColumns" 
                :data-source="selectedData"></Table>
            </div>
            
          </Card>
        </div>
      </div>
      <div class="flex w-100 mt-10">
        <div class="w-50">
          <BaseForm></BaseForm>
        </div>
        <div class="w-50 text-right">
          <Button type="default mr-10"> {{$t('page.common.cancel')}}  </Button>
          <Button type="primary" @click="submitInfo"> {{ $t('page.common.confirm')}} </Button>
        </div>
      </div>
    </Modal>
  
  </div>
</template>
<style lang="less" scoped>
.directive{
  width: 6%;
  padding-top: 15%;
}
.pointer:hover{
  color: #008dff;
}
</style>
