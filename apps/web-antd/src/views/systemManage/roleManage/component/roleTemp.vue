<script setup>
import { ref,onMounted,h,defineExpose,nextTick  } from "vue";
import { Input, message,Button,Select,Tag,Tabs,Popconfirm,Table,RadioGroup,RadioButton,Checkbox } from "ant-design-vue";
import { $t } from '#/locales';
import { getRoleAuthTypeList,getRoleApplicationTypeList,
  updateRolePermission,getRolePermissionsList,
  delRoleInfo,getRoleAppAuthList,editRoleAppAuthList,
  getTenantAppModuleList,editRoleModuleData,getRoleModuleData
 } from '#/api'
import { AnalysisChartCard } from '@vben/common-ui';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { useVbenModal, VbenButton, useVbenDrawer } from '@vben/common-ui';
import { handleTimestamp,handleIsCode } from '#/common'
import EditModelTemp from './model.vue'


const tenantCode = localStorage.getItem('tenantCode');

const emit = defineEmits();
const navTabActive = ref(1)
const [Modal, modalApi] = useVbenModal();

const tableData = ref([]);
const columns = ref([
    { key: 'name',dataIndex: 'name', title: $t('page.roleManage.authorizedInfo')},
    { key: 'sort',dataIndex: 'sort', title: $t('page.roleManage.authorizedDetail')},
    { key: 'code',dataIndex: 'code', title: $t('page.roleManage.authorizedPoint') },
    { key: 'status',dataIndex: 'status', title: $t('page.common.status') },
    {
      key: 'action',
      fixed: 'right',
      dataIndex: 'action',
      slots: { default: 'action' },
      title:$t('page.common.action'),
      width: 100,
    },
])

const selectTab = async () => {
  console.log(navTabActive.value)
  navTabActive.value == 2 ?
    await getRoleAuthList() :
  navTabActive.value == 3 ?
    handleAuthStatus() :
    ''
  // if(navTabActive.value == ""){}
}

const handleAuthStatus = () => {
  getRoleApplicationList();
  // appAuthData
  // useTypeList.value
 
}

//角色授权
const authTypeList = ref([])
const authTabActive = ref(null)

const getRoleAuthList = async () => {
  const { code,data,msg } = await getRoleAuthTypeList({});
  if(!handleIsCode(code)){
    message.error(msg);
    return;
  }
  authTabActive.value = data.list[0].id
  authTypeList.value = data.list
  selectAuthTab()
}

const selectAuthTab = () => {
  let list  = authTypeList.value.filter(item => item.id === authTabActive.value)
  tableData.value = list[0].children;
  getRolePermissions();
}

const rolePermissionsData = ref([])

const expandedRowKeys = ref([])

const openRow = (expanded,record) => {
  // console.log(expanded,record)
  if(expanded){
    expandedRowKeys.value = [];
    expandedRowKeys.value.push(record.id)
    return
  }
  expandedRowKeys.value = [];
}

const rolePerData = ref([])

const getRolePermissions = async () => {
  const { code,data,msg } = await getRolePermissionsList({id:userInfo.value.id});
  if(!handleIsCode(code)){
    message.error(msg);
    return;
  }
  // console.log(data.accessCodes)
  rolePermissionsData.value = data.accessCodes || []
  rolePerData.value = data.accessCodes || [] 
  rowSelection.value.selectedRowKeys = rolePermissionsData.value;
}

const userInfo = ref({
  name:"",
  code:"",
  desc:"",
  createdTime:""
})

const setInfoFunc = (obj) => {
  userInfo.value = obj;
  fromInfo.value.appCode = obj.code;
  navTabActive.value = 1;
  getRolePermissions();
  getAppAuth();
}
const editRef = ref(null)
const editInfo = () => {
  modalApi.open()
  
}

const handleModelEvent = () => {
  modalApi.close();
  emit('handleModelEvent')
}


const delInfo = async () => {
  const { code,msg } = await delRoleInfo({id: userInfo.value.id})
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  message.success(msg)
  emit('handleModelEvent')
}

const cancel = () => {}

const rowSelection = ref({
  checkStrictly: false,
  selectedRowKeys: rolePermissionsData.value,
  onChange: async(selectedRowKeys, selectedRows) => {
    let data = selectedRows.map(item => item.code)
    rowSelection.value.selectedRowKeys = data;
    // selectedRows.forEach(item => {
    //   this.defaultCheckedId.push(item.id)//在默认选中的基础上，做了另外选择（如果没写，则会出现的问题：除了选中id为1，2，3，的数据，选择不上其他数据）
    // })
    await editAuth(data)
    // console.log(`selectedRowKeys: ${selectedRowKeys}`, 'selectedRows: ', selectedRows);
  },
  // onSelect: (record, selected, selectedRows) => {
  //   console.log(record, selected, selectedRows);
  // },
  // onSelectAll: (selected, selectedRows, changeRows) => {
  //   console.log(selected, selectedRows, changeRows);
  // },
  getCheckboxProps: record =>({//重点部分
    disabled: rolePermissionsData.value.includes(record.code) 
    // props: {
    //   disabled: rolePermissionsData.value?.indexOf(record.code) > -1 ? true : false,//defaultCheckedId里面是默认选中的id，判断是否含有这些id，有的那就选中，没有的就不选中
    //   id: record.code + '' //使得id的数据类型为string
    // }
  })
});

//权限授权修改
const editAuth = async(arr) => {
  let params = {
    appCode: fromInfo.value.appCode,
    id: userInfo.value.id,
    accessCodes:arr
  }
  const { code,data,msg } = await updateRolePermission(params)
  if(!handleIsCode(code)){
    message.error(msg);
    return;
  }
  message.success(msg)
}


//应用权限
const useTabActive = ref(null)

const useTypeList = ref([]);
const useTypeInfo = ref({});

const selectUseTab = () => {
  let list  = useTypeList.value.filter(item => item.id === useTabActive.value)
  // console.log(list)
  useTypeInfo.value = list[0]
  fromInfo.value.appCode = list[0].code;
  console.log(useTypeInfo.value,appAuthData.value)
  bindStatus.value = list.some(item => appAuthData.value.includes(item.code));
  // console.log('----',bindStatus.value)
  // getRoleMoudel();
  if(bindStatus.value){
    // tableApi.reload();
      getTenantAppModule(fromInfo.value)
  }
  // getTenantAppModule();
}

const editRoleModule = async (arr) => {
  let params = {
    appCode: fromInfo.value.appCode,
    id: userInfo.value.id,
    moduleCodes:arr
  }
  const { code,data,msg } = await editRoleModuleData(params)
  if(!handleIsCode(code)){
    message.error(msg);
    return;
  }
  message.success(msg)
}

const getRoleApplicationList = async () => {
  const { code,data,msg } = await getRoleApplicationTypeList({"code":tenantCode})
  if(!handleIsCode(code)){
    message.error(msg);
    return;
  }
  useTabActive.value = data.list[0].id;
  useTypeList.value = data.list;
  // console.log(appAuthData.value)
  bindStatus.value = data.list.some(item => appAuthData.value?.includes(item.code));
  // console.log('----1111',bindStatus.value)
  selectUseTab()
  // getRoleMoudel();
  if(bindStatus.value){
    // tableApi.reload();
    getTenantAppModule(fromInfo.value)
  }
}


//应用授权模块
const authorizationType = ref("model")

//获取app授权
const appAuthData = ref([])
const getAppAuth = async () => {
  const { code,data,msg } = await getRoleAppAuthList({id: userInfo.value.id})
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  appAuthData.value = data.appCodes || [];
  console.log('appAuthData',appAuthData.value)
}

//应用绑定
const bindStatus = ref(false)

const switchStatus = async (type) => {
  console.log(useTypeInfo.value)
  type == 'btn' ? bindStatus.value = !bindStatus.value : '';
  let parmas = {
    appCodes: appAuthData.value,
    id:userInfo.value.id
  }
  if(bindStatus.value){
    if(!appAuthData.value?.includes(useTypeInfo.value.code)){
      parmas.appCodes.push(useTypeInfo.value.code)
    }
  }else{
    parmas.appCodes = parmas.appCodes.filter(item => item != useTypeInfo.value.code)
  } 
  const { code,msg } = await editRoleAppAuthList(parmas)
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  getAppAuth();
  // tableApi.reload();
  message.success(msg)
}


//模块列表

const fromInfo = ref({
  page:{
    page: 1,
    size: 20
  },
  appCode: '',
  code: localStorage.getItem('tenantCode')
})


const moduleColumns = ref([
  { dataIndex: 'id', title: $t('page.openAuthentication.num')},
  { dataIndex: 'name', title: $t('page.common.moduleName')},
  { dataIndex: 'url', title: $t('page.platformAppManage.url') },
  { dataIndex: 'code', title: $t('page.platformAppManage.code') },
  { dataIndex: 'desc', title: $t('page.common.desc') },
])

const moduleCodes = ref([])


//获取租户应用模块列表
const tableModuleData = ref([])
const getTenantAppModule = async (params) => {
  const { code,data,msg } = await getTenantAppModuleList(params);
  if(!handleIsCode(code)){
    message.error(msg);
    return;
  }
  data.items = data.list
  tableModuleData.value = data.list
  console.log('data',data)
  // setTimeout(() => {
    getRoleMoudel();
  // },500)

  return data
}

const tableSelectData = ref([])
const rowSelectionModule = ref({
  type: 'checkbox',
  selectedRowKeys: tableSelectData.value,
  onChange: async (selectedRowKeys, selectedRows) => {
    // const pathList = new Set(selectedRows.map(item => item.path))
    // const arr = setModelData.value.filter(item => pathList.has(item.code))
    let data = selectedRows.map(item => item.code)
    rowSelectionModule.value.selectedRowKeys = data;
    await editRoleModule(data)
    // console.log(`selectedRowKeys: ${selectedRowKeys}`, 'selectedRows: ', selectedRows);
  },
  // onSelect: async (record,selected) => {
  //   if(!selected){
  //     await delMoudelInfo(record.path)
  //   }
  // }
})

//获取角色对应模块列表
const tableRoleData = ref([])
const tableRef = ref(null)
const refModuleTable = ref(null)
const getRoleMoudel = async () => {
  let params = {
    appCode: fromInfo.value.appCode,
    id: userInfo.value.id
  }
  const { code,data,msg } = await getRoleModuleData(params);
  if(!handleIsCode(code)){
    message.error(msg);
    return;
  }
  tableSelectData.value = data.moduleCodes || [];
  rowSelectionModule.value.selectedRowKeys = tableSelectData.value;
}

//选中第二行
const setBtn = () => {
tableApi.setCheckboxRow([tableSelectData.value[0]], true);
}


// 权限授权
const apply = ref(true)
//申请授权
let authData = ref([]);
const applyAuthFunc = async(row) => {
  console.log(apply.value,row.code)
  row.btnText = 'true'
  let arr = [...rolePerData.value]//.push(row.code)
  arr.push(row.code)
  authData.value = arr;
  await editAuth(arr)
  // rolePermissionsData.value
  // rolePermissionsData.value.push(row.code)
}

//取消授权
const cancelAuthFunc = async(row) => {
  row.btnText = 'false'
  console.log(apply.value,row.code)
  const arr = authData.value.filter(item => item != row.code);
  authData.value = arr;
  await editAuth(arr)
}

// 暴露方法给父组件
defineExpose({
  setInfoFunc
})

</script>

<template>
  <div>
     <Tabs v-model:activeKey="navTabActive" @change="selectTab">
        <TabPane :tab="$t('page.roleManage.roleInfo')" class="w-100" :key="1">
          <div class="w-100" v-if="navTabActive == 1">
            <div class="flex w-100" style="margin-top: 50px;width:25vw">
              <div class="tab-list-con" v-for="i in 4" :key="i">
                {{ i == 1 ? $t('page.roleManage.roleName') :
                i == 2 ?  userInfo.name :
                i == 3 ? $t('page.roleManage.roleCode') : userInfo.code }}
              </div>
            </div>
            <div class="flex w-100" style="width:25vw">
              <div class="tab-list-cons" v-for="i in 4" :key="i">
                {{ i == 1 ? $t('page.roleManage.roleDesc') : 
                i == 2 ?  userInfo.desc :
                i == 3 ? $t('page.common.createTime') : handleTimestamp(userInfo.createdTime) }}
              </div>
            </div>
            <div class="mt-20">
              <Tag type="text" color="warning" class="pointer" @click="editInfo">{{ $t('page.roleManage.editRoleBtnText') }}</Tag>
              <Popconfirm
                :title="$t('page.common.delTipTitle')"
                :ok-text="$t('page.common.confirm')"
                :cancel-text="$t('page.common.cancel')"
                :description="$t('page.roleManage.delRoleLable') + ' : ' + userInfo.name"
                @confirm="delInfo"
                @cancel="cancel"
              >
                <Tag type="text" color="error" class="pointer" >{{ $t('page.roleManage.delRoleBtnText') }}</Tag>
              </Popconfirm>
            </div>
          </div>
           <div class="w-100" v-if="navTabActive == 2">
              <div class="flex w-100" style="margin-top: 50px;width:25vw">
                <div class="p-relative">
                  <div class="title mb-20">{{ $t('page.roleManage.authorizedName') }}</div>
                  <Tabs v-model:activeKey="authTabActive" class="h-80 z-index" :tab-position="'left'" @change="selectAuthTab">
                    <TabPane v-for="(item,i) in authTypeList" class="tab-style" :key="item.id" :tab="item.name">
                    </TabPane>
                  </Tabs>
                </div>
                <div class="table" style="width:calc(100% - 120px);position:absolute;top:70px;left: 120px">
                 <Table :columns="columns" :data-source="tableData" :row-selection="rowSelection" 
                  :rowKey="(record => record.code)"
                  :expandedRowKeys="expandedRowKeys"
                  :pagination="false"
                  :scroll="{ x: 300, y: 400 }"
                  @expand="openRow">
                    <template #bodyCell="{ column, record,row }">
                      <template v-if="column.dataIndex === 'action'">
                        <!-- authType：1(all) 全部人可以操作 2(admin) 默认授予租户管理员权限 3(superAdmin,supper) default租户才可以操作(超管是跨租户的) -->
                        <Tag type="text" class="pointer" v-if="rolePermissionsData.includes(record.code)"> {{ $t('page.roleManage.defaultButtonText') }}</Tag>
                        <div v-else>
                          <Tag type="text" color="success" class="pointer" v-if="record.btnText != 'true'" @click="applyAuthFunc(record)"> {{ $t('page.roleManage.applyBtnText') }}</Tag>
                          <Tag type="text" color="error" class="pointer" v-else @click="cancelAuthFunc(record)"> {{ $t('page.roleManage.cancelBtnText') }}</Tag>
                        </div>
                        <!-- <Tag type="text" color="error" class="pointer" v-else> {{ $t('page.roleManage.defaultButtonText') }}</Tag> -->
                      </template>
                    </template>
                  </Table> 
                </div>
              </div>
            </div>
            <div class="w-100" v-if="navTabActive == 3">
              <div class="flex w-100" style="margin-top: 50px;width:25vw">
                <div class="p-relative">
                  <div class="title mb-20">{{ $t('page.roleManage.applicationList') }}</div>
                  <Tabs v-model:activeKey="useTabActive" class="h-80 z-index" :tab-position="'left'" @change="selectUseTab">
                    <TabPane v-for="(item,i) in useTypeList" class="tab-style" :key="item.id" :tab="item.name">
                    </TabPane>
                  </Tabs>
                </div>
                <div class="table" style="width:calc(100% - 150px);position:absolute;top:50px;left: 150px">
                  <div class="w-100 flex">
                    <div class="font-14 font-bold mr-20">{{ $t('page.roleManage.applicationInfo') }}</div>
                    <Checkbox v-model:checked="bindStatus" @change="switchStatus">{{ $t('page.roleManage.applicationStatus') }}</Checkbox>
                  </div>
                  <div class="flex w-100 mt-10" style="width:25vw">
                    <div class="tab-list-con" v-for="i in 4" :key="i">
                      {{ i == 1 ? $t('page.roleManage.applicationName') :
                      i == 2 ?  useTypeInfo.name :
                      i == 3 ? $t('page.roleManage.applicationCode') : useTypeInfo.code }}
                    </div>
                  </div>
                  <div class="flex w-100" style="width:25vw">
                    <div class="tab-list-cons" v-for="i in 4" :key="i">
                      {{ i == 1 ? $t('page.roleManage.applicationType') : 
                      i == 2 ?  useTypeInfo.type == 'mini' ? $t('page.common.mini') + $t('page.common.use') : useTypeInfo.type + $t('page.common.use') :
                      i == 3 ? $t('page.roleManage.applicationDesc') : useTypeInfo.desc }}
                    </div>
                  </div>
                  <div class="mt-20">
                     <RadioGroup v-model:value="authorizationType" class="w-100" style="margin-bottom: 16px">
                      <RadioButton value="model" class="w-50 text-center"> {{ $t('page.roleManage.modelAuthorization') }} </RadioButton>
                      <RadioButton value="menu" class="w-50 text-center"> {{ $t('page.roleManage.menuAuthorization') }} </RadioButton>
                    </RadioGroup>
                  </div>
                  <div class="mt-20">
                    <div class="text-center">
                      <div class="table-list" v-if="bindStatus">
                        <Table :row-selection="rowSelectionModule" :pagination="false" :scroll="{ y: 200 }" 
                          :rowKey="(record => record.code)" :columns="moduleColumns" 
                          ref="refModuleTable"
                          :data-source="tableModuleData"></Table>
                      </div>
                      <div class="font-20" v-if="!bindStatus">{{ $t('page.roleManage.noAuthorizationText') }}</div>
                      <div class="font-14" v-if="!bindStatus || authorizationType == 'menu'">{{ authorizationType == 'model' ? $t('page.roleManage.modelAuthorizationText') : $t('page.roleManage.menuAuthorizationText') }}</div>
                      <div class="mt-20" v-if="!bindStatus">
                        <Button type="primary" @click="switchStatus('btn')">{{ $t('page.roleManage.authorizationBtnText') }}</Button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
        </TabPane>
        <TabPane :tab="$t('page.roleManage.permissionAuthorization')" :key="2"></TabPane>
        <TabPane :tab="$t('page.roleManage.applicationAuthorization')" :key="3"></TabPane>
      </Tabs>
      <Modal class="w-[600px]" :footer="false" :title="$t('page.roleManage.editRoleBtnText')">
        <EditModelTemp  :type="'edit'" :userInfo="userInfo" :detailId="null" ref="editRef" @handleModelEvent="handleModelEvent"/>  
      </Modal>
  </div>
</template>
<style lang="less" scoped>
.title{
  height: 30px;
  padding: 0 15px;
  text-align: center;
  font-weight: bold;
  border-bottom: 3px solid rgba(229, 229, 229, 0.1);
}
.w-100{
  width: 100% !important;
}

:deep(.ant-tabs-nav){
  min-width: 120px !important;
  z-index: 200 !important;
}
.tab-list-con,.tab-list-cons{
  width: 25%;
  // height: 40px;
  padding: 10px 0 10px 20px;
  // line-height: 40px;
}
.tab-list-con:nth-child(odd){
  background-color: rgba(238, 238, 238, 0.3);
}
.tab-list-con:nth-child(even){
  background-color: rgba(238, 238, 238, 0.1);
}
.tab-list-cons:nth-child(even){
  background-color: rgba(238, 238, 238, 0.3);
}
.tab-list-cons:nth-child(odd){
  background-color: rgba(238, 238, 238, 0.1);
}
:deep(.ant-popconfirm-description){
  padding-right: 22px !important;
}
</style> 
