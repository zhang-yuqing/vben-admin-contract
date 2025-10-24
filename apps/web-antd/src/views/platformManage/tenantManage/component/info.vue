<script setup lang="ts">
import { ref,onMounted,h,nextTick,defineExpose,watch } from "vue";
import { Input, message,Button,Select,Tag,Tabs ,Image,Popconfirm  } from "ant-design-vue";
import { $t } from '#/locales';
import { getTenantAppInfo,deleteTenant } from '#/api'
import { AnalysisChartCard } from '@vben/common-ui';
import { useVbenModal, VbenButton, useVbenDrawer } from '@vben/common-ui';
// import type { VxeGridProps } from '#/adapter/vxe-table';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import useClipboard from 'vue-clipboard3'
import InfoModelTemp from './infoModel.vue'
import { handleIsCode } from '#/common'

const [Drawer, drawerApi] = useVbenDrawer();

const emit = defineEmits<{ select: [string] }>();

const props = defineProps({
  tenantId:{
    type: Number,
    default: '1'
  }
})

//图片处理
const imageUrl = ref(import.meta.env.VITE_FILE_API_URL)
const tenantId = ref(null)
const userInfo = ref({
  "id": 0,
  "code": "string",
  "name": "string",
  "adminUserID": "string",
  "adminRoleID": 0,
  "desc": "string",
  "defaultProjectID": 0,
  "backgroundColour": "string",
  "backgroundDesc": "string",
  "backgroundImg": "string",
  "footer": "string",
  "isUpdateBackgroundImg": true,
  "logoImg": "string",
  "isUpdateLogoImg": true,
  "title": "string",
  "titleEn": "string",
  "createdTime": "string",
  "status": 0,
  "userCount": 0,
  "adminUserInfo": {
      "userID": "string",
      "userName": "string",
      "email": "string",
      "phone": "string",
      "lastIP": "string",
      "regIP": "string",
      "nickName": "string",
      "headImg": "string",
      "tags": {},
      "createdTime": "string"
  },
  "defaultProject": {
    "createdTime": "string",
    "projectID": "string",
    "projectName": "string",
    "adminUserID": "string",
    "position": {
        "longitude": 180,
        "latitude": 90
    },
    "address": "string",
    "projectImg": "string",
    "isSysCreated": 0,
    "isUpdateProjectImg": true,
    "desc": "string",
    "tags": {},
    "areaCount": 0,
    "userCount": 0,
    "deviceCount": 0,
    "deviceOnlineCount": 0,
    "alarmStatus": 0,
    "status": 0,
    "type": "",
    "ppsm": 0,
    "area": 0,
    "adminUser": {
      "userID": "",
      "userName": "",
      "email": "",
      "phone": "",
      "lastIP": "",
      "regIP": "",
      "nickName": "",
      "headImg": "",
      "tags": {},
      "createdTime": ""
    },
  }
})
const tableList = ref([
  {
    data: [
      {
        label: $t('page.tenant.name'),
      },
      {
        label:'name',
      },
      {
        label: $t('page.tenant.tCode'),
      },
      {
        label:'code',
      },
    ]
  },
  {
    data: [
      {
        label: $t('page.tenant.desc'),
      },
      {
        label:'desc',
      },
      {
        label: $t('page.common.createTime'),
      },
      {
        label:'createdTime',
      },
    ]
  },
  {
    data: [
      
      {
        label: $t('page.tenant.nickname'),
      },
      {
        label:'nickName',
      },
      {
        label: $t('page.projectManage.administratorAccount'),
      },
      {
        label:'userName',
      }
    ]
  },
  {
    data: [
      {
        label: $t('page.projectManage.administrator') + $t('page.common.email'),
      },
      {
        label:'email',
      },
      {
        label: $t('page.projectManage.administratorPhone'),
      },
      {
        label:'phone',
      },
    ]
  }
])


//oem
const oemTableList = ref([
  {
    data: [
      {
        label: $t('page.oemConfiguration.zhTitle'),
      },
      {
        label: 'title',
      },
      {
        label: $t('page.oemConfiguration.enTitle'),
      },
      {
        label: 'titleEn',
      }
    ]
  },
  {
    data: [
      {
        label: $t('page.oemConfiguration.color'),
      },
      {
        label: 'backgroundColour',
      },
      {
        label: $t('page.oemConfiguration.info'),
      },
      {
        label: 'companyInfo',
      },
    ]
  },
  {
    data: [
      {
        label: $t('page.oemConfiguration.filing'),
      },
      {
        label: 'beiAnNum',
      },
      {
        label: $t('page.oemConfiguration.icp'),
      },
      {
        label: 'ICPbeiAnNum',
      },
    ]
  },
  {
    label: $t('page.oemConfiguration.filing'),
    // label: 'zhTitle',
  },
])

const tenantCode = ref(null)

const getInfo = async (val) => {
  tenantCode.value = val;
  const { code,data,msg } = await getTenantAppInfo({"code":val})
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  let info = {...data,...data.adminUserInfo }//Object.assign(data,data.adminUserInfo)
  let footer = info.footer != '' ? JSON.parse(info.footer) : info.footer
  let obj = {...footer,...info}
  console.log("footer",obj)
  obj.beiAnNum = obj.beiAnNum == null ?  obj.province + '-' + '' :  obj.province + '-' + obj.beiAnNum
  userInfo.value = obj;
}


//复制内容
const { toClipboard } = useClipboard()
const copyInfo = (val) => {
   toClipboard(val);
   message.success($t('ui.widgets.userInfo.copyMsg'));
}

const modelType = ref('add')
const refInfoModel = ref(null)
const handleModel = (type) => {
  modelType.value = type;
  drawerApi.open();
  nextTick(() => {
    refInfoModel.value.showModel(modelType.value,userInfo.value)
  })
}

const callFunc = () => {
  handleModel('add')
  // console.log("fang方法被调用")
}

//删除
const delInfo = async () =>{
  const { code,msg } = await deleteTenant({code:userInfo.value.code,id:userInfo.value.id})
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  message.success(msg)
  emit('handleEvent')
}

const handleEvent = () => {
  drawerApi.close();
  emit('handleEvent')
}

defineExpose({
  callFunc,
  getInfo
})


// 监听对象类型 props（需要深度监听）
watch(() => props.tenantId,
  (newVal, oldVal) => {
    console.log('projectId 变化:', newVal, oldVal);
    tenantId.value = newVal;
  },
  { deep: true } // 深度监听对象内部属性变化
);

</script>


<template>
  <div class="w-100 h-100 cont">
     <div class="header-title">
      {{ $t('page.tenant.title1') }}
     </div>
     <div class="flex w-100" v-for="v in tableList" :key="v">
        <div class="tab-list-con" v-for="(item,i) in v.data" :key="i">
          <div v-if="i % 2 === 0" class="label-item">
            {{ item.label }}
          </div>
          <div v-else> 
           {{ userInfo[item.label] }}
          </div>
        </div>
     </div>
     <div class="header-title">
      {{ $t('page.system.oemConfiguration') }}
     </div>
     <div class="flex w-100" v-for="v in oemTableList" :key="v">
        <div class="tab-list-con" v-for="(item,i) in v.data" :key="i">
          <div v-if="i % 2 === 0" class="label-item">
            {{ item.label }}
          </div>
          <div v-else> 
           {{ userInfo[item.label] }}
          </div>
        </div>
     </div>
     <div class="w-100">
      <div class="tab-list-con single-row flex p-0">
        <div class="single-row-label"> {{ $t('page.oemConfiguration.background') }} </div>
        <div class="single-row-con">
          <Image class="user-imgs" style="width: 20px;height:20px;" :src="userInfo.backgroundImg != '' ? imageUrl.value + userInfo.backgroundImg : ''"/>
        </div>
      </div>
     </div>
     <div class="w-100">
      <div class="tab-list-con single-row flex p-0">
        <div class="single-row-label"> {{ $t('page.oemConfiguration.logo') }} </div>
        <div class="single-row-con">
          <Image class="user-imgs" style="width: 20px;height:20px;" :src="userInfo.logoImg != '' ? imageUrl.value + userInfo.logoImg : ''"/>
        </div>
      </div>
     </div>
     <div class="w-100">
      <div class="tab-list-con single-row flex p-0">
        <div class="single-row-label"> {{ $t('page.oemConfiguration.url') }} </div>
        <div class="single-row-con"> 
          {{"http://38.148.242.174:7777/app/core/#/?tenantcode=" + tenantCode}}
          <Tag type="text" color="success" @click="copyInfo(`http://38.148.242.174:7777/app/core/#/?tenantcode=${tenantCode}`)" class="pointer">
          {{ $t('page.common.copy') }}
          </Tag>
        </div>
      </div>
     </div>
     <div class="flex mt-10">
     <Tag type="text" color="warning" class="pointer" @click="handleModel('edit')">{{ $t('page.common.edit') + $t('page.tenant.text') }}</Tag>
      <Popconfirm
        :title="$t('page.common.delTipTitle')"
        :ok-text="$t('page.common.confirm')"
        :cancel-text="$t('page.common.cancel')"
        :description="$t('page.roleManage.delRoleLable') + ' : ' + userInfo.name"
        @confirm="delInfo"
        @cancel="cancel"
      >
        <Tag type="text" color="error" class="pointer" >{{ $t('page.common.delete') + $t('page.tenant.text') }}</Tag>
      </Popconfirm>
     </div>
     
    <Drawer class="w-[600px]" :footer="false" :title="modelType == 'add' ? $t('page.common.add') : $t('page.common.edit')">
      <InfoModelTemp ref="refInfoModel" @handleEvent="handleEvent"></InfoModelTemp>
    </Drawer>
  </div>
</template>
<style lang="less" scoped>
.cont{
  max-height: 500px;
  overflow: hidden;
  overflow-y: auto;
}
 .p-0{
  padding: 0 !important;
 }
.single-row{
  width: 100% !important;
  // padding: 10px !important;
}
.single-row-label{
  width: 18%;
  padding: 10px;
}
.single-row-con{
  padding: 10px;
  width: calc(82% - 10px);
  margin-left: 5px;
}
.tab-list-con{
  width: 33.33333%;
  // height: 40px;
  padding: 10px;
  font-size: 12px;
  // min-height: 52px;
  vertical-align: middle; 
  align-items: center !important;
}
.tab-list-con:nth-child(odd){
  width: 20%;
  min-width: 80px;
  background-color: rgba(238, 238, 238, 0.3);
  border-bottom: 1px solid rgba(238, 238, 238, 0.1);

}
.tab-list-con:nth-child(even){
  background-color: rgba(238, 238, 238, 0.1);
  border-bottom: 1px solid rgba(238, 238, 238, 0.3);
}
</style>
