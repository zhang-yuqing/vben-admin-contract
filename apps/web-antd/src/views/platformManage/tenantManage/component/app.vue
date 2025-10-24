
<script lang="ts" setup>
import { ref,onMounted,h,defineProps,watch,nextTick } from "vue";
import { Input, message,Button,Select,Tag,Tabs,InputSearch, Upload,Table,Image,Radio,
Card,RadioGroup,RadioButton,CheckboxGroup,Checkbox,Spin,TabPane,Textarea } from "ant-design-vue";
import { CloseCircleOutlined,PlusOutlined,LeftSquareOutlined,RightSquareOutlined } from '@ant-design/icons-vue';
import { $t } from '#/locales';
import type { UploadChangeParam, UploadProps } from 'ant-design-vue';


import type { VxeGridProps } from '#/adapter/vxe-table';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { useVbenModal, VbenButton, useVbenDrawer } from '@vben/common-ui';
import { useVbenForm, z  } from '#/adapter/form';
import { getTenantAppList,editTenantApp,getTenantAppModuleList,bindTenantAppInfo,delBindTenantAppInfo,
setMultiTenantAppModuleData,delTenantAppModule,getAllAppList,getModuleList } from '#/api' 
import { handleTimestamp,handleIsCode } from '#/common' 

// import VueJsonEditorTemp from './JsonEditor.vue';
import JsonEditor from 'vue3-ts-jsoneditor';



import Codemirror from "codemirror-editor-vue3";

const emit = defineEmits<{ select: [string] }>();

const [Drawer, drawerApi] = useVbenDrawer();

const tenantCode = ref(localStorage.getItem('tenantCode'));
const fromInfo = ref({
    "code": "",
    "appCode": "",
    "modules": [
        {
            "code": "",
            "menuIDs": [],
            "apiIDs": []
        }
    ],
    "dingMini": {
        "appID": "",
        "appKey": "",
        "appSecret": ""
    },
    "wxOpen": {
        appID: "",
        appKey: "",
        appSecret: ""
    },
    "wxMini": {
        "appID": "",
        "appKey": "",
        "appSecret": ""
    },
    "android": {
        "version": "",
        "filePath": "",
        "isUpdateFilePath": true,
        "versionDesc": ""
    },
    "loginTypes": [],
    "isAutoRegister": 0,
    "config": "{}"
})
const isSysCreated = ref([
  {value:1,label:$t('page.common.yes')},
  {value:2,label:$t('page.common.no')}
])
const tenantAppList = ref([])
const tabType = ref()
const tenantInfo = ref({
  code:'',
})

const getTenantApp = async (val) => {
  const { code,data,msg } = await getTenantAppList({"code":val})
  if(!handleIsCode(code)){
    message.error(msg);
    return;
  }
  tenantAppList.value = data.list || [];
  tabType.value = data.list[0]?.id
  fromInfo.value = data.list[0]
  fromInfo.value.android = {
    "version": "",
    "filePath": "",
    "isUpdateFilePath": true,
    "versionDesc": ""
  }
  if(data.list[0]?.config == ""){
      fromInfo.value.config = "{text: '{}'}"
  }
  // if(fromInfo.value.loginTypes.includes('wxOpen')){
  
  fromInfo.value.wxOpen = {
      appID: "",
      appSecret: ""
  }
  // }
}

//左侧导航栏切换
const swithTabFunc = () => {
  let list = tenantAppList.value.filter(item => item.id == tabType.value); //tabType.value
  // console.log(fromInfo.value)

  fromInfo.value = { ...fromInfo.value, ...list[0]};
// console.log(fromInfo.value)
  fromInfo.value.android = {
    "version": "",
    "filePath": "",
    "isUpdateFilePath": true,
    "versionDesc": ""
  }
  // fromInfo.value.code = list[0].code;
  // fromInfo.value.name = list[0].name;
  // fromInfo.value.subType = list[0].subType;
  // fromInfo.value.code = list[0].code;
  // name
  // fromInfo.value = list[0]
  console.log( fromInfo.value)
  getAppList();
}

//登录配置
const loginList = ref([
  {value:"email",label:$t('page.common.email')},
  {value:"phone",label:$t('page.common.phone')},
  {value:"pwd",label:$t('page.common.loginAccountPassword')},
  {value:"wxOpen",label:$t('page.common.loginwx')}
])

//上传附件
//图片处理
const uploadFileUrl = ref(import.meta.env.VITE_UPLOAD_FILE_API_URL)
const loading = ref<boolean>(false);

const token = ref('')
token.value = localStorage.getItem("token")
token.value = JSON.parse(token.value).accessToken
const requestHeaders = ref({
  "ithings-token": token.value,
  "ithings-user-role": 1,
})
const fileInfo = ref({filePath:null,fileUri:null})

const handleChange = (info: UploadChangeParam) => {
  if (info.file.status === 'uploading') {
    loading.value = true;
    return;
  }
  if (info.file.status === 'done') {
    let res = info.file.response;
    if(handleIsCode(res.code)){
      // console.log(res.data)
      fileInfo.value = res.data;
      fromInfo.value.android.filePath = res.data.filePath;
      // areaData.value.forEach((item,i) => {
      //   if(areaIndex.value == i){
      //     item.areaImg = res.data.filePath;
      //     item.img = imageUrl.value + res.data.fileUri
      //   }
      // })
      return
    }
    message.error(res.data.msg);
  }
  if (info.file.status === 'error') {
    loading.value = false;
    message.error('upload error');
  }
};

const selectTypeFunc = () => {
  if(fromInfo.value.loginTypes.includes('wxOpen')){
    fromInfo.value.wxOpen = {
        appID: "",
        appSecret: ""
    }
  }else{
    fromInfo.value.wxOpen = null
  }
}

//获取租户应用模块列表

const tableColumns = ref([
  { key: 'id', dataIndex: 'name', title: $t('page.common.moduleName') },
  { key: 'id', dataIndex: 'type', title: $t('page.common.moduleType') },
  { key: 'id', dataIndex: 'path', title: $t('page.common.modulePath') },
  { key: 'id', dataIndex: 'url', title: $t('page.common.moduleUrl') },
  { key: 'id', dataIndex: 'desc', title: $t('page.common.moduleDesc') },
])
const tableData = ref([])
const tableSelectData = ref([])
const setModelData = ref([
    {code:"console","menuIDs":[],"apiIDs":[]},
    {code:"lowcode","menuIDs":[],"apiIDs":[]},
    {code:"myThings","menuIDs":[],"apiIDs":[]},
    {code:"systemManage","menuIDs":[],"apiIDs":[]},
    {code:"things","menuIDs":[],"apiIDs":[]}
])
const rowSelection = {
  defaultSelectedRowKeys: tableSelectData.value,
  onChange: async (selectedRowKeys, selectedRows) => {
    const pathList = new Set(selectedRows.map(item => item.path))
    const arr = setModelData.value.filter(item => pathList.has(item.code))
    await setMultiTenantAppModule(arr)
    // console.log(`selectedRowKeys: ${selectedRowKeys}`, 'selectedRows: ', selectedRows);
  },
  onSelect: async (record,selected) => {
    if(!selected){
      await delMoudelInfo(record.path)
    }
  }
};

const delMoudelInfo = async (val) => {
  const primary = { appCode:fromInfo.value.code,code:tenantCode.value,moduleCode:val}
  const { code,msg } = await delTenantAppModule(primary)
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  message.success(msg)
}

const setMultiTenantAppModule = async (arr) => {
  const primary = { appCode:fromInfo.value.code,code:tenantCode.value,modules:arr }
  const { code,msg } = await setMultiTenantAppModuleData(primary);
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  message.success(msg)
}

const allAppData = ref([])

const getAppData = async () => {
  const { code,data,msg } = await getAllAppList({"page":{"page":1,"size":9999}})
  if(!handleIsCode(code)){
    message.error(msg);
    return;
  }
  allAppData.value = data.list;
}

//应用列表
const getAppList = async () => {
  let appCode = fromInfo.value.appCode == "" ? "core" :  fromInfo.value.code ;
  // console.log(appCode+'---------------------',tenantCode.value)
  const {code,data,msg} = await getTenantAppModuleList({"code":tenantCode.value,"appCode":appCode})
  if(!handleIsCode(code)){
    message.error(msg);
    return;
  }
  data.list?.forEach(item => {
    item.type = item.type == 1 ? $t('page.common.webText') : 
    item.type == 2 ?  $t('page.common.iframeText') :
    item.type == 3 ?  $t('page.common.externalUrl') :  $t('page.common.microWeb')
  })
  
  // item.type = item.type == 1 ? '网页应用' : 
  // item.type == 2 ? 'iframe内嵌' :
  // item.type == 3 ? '外部链接跳转' : '微前端'
  
  data.list?.forEach(item => {
    item.path = item.path == 'system' ? 'systemManage' : item.path
    tableSelectData.value.push(item.id)
  })
  tableData.value = data.list || []
}


//保存修改
const submitEditFunc = async () => {
  // console.log(fromInfo.value)
  fromInfo.value.appCode = fromInfo.value.code;
  fromInfo.value.code = tenantCode.value
  fromInfo.value.modules = [{code:fromInfo.value.appCode}]
  const { code,msg } = await editTenantApp(fromInfo.value)
  if(!handleIsCode(code)){
    message.error(msg);
    return
  }
  message.success(msg)
}
const onJsonChange = (value) => {
  // console.log(value)
  fromInfo.value.config = value.text
}

const setTenantInfo = (val) => {
  // console.log(val)
  tenantInfo.value = val
  tenantCode.value = val.code
  getTenantApp(val.code)
  getAppData()
  getAppList()
}

const modelTableData = ref([])

const tableDataColumns = ref([
  // { key: 'id', dataIndex: 'name', title: $t('page.userManage.userName')},
  // { key: 'id', dataIndex: 'phone', title: $t('page.common.userPhone')},
  // { key: 'id', dataIndex: 'email', title: $t('page.userManage.modelEmail')},
  {dataIndex: 'radio', slots: { default: 'radio' },},
  {key: 'id', dataIndex: 'name', title: $t('page.roleManage.applicationName')},
  {key: 'id', dataIndex: 'code', title: $t('page.roleManage.applicationCode')},
  {key: 'id', dataIndex: 'address', title: $t('page.projectManage.address') },
  {key: 'id', dataIndex: 'desc', title: $t('page.roleManage.applicationDesc') },
  {
    dataIndex: 'action',
    fixed: 'right',
    slots: { default: 'action' },
    title:$t('page.common.action'),
    width: 80,
  },
]) 

const innerColumns = ref([
  {key: 'id', dataIndex: 'name', title: $t('page.common.moduleName')},
  {key: 'id', dataIndex: 'type', title: $t('page.common.moduleType')},
  {key: 'id', dataIndex: 'desc', title: $t('page.common.moduleDesc') },
])

const innerData = ref([])
const innerSelectData = ref([])
const expandedChildrenRowKeys = ref([])
const rowChildrenSelection = ref({
  defaultSelectedRowKeys: innerSelectData.value,
  selectedRowKeys: innerSelectData.value,
  onChange: async (selectedRowKeys, selectedRows) => {
    // const pathList = new Set(selectedRows.map(item => item.path))
    // const arr = setModelData.value.filter(item => pathList.has(item.code))
    // await setMultiTenantAppModule(arr)
    rowChildrenSelection.value.selectedRowKeys = selectedRowKeys
    innerSelectData.value = selectedRowKeys
    console.log(`selectedRowKeys: ${selectedRowKeys}`, 'selectedRows: ', selectedRows);
  },
  onSelect: async (record,selected) => {
    if(!selected){
      // await delMoudelInfo(record.path)
    }
  }
});

const expandedParentRowKeys = ref([])


// const openParentRow = {
//   // type:'radio',
//   onChange: (selectedRowKeys, selectedRows) => {
//     expandedParentRowKeys.value =
//     console.log(selectedRowKeys)
//     // console.log(`selectedRowKeys: ${selectedRowKeys}`, 'selectedRows: ', selectedRows);
//   },
//   // onSelect: async (record,selected) => {
//   //   if(!selected){
//   //     // await delMoudelInfo(record.path)
//   //   }
//   //
// }

const openParentRow = (expanded,record) => {
  // console.log(expanded,record)
  if(expanded){
    expandedParentRowKeys.value = [];
    expandedParentRowKeys.value.push(record.id)
    return
  }
  expandedParentRowKeys.value = [];
}
//添加应用

const appTableList = ref([]);
const addAppInfo = () => {
  innerSelectData.value  = [];
  // modelTableData.value
  // allAppData.value
  // tenantAppList.value
  // console.log(allAppData.value)
  // console.log(tenantAppList.value)
  const result1 = allAppData.value?.filter(itemA => 
    !tenantAppList.value.some(itemB => itemB.id === itemA.id)
  );
  // console.log(result1)
  appTableList.value = result1;
  // appTableList.value.push({code: "client-app-ios",desc: null,id: 66,name: "客户端苹果",subType: "ios",type: "app"})
  appTableList.value.map(item => item.status = false)
  drawerApi.open();
}

const delTabs = async(key,action) => {
  // console.log("删除",key,action)
  let info = tenantAppList.value.filter(item => item.id == key)
  // console.log(info)
  const params = {
    appCode:info[0].code,
    code: tenantInfo.value.code,
    modules:innerSelectData.value,
  };
  const { code,msg } = await delBindTenantAppInfo(params);
  if(!handleIsCode(code)){
    message.error(msg);
    return
  }
  message.success(msg)
  await getTenantApp(tenantInfo.value.code);
  console.log('fromInfo',fromInfo.value)
}

const saveDisabled = ref(true)

const radioId = ref(null)
const radioStatusFunc = (id,obj) => {
  expandedParentRowKeys.value = [id]
  radioId.value = id;
  saveDisabled.value = false;
  appTableList.value.map(item => {
    item.status = false
    if(item.id == id){
      item.status = true
    }
  })
  console.log(obj)
  getModelList(obj.code)
}

const getModelList = async(val) => {
  let params = {
    appCode: val,
    page: {
      page: 1,
      size: 50
    }
  }
  const { code,data,msg } = await getModuleList(params);
  if(!handleIsCode(code)){
    message.error(msg);
    return
  }
  innerData.value = data.list || [];
  innerSelectData.value = data.list?.map(item => {return item.id})
  console.log(innerSelectData.value)
  rowChildrenSelection.value.selectedRowKeys = innerSelectData.value
}

//获取

//取消 
const cancelFunc = () => {
  innerSelectData.value.length = 0;
  appTableList.value.map(item => item.status = false)
  drawerApi.close();
}

//保存
const saveFunc = async () =>{
  let status = appTableList.value.filter(item => item.status == true);
  let modules = innerData.value.filter(item => innerSelectData.value.includes(item.id));
  const params = {
    appCode:status[0].code,
    code: tenantInfo.value.code,
    modules:modules,
  }
  const { code,msg } = await bindTenantAppInfo(params)
  if(!handleIsCode(code)){
    message.error(msg);
    return
  }
  message.success(msg)
  drawerApi.close();
  await getAppList();
  await getTenantApp(tenantInfo.value.code);
  // console.log('fromInfo',fromInfo.value)
}

defineExpose({
  setTenantInfo,
})
onMounted(() => {
  // getAppList()
  // getAppData()
})
</script>

<template>
  <div class="w-100 con-tab">
    <div class="text-right mb-10">
      <Tag color="lime" class="pointer" @click="addAppInfo">{{ $t('page.tenant.addBtn') }}</Tag>
    </div>
    <Tabs class="con-tab con-tabs" type="editable-card" :hideAdd="true" v-model:activeKey="tabType" @change="swithTabFunc" tabPosition="left"  @edit="delTabs">
      <TabPane v-for="(item) in tenantAppList" :key="item.id" :tab="item.name" :closable="true">
        <div class="max-con" v-if="item.id == tabType">
          <Card class="card-item">
            <div class="w-100 card-header">
              {{ $t('page.common.loginConfiguration') }}
            </div>
            <div class="radio-con mt-10">
              <CheckboxGroup v-model:value="fromInfo.loginTypes" @change="selectTypeFunc">
                <Checkbox v-for="(obj,o) in loginList" :key="o" :value="obj.value">{{ obj.label }}</Checkbox>
              </CheckboxGroup>
            </div>
          </Card>
          <Card class="card-item mt-10" v-if="fromInfo.loginTypes.includes('wxOpen')">
            <div class="w-100 card-header">
              {{ $t('page.system.appConfiguration') }}
            </div>
            <div class="w-100 mt-10">
              <div class="w-100 mb-10">
                <span class="color-red">*</span> {{ $t('page.common.appId') }} :
              </div>
              <div class="w-100 mb-10">
                <Input class="mr-10" v-model:value="fromInfo.wxOpen.appID"/>
              </div>
              <div class="w-100 mb-10">
                <span class="color-red">*</span> {{ $t('page.common.appSecret') }} :
              </div>
              <div class="w-100 mb-10">
                <Input class="mr-10" v-model:value="fromInfo.wxOpen.appSecret"/>
              </div>
              <div class="w-100 mb-10">
                <span class="color-red">*</span> {{ $t('page.common.automaticRegistration') }} :
              </div>
              <div class="w-100 mb-10">
                <RadioGroup v-model:value="fromInfo.isAutoRegister">
                  <Radio v-for="(obj,v) in isSysCreated" :key="v" :value="obj.value">{{ obj.label }}</Radio>
                </RadioGroup>
              </div>
              <div class="w-100 mb-10">
                {{ $t('page.common.customConfiguration') }} :
              </div>
              <div class="w-100 mb-10">
                <Codemirror v-model:value="fromInfo.config" :height="400"></Codemirror>
                <!-- <JsonEditor :v-model:value="fromInfo.config" @change="onJsonChange" height="400" :modeList='["text"]' mode="text" :navigationBar="false"></JsonEditor> -->
              </div>
            </div>
          </Card>
          <Card class="card-item mt-10" v-if="item.type == 'app'">
            <div class="w-100 card-header">
              {{ item.subType == 'android' ? $t('page.common.androidConfiguration') : $t('page.common.iosConfiguration') }}
            </div>
            <div class="w-100 mt-10">
              <div class="w-100 mb-10">
                <span class="color-red">*</span> {{ $t('page.common.versionNo') }} :
              </div>
              <div class="w-100 mb-10">
                <Input class="mr-10" v-model:value="fromInfo.android.version"/>
              </div>
              <div class="w-100 mb-10">
                {{ $t('page.common.versionDesc') }} :
              </div>
              <div class="w-100 mb-10">
                <Textarea :rows="4" class="w-100 mr-10" v-model:value="fromInfo.android.versionDesc"/>
              </div>
              <div class="w-100 mb-10">
                {{ $t('page.common.attachment') }} :
              </div>
              <div class="w-100 mb-10">
                <Upload 
                  name="file"
                  :headers="requestHeaders"
                  :show-upload-list="false"
                  :action="uploadFileUrl"
                  :before-upload="beforeUpload"
                  @change="handleChange"> 
                  <Button type="primary" size="small">{{ $t('page.common.upAttachment') }}</Button>
                </Upload>
              </div>
            </div>
          </Card>
          <Card class="card-item mt-10" v-if="item.type == 'web'">
            <div class="w-100 card-header">
              {{ $t('page.common.modelConfiguration') }}
            </div>
            <div class="w-100 mt-10">
              <Table :row-selection="rowSelection" :pagination="false" :scroll="{ y: 500 }" 
              :rowKey="(record => record.id)" :columns="tableColumns" 
              :data-source="tableData"></Table>
            </div>
          </Card>
        </div>
        <div class="w-100 mt-10 text-right">
          <Button type="primary" @click="submitEditFunc">{{ $t('page.common.save') }}</Button>
        </div>
      </TabPane>
    </Tabs>
    <Drawer class="w-[800px]" :footer="false" :title="$t('page.tenant.addBtn')">
       <Table :columns="tableDataColumns" :data-source="appTableList" :pagination="false" :row-key="(record) => record.id" 
        :expandedRowKeys="expandedParentRowKeys" @expand="openParentRow" class="components-table-demo-nested">
          <template #bodyCell="{ column,record }">
            <template v-if="column.dataIndex === 'radio'">
              <Radio :value="record.id" v-model:checked="record.status" @change="radioStatusFunc(record.id,record)"></Radio>
            </template>
            <template v-if="column.dataIndex === 'action'">
              <!-- 操作 -->
            </template>
          </template>
          <template #expandedRowRender>
            <Table :columns="innerColumns" :data-source="innerData" :pagination="false"
              :row-selection="rowChildrenSelection"
              :expandedRowKeys="expandedChildrenRowKeys"
              :row-key="(record) => record.id"
              @expand="openChildrenRow"
              :scroll="{ x: 300, y: 350 }"
            >
            </Table>
          </template>
       </Table>
       <div class="mt-10 text-right">
          <Button @click="cancelFunc" class="mr-20">{{ $t('page.common.cancel') }}</Button> 
          <Button @click="saveFunc" type="primary" :disabled="saveDisabled">{{ $t('page.common.save') }}</Button>
       </div>
    </Drawer>
  </div>
</template>
<style lang="less" scoped>
.con-tabs{
  min-height: 50vh;
  overflow: hidden;
  overflow-y: auto;
}
.max-con{
  max-height: 50vh;
  overflow: hidden;
  overflow-y: auto;
}
.card-header{
  border-bottom: 1px solid #36363a;
}
:deep(.ant-tabs-tab-active){
  border-right-color:#035ec7
}
</style>
