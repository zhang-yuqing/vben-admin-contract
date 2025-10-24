
<script lang="ts" setup>
import { ref,onMounted,h,defineProps,watch,nextTick,defineExpose } from "vue";
import { Input, message,Button,Select,Tag,Tabs,InputSearch, Upload,Table,Image,Radio,
InputPassword,Card,RadioGroup,RadioButton,Checkbox,Spin,TabPane,Popconfirm } from "ant-design-vue";
import { CloseCircleOutlined,PlusOutlined,LeftSquareOutlined,RightSquareOutlined,
CloseSquareOutlined,FormOutlined } from '@ant-design/icons-vue';
import { $t } from '#/locales';
import type { UploadChangeParam, UploadProps } from 'ant-design-vue';

import type { VxeGridProps } from '#/adapter/vxe-table';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { useVbenModal, VbenButton, useVbenDrawer,AnalysisChartCard } from '@vben/common-ui';
import { useVbenForm, z  } from '#/adapter/form';
import { editTenantConfiguration,getRoleList,getUserList,
  getTenantConfiguration
 } from '#/api' 
import { handleTimestamp,handleIsCode } from '#/common' 



const tenantCode = ref(localStorage.getItem('tenantCode'));

const emit = defineEmits<{ select: [string] }>();

const [Drawer, drawerApi] = useVbenDrawer();
const imageUrl = ref(import.meta.env.VITE_FILE_API_URL)
console.log(imageUrl.value)
const fromInfo = ref({
    tenantCode: "",
    registerRoleID: null,
    weatherKey: "",
    operLogKeepDays: 0,
    loginLogKeepDays: 0,
    checkUserDelete: 1,
    isSsl: 2,
    deviceLimit: null,
    feedbackNotifyUserIDs: [],
    registerAutoCreateProject: []
})


//左侧用户填写内容
const leftTitleList = ref([
  {
    title: $t('page.systemManage.role'),
    type: 'select',
    key: 'registerRoleID',
  },
  {
    title: $t('page.systemManage.key'),
    type: 'password',
    key: 'weatherKey',
  },
  {
    title: $t('page.systemManage.user'),
    type: 'multiSelect',
    key: 'feedbackNotifyUserIDs',
  },
  {
    title: $t('page.systemManage.isUser'),
    type: 'radio',
    key: 'checkUserDelete',
  },
  {
    title: $t('page.systemManage.enabled'),
    type: 'radio',
    key: 'isSsl',
  },
  {
    title: $t('page.systemManage.OperationLog'),
    type: 'radio',
    key: 'operLogKeepDays',
  },
  {
    title: $t('page.systemManage.loginLog'),
    type: 'radio',
    key: 'loginLogKeepDays',
  },
])

const checkUserDeleteList = ref([
  {value:1,label:$t('page.systemManage.forbid')},
  {value:2,label:$t('page.systemManage.allow')}
])
const isSslList = ref([
  {value:1,label:$t('page.common.enable')},
  {value:2,label:$t('page.common.forbidden')}
])
const logKeepDaysList = ref([
  {value:0,label:$t('page.common.perpetual')},
  {value:1,label:$t('page.common.custom')}
])
const isSysCreated = ref([
  {value:1,label:$t('page.common.yes')},
  {value:2,label:$t('page.common.no')}
])
//获取用户角色
const roleList = ref([])
const getRole = async () => {
  const { code,data,msg } = await getRoleList();
  if(!handleIsCode(code)){
    message.error(msg)
    return;
  }
  roleList.value.length = 0;
  data.list?.forEach(item => {
    roleList.value.push({value: item.id,label:item.name})
  })
  fromInfo.value.registerRoleID = roleList.value[0]?.value
}

//获取用户
const userList = ref([])
const getUser = async () => {
  const { code,data,msg } = await getUserList({"page":{"page":1,"size":999999}});
  if(!handleIsCode(code)){
    message.error(msg)
    return;
  }
  userList.value.length = 0;
  data.list?.forEach(item => {
    userList.value.push({value: item.userID,label:item.userName})
  })
}

//右侧项目内容
const projectList = ref([]);


//保存
const submitFunc = async () => {
  console.log(fromInfo.value)
  return;
  const { code,msg } = await editTenantConfiguration(fromInfo.value);
  if(!handleIsCode(code)){
    message.error(msg);
    return;
  } 
  message.success(msg);
}

//获取租户配置
const getInfo = async () => {
  const { code,data,msg } = await getTenantConfiguration({"code":tenantCode.value});
  if(!handleIsCode(code)){
    message.error(msg);
    return;
  }
  data.registerAutoCreateProject?.forEach(item => {
    item.areas.forEach(obj => {
      obj.areaImg = imageUrl.value + obj.areaImg
    })
  })
  fromInfo.value = data;
}

//删除项目信息
const delProjectInfo = async(name) => {
  fromInfo.value.registerAutoCreateProject = fromInfo.value.registerAutoCreateProject?.filter(item => item.projectName != name);
  const { code,msg } = await editTenantConfiguration(fromInfo.value);
  if(!handleIsCode(code)){
    message.error(msg);
    return;
  } 
  message.success(msg);
}


//添加&编辑项目信息
const projectData = ref({
  projectName: "",
  isSysCreated: 2,
  areas: [],
})

const areas = ref({
  areaImg: "",
  areaName: "",
  isSysCreated: 2
})

const areaData = ref([])
const isEdit = ref(false)

const projectFunc = (type,info) => {
  if(type == 'add'){
    isEdit.value = false;
    let num = Number(fromInfo.value.registerAutoCreateProject.length) + 1
    projectData.value.projectName = "我的项目" + num;
    areaData.value.length = 0;
  }else{
    isEdit.value = true;
    projectData.value.projectName = info.projectName;
    projectData.value.isSysCreated = info.isSysCreated;
    info.areas?.forEach(item => {
      item.img = item.areaImg;
    })
    areaData.value = info.areas;
  }
  drawerApi.open();
}

const delAreaInfo = (index) => {
  console.log(index)
  areaData.value = areaData.value.filter((item,i) => i != index)
}

const submitAreas = () => {
  areaData.value.push({
    areaImg: "",
    areaName: "",
    isSysCreated: 2,
    img:"",
  })
  // projectData.value.areas.push(areas)
}
// const editProject = (info) => {
//   console.log(info)
//   isEdit.value = true;
//   projectData.value.projectName = info.projectName;
//   projectData.value.isSysCreated = info.isSysCreated;
//   info.areas?.forEach(item => {
//     item.img = item.areaImg;
//   })
//   areaData.value = info.areas;
//   drawerApi.open();
// }

const submitInfo = async () => {
  if(!projectData.value.projectName){
    message.error($t('page.projectManage.name') + $t('page.common.isNullText'))
    return;
  }
  // 判断数组中是否存在name为空值的对象
  const hasEmptyName = areaData.value.some(item => {
    // 检查name是否为null、undefined或空字符串
    return item.areaName === '' || item.areaName === null || item.areaName === undefined;
  });
  if(hasEmptyName){
    message.error($t('page.systemManage.areaName') + $t('page.common.isNullText'))
    return;
  }
  projectData.value.areas = areaData.value;
  isEdit.value == false ? fromInfo.value.registerAutoCreateProject.push(projectData.value) : fromInfo.value.registerAutoCreateProject = [projectData.value];
  console.log(fromInfo.value)
  return;
  const { code,msg } = await editTenantConfiguration(fromInfo.value);
  if(!handleIsCode(code)){
    message.error(msg);
    return;
  } 
  message.success(msg);
  drawerApi.close();
  await getInfo();
}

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
function getBase64(img: Blob, callback: (base64Url: string) => void) {
  const reader = new FileReader();
  reader.addEventListener('load', () => callback(reader.result as string));
  reader.readAsDataURL(img);
}
const fileInfo = ref({filePath:null,fileUri:null})
const imageInfo = ref(null)
const areaIndex = ref(0)
const setAreaImgInfo = (index) => {
  areaIndex.value = index;
}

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
      areaData.value.forEach((item,i) => {
        if(areaIndex.value == i){
          item.areaImg = res.data.filePath;
          item.img = imageUrl.value + res.data.fileUri
        }
      })
      imageInfo.value = imageUrl.value + res.data.fileUri
      // userInfo.value.info.headImg = imageUrl.value + res.data.fileUri;
      // fromInfo.value.headImg = res.data.filePath;
      // isBtnDisabled.value = false
      // localStorage.setItem("userInfo",JSON.stringify(userInfo.value))
      return
    }
    message.error(res.data.msg);
  }
  if (info.file.status === 'error') {
    loading.value = false;
    message.error('upload error');
  }
};

const setInfoFunc = (obj) => {
  console.log(obj)
  tenantCode.value = obj.code;
  fromInfo.value.tenantCode = obj.code;
}
defineExpose({
  setInfoFunc,
})
onMounted(() => {
  getRole()
  getUser()
  getInfo()
})

</script>

<template>
<div class="w-100">
  <div class="flex con">
     <div class="w-50 left-con">
       <div class="list mb-20" v-for="(item,i) in leftTitleList" :key="i">
        <div class="list-title mb-10">
          {{ item.title }}: <span v-if="item.title == $t('page.systemManage.key')"><a href="https:dev.qweather.com/" target="_blank">https:dev.qweather.com/</a></span>
        </div>
        <div class="list-items">
          <div class="w-100" v-if="item.type == 'password'">
            <InputPassword v-model:value="fromInfo[item.key]" /> 
          </div>
          <div class="w-100" v-if="item.type == 'select'">
            <Select class="w-100" :placeholder="$t('page.common.selectPlaceholder')" 
            v-model:value="fromInfo[item.key]" show-search allowClear :options="roleList" />
          </div>
          <div class="w-100" v-if="item.type == 'multiSelect'">
            <Select class="w-100" :placeholder="$t('page.common.selectPlaceholder')"
             mode="tags" v-model:value="fromInfo[item.key]" show-search allowClear :options="userList" />
          </div>
          <div class="w-100" v-if="item.type == 'radio'">
            <div class="w-100" v-if="item.key == 'operLogKeepDays' || item.key == 'loginLogKeepDays'">
              <RadioGroup v-model:value="fromInfo[item.key]">
                <Radio v-for="(obj,v) in logKeepDaysList" :key="v" :value="obj.value">{{ obj.label }}</Radio>
              </RadioGroup>
            </div>
            <div class="w-100" v-if="item.key == 'checkUserDelete'">
              <RadioGroup v-model:value="fromInfo[item.key]">
                <Radio v-for="(obj,v) in checkUserDeleteList" :key="v" :value="obj.value">{{ obj.label }}</Radio>
              </RadioGroup>
            </div>
            <div class="w-100" v-if="item.key == 'isSsl'">
              <RadioGroup v-model:value="fromInfo[item.key]">
                <Radio v-for="(obj,v) in isSslList" :key="v" :value="obj.value">{{ obj.label }}</Radio>
              </RadioGroup>
            </div>
          </div>
        </div>
       </div>
     </div>
     <div class="w-50 pl-20">
       <div class="list-title mb-10">
         {{ $t('page.systemManage.register') }} :
        </div>
        <div class="list-con">
          <div class="list-items " v-for="(item,i) in fromInfo.registerAutoCreateProject" :key="i">
            <AnalysisChartCard class="w-100 mb-20 p-relative card-no-title" title="">
              <div class="flex header-card">
                <Input class="mr-10" v-model:value="item.projectName" disabled/> <!-- v-model:value=""-->
                <div class="operation-icon flex">
                  <FormOutlined size="14" class="mr-10" @click="projectFunc('edit',item)"/>
                  <Popconfirm
                    :title="$t('page.common.delTipTitle')"
                    :ok-text="$t('page.common.confirm')"
                    :cancel-text="$t('page.common.cancel')"
                    @confirm="delProjectInfo(item.projectName)"
                    @cancel="cancel"
                  >
                    <CloseSquareOutlined /><!--item.projectName-->
                  </Popconfirm>
                </div>
              </div>
              <div class="list-title mt-10">
                {{ $t('page.systemManage.area') }}
              </div>
              <div class="area-img mt-10">
                <div class="flex flex-wrap gap-3">
                  <div class="flex-item img-item w-[calc(33.333%-8px)]" v-for="(obj,o) in item.areas" :key="o">
                    <Image class="user-imgs w-100 h-100" style="" :src="obj.areaImg"/>
                  </div> 
                </div>
              </div>
            </AnalysisChartCard>
          </div>
        </div>
        <div class="add-btn">
          <Button class="w-100" type="dashed" size="small" block @click="projectFunc('add')"><PlusOutlined /> {{ $t('page.common.add') }}</Button>
        </div>
     </div>
  </div>
  <div class="w-100 text-right">
    <Button type="primary" @click="submitFunc">{{ $t('page.common.save') }}</Button>
  </div>
  <Drawer class="w-[600px]" :footer="false" :title="$t('page.projectManage.projectInfo')">
    <Card class="card-item">
      <div class="w-100 mb-10">
        <span class="color-red">*</span> {{ $t('page.projectManage.name') }} :
      </div>
      <div class="w-100 mb-10">
        <Input class="mr-10" v-model:value="projectData.projectName"/>
      </div>
      <div class="w-100 mt-10 mb-10">
        {{ $t('page.systemManage.isSystemCreated') }} :
      </div>
      <div class="w-100 mb-10">
        <RadioGroup v-model:value="projectData.isSysCreated">
          <Radio v-for="(obj,v) in isSysCreated" :key="v" :value="obj.value">{{ obj.label }}</Radio>
        </RadioGroup>
      </div>
    </Card>
     <Card class="card-item mt-10">
      <div class="header-con flex">
        <div class="w-50">{{ $t('page.systemManage.area') }}</div>
        <div class="w-50 text-right"> <Tag color="green" class="pointer" @click="submitAreas">{{ $t('page.common.add') + $t('page.systemManage.area') }}</Tag> </div>
      </div>
      <div class="area-con mt-10">
        <div class="flex flex-wrap gap-3">
          <div class="flex-item img-item w-[calc(50%-8px)]" v-for="(infos,s) in areaData" :key="s">
            <div class="w-100 mb-10 flex">
              <div class="w-80">
                <span class="color-red">*</span> {{ $t('page.systemManage.areaName') }} :
              </div>
              <div class="w-20 text-right">
                <CloseSquareOutlined @click="delAreaInfo(s)"/>
              </div>
            </div>
            <div class="w-100 mb-10">
              <Input class="mr-10" v-model:value="infos.areaName"/>
            </div>
            <div class="w-100 mt-10 mb-10">
              {{ $t('page.systemManage.isSystemCreated') }} :
            </div>
            <div class="w-100 mb-10">
              <RadioGroup v-model:value="infos.isSysCreated">
                <Radio v-for="(obj,v) in isSysCreated" :key="v" :value="obj.value">{{ obj.label }}</Radio>
              </RadioGroup>
            </div>
            <div class="flex flex-wrap gap-3">
              <div class="flex-item img-item w-[calc(50%-8px)]">
                <Upload 
                  name="file"
                  :headers="requestHeaders"
                  :show-upload-list="false"
                  :action="uploadFileUrl"
                  :before-upload="beforeUpload"
                  @click="setAreaImgInfo(s)"
                  @change="handleChange"> 
                    <div v-if="!infos.img" type="primary" class="img-style">
                      <div class="text-center icon-style">
                        <PlusOutlined />
                      </div>
                      {{ $t('page.common.upload') }}
                    </div>
                    <div v-else>
                      <Image class="user-imgs" style="width: 100px;height:100px;" :src="infos.img"/>
                    </div>
                </Upload>
              </div>
            </div>
            <!-- <Image class="user-imgs w-100 h-100" style="" :src="obj.areaImg"/> -->
          </div> 
        </div>
      </div>
     </Card>
     <div class="mt-20 text-right">
      <Button type="primary" @click="submitInfo">{{ $t('page.common.save') }}</Button>
     </div>
  </Drawer>
</div>
</template>
<style lang="less" scoped>
.con{
  max-height: 55vh;
  overflow: hidden;
  overflow-y: auto;
}
.area-img{
  max-height: 100px;
  overflow-y: auto;
}
.list-label{
  // text-align: right;
  // line-height: 32px;
}
.left-con{
  border-right: 1px solid #36363a;
  padding-right: 20px;
}
:deep(.card-no-title .flex) {
  padding-bottom: 0px !important;
}
.card-item{
  // padding: 20px;
}
.list-con{
  max-height: 550px;
  overflow-y: auto;
}
.img-item{
  border: 1px solid #36363a;
  padding: 5px;
  min-height: 100px;
  border-radius: 5px;
}
.img-style{
  height: 100px;
  width: 100px;
  border: 1px dashed #eee;
  border-radius: 5px;
  background-color: rgba(238, 238, 238, 0.1);
  text-align: center;
  // line-height: 100px;
  font-size: 12px;
  align-items: baseline !important;
  padding-top: 30px;
  display: block;
}
</style>
