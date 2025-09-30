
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
import { getTenantAppList,editTenantApp,getTenantAppModuleList,
setMultiTenantAppModuleData,delTenantAppModule } from '#/api' 
import { handleTimestamp,handleIsCode } from '#/common' 
// import VueJsonEditorTemp from './JsonEditor.vue';
 import JsonEditor from 'vue3-ts-jsoneditor';


import Codemirror from "codemirror-editor-vue3";

const emit = defineEmits<{ select: [string] }>();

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
const tenantCode = localStorage.getItem('tenantCode');
const getTenantApp = async () => {
  const { code,data,msg } = await getTenantAppList({"code":tenantCode})
  if(!handleIsCode(code)){
    message.error(msg);
    return;
  }
  tenantAppList.value = data.list;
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
  // console.log(list)
  fromInfo.value = list[0]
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
  const primary = { appCode:fromInfo.value.code,code:'default',moduleCode:val}
  const { code,msg } = await delTenantAppModule(primary)
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  message.success(msg)
}

const setMultiTenantAppModule = async (arr) => {
  const primary = { appCode:fromInfo.value.code,code:'default',modules:arr }
  const { code,msg } = await setMultiTenantAppModuleData(primary);
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  message.success(msg)
}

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
  
  // item.type = item.type == 1 ? '网页应用' : 
  // item.type == 2 ? 'iframe内嵌' :
  // item.type == 3 ? '外部链接跳转' : '微前端'
  
  data.list?.forEach(item => {
    item.path = item.path == 'system' ? 'systemManage' : item.path
    tableSelectData.value.push(item.id)
  })
  tableData.value = data.list
}


//保存修改
const submitEditFunc = async () => {
  // console.log(fromInfo.value)
  fromInfo.value.appCode = fromInfo.value.code;
  fromInfo.value.code = tenantCode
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
onMounted(() => {
  getTenantApp()
  getAppList()
})
</script>

<template>
  <div class="w-100 con-tab">
    <Tabs class="con-tab" v-model:activeKey="tabType" @change="swithTabFunc" tabPosition="left">
      <TabPane v-for="(item) in tenantAppList" :key="item.id" :tab="item.name">
        <div v-if="item.id == tabType">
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
              {{ $t('page.common.androidConfiguration') }}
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
  </div>
</template>
<style lang="less" scoped>
.con-tab{
  min-height: 70vh;
}
.card-header{
  border-bottom: 1px solid #36363a;
}
</style>
