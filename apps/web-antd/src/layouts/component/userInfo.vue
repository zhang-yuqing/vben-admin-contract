<script lang="ts" setup>
import { ref,onMounted,h } from "vue";
import { SquaresUnite } from '@vben/icons';
// import { useAccessStore, useUserStore } from '@vben/stores';
import useClipboard from 'vue-clipboard3'
import { Input, message } from "ant-design-vue";
import { $t } from '#/locales';
import { editUserInfo,getUserInfo } from '#/api'

import { Button, Image, Switch, Tag,Upload } from 'ant-design-vue';
import { defineComponent } from 'vue';
import { useVbenForm } from '#/adapter/form';
import moment from 'moment';
import { handleTimestamp,handleIsCode } from '#/common'

//用户更新数据
const fromInfo = ref({
  headImg:"",
  isUpdateHeadImg:true,
  nickName:"",
})

const isBtnDisabled = ref<Boolean>(true)

const token = ref('')
token.value = localStorage.getItem("token")
token.value = JSON.parse(token.value).accessToken
const requestHeaders = ref({
  "ithings-token": token.value,
  "ithings-user-role": 1,
})
// const userStore = useUserStore();
// console.log(userStore.userInfo)
const uploadApi= ref('');
const userInfo = ref('{}');
userInfo.value = localStorage.getItem("userInfo");//userStore.userInfo.info
userInfo.value = JSON.parse(userInfo.value);
const userRoles = ref(userInfo.value.roles)
fromInfo.value.nickName = userInfo.value.info.nickName;
//复制内容
const { toClipboard } = useClipboard()
const copyInfo = (val) => {
  console.log(val)
   toClipboard(val);
   message.success($t('ui.widgets.userInfo.copyMsg'));
}

//获取用户信息
const getInfo = async () => {
  const parameter = {
    userID: userInfo.value.info.userID,
    // withRoles: false//userInfo.value.
  }

  const { code,data,msg} = await getUserInfo(parameter);
  if(handleIsCode(code)){
    userInfo.value.info = data;
    let commonTime = handleTimestamp(data.createdTime);
    setValues({
      nickName: data.nickName,
      createdTime: moment(commonTime).format('YYYY-MM-DD HH:mm:ss'),//moment(data.createdTime).format('YYYY-MM-DD HH:mm:ss'),
    });
    console.log(userInfo.value.info)
    return
  }
  message.error(msg)
}


//更换头像
import type { UploadChangeParam, UploadProps } from 'ant-design-vue';

const fileList = ref([]);
const loading = ref<boolean>(false);
const imageUrl = ref(import.meta.env.VITE_FILE_API_URL)
const uploadFileUrl = ref(import.meta.env.VITE_UPLOAD_FILE_API_URL)
const isCodeBtnType = ref<boolean>(false)
const isShowCode = ref<boolean>(false)
const codeInfo = ref({
  code: ""
})

function getBase64(img: Blob, callback: (base64Url: string) => void) {
  const reader = new FileReader();
  reader.addEventListener('load', () => callback(reader.result as string));
  reader.readAsDataURL(img);
}
const beforeUpload = (file: UploadProps['fileList'][number]) => {
  // const isJpgOrPng = file.type === 'image/jpeg' || file.type === 'image/png';
  // if (!isJpgOrPng) {
  //   message.error('You can only upload JPG file!');
  // }
  // const isLt2M = file.size / 1024 / 1024 < 2;
  // if (!isLt2M) {
  //   message.error('Image must smaller than 2MB!');
  // }
  // return isJpgOrPng && isLt2M;
};
const handleChange = (info: UploadChangeParam) => {
  if (info.file.status === 'uploading') {
    loading.value = true;
    return;
  }
  if (info.file.status === 'done') {
    let res = info.file.response;
    console.log('更换头像',res.data)
    if(handleIsCode(res.code)){
      userInfo.value.info.headImg = imageUrl.value + res.data.fileUri;
      fromInfo.value.headImg = res.data.filePath;
      isBtnDisabled.value = false
      localStorage.setItem("userInfo",JSON.stringify(userInfo.value))
      return
    }
    message.error(res.data.msg);
    // Get this url from response in real world.
    // getBase64(info.file.originFileObj, (base64Url: string) => {
    //   userInfo.value.info.headImg = base64Url;
    //   loading.value = false;
    // });
  }
  if (info.file.status === 'error') {
    loading.value = false;
    message.error('upload error');
  }
};

//表单信息
const [Form,{getValues,setValues,updateSchema  }] = useVbenForm({
  // 所有表单项共用，可单独在表单内覆盖
  showDefaultActions: false, //隐藏操作按钮
  commonConfig: {
    // 所有表单项
    componentProps: {
      class: 'w-full',
    },
    labelWidth: 120
    // labelClass: 'w-2/6',
  },
  layout: 'horizontal',
  schema: [
    {
      component: 'Input',
      fieldName: 'nickName',
      label: $t('ui.widgets.userInfo.nickname'),
      componentProps:{
        onChange: ({target:{value}}) => {
          if(userInfo.value.info.nickName !== value){
            isBtnDisabled.value = false;
            return
          }
          isBtnDisabled.value = true;
        },
      }
    },
    {
      component: 'Input',
      fieldName: 'createdTime',
      disabled: false,
      label: $t('ui.widgets.userInfo.time'), 
      componentProps: {
        disabled: true, // 禁用该字段
      },
    },
    {
      component: 'Input',
      fieldName: 'email',
      label: $t('ui.widgets.userInfo.email'), 
    },
    {
      component: 'Input',
      fieldName: 'phone',
      label: $t('ui.widgets.userInfo.phone'), 
    },
  ],
  wrapperClass: 'grid-cols-1',
});


//code表单
const [codeForm] = useVbenForm({
  // 所有表单项共用，可单独在表单内覆盖
  showDefaultActions: false, //隐藏操作按钮
  commonConfig: {
    // 所有表单项
    componentProps: {
      class: 'w-full',
    },
    labelWidth: 120
    // labelClass: 'w-2/6',
  },
  schema: [ {
    component: 'Input',
    fieldName: 'code',
    label: $t('ui.widgets.userInfo.code'),  
    componentProps:{
      onChange: ({target:{value}}) => {
         codeInfo.value.code = value;
         console.log("验证码值")
      },
    }
  }]
})

//用户状态
const [userForm] = useVbenForm({
  // 所有表单项共用，可单独在表单内覆盖
  showDefaultActions: false, //隐藏操作按钮
  commonConfig: {
    // 所有表单项
    componentProps: {
      class: 'w-full',
    },
    labelWidth: 120
    // labelClass: 'w-2/6',
  },
  schema: [ {
    fieldName: 'state',
    label: $t('ui.widgets.userInfo.state'),  
  },{
    fieldName: 'role',
    label: $t('ui.widgets.userInfo.allRole'),  
  }]
})
const bindCodeBtn = async (type) => {
  let info = await getValues()
  if(type == "phone"){
    isShowCode.value = true;
    if(info.phone) isCodeBtnType.value = true;
    
    return
  }
  isShowCode.value = true;
  if(info.email) isCodeBtnType.value = false;
  
}

//提交更新
const updateInfo = async () => {
  const { code,msg } = await editUserInfo(fromInfo.value);
  if(!handleIsCode(code)){
    message.error(msg);
    return
  }
  message.success(msg);
  isBtnDisabled.value = false;
}

const userImage = imageUrl.value + userInfo.value?.info.headImg 
console.log(userImage)


const tenantCode = localStorage.getItem('tenantCode')
onMounted(() => {
  getInfo()
})

</script>
<template>
<div class="drawer-container">
  <div class="header">
     <div class="flex">
      <div class="user-img">
        <Image class="user-imgs" style="border-radius:50%" :src="userImage || 'https://unpkg.com/@vbenjs/static-source@0.1.7/source/avatar-v1.webp'"/>
      </div>
      <div class="user-info pl-20">
        <div class="user-name font-14 color-gray flex" @click="copyInfo(userInfo.info.userName || '' )">{{ userInfo.info.userName || '' }} <SquaresUnite class="ml-10" size="14"/></div>
        <div class="user-id mt-10 font-12 color-gray flex" @click="copyInfo(userInfo.info.userID || '' )">{{$t('ui.widgets.userInfo.accountID')}} : {{ userInfo.info.userID || '' }} <SquaresUnite class="ml-10" size="14"/></div>
        <div class="user-code mt-10 font-12 color-gray flex" @click="copyInfo(tenantCode || '' )">{{$t('ui.widgets.userInfo.tenantCode')}} : {{ tenantCode || '' }} <SquaresUnite class="ml-10" size="14"/></div>
      </div>
      <div class="edit-img">
        <!-- <Button type="primary" ghost @click="editAvatar">更换头像</Button> -->
         <Upload 
         v-model:file-list="fileList"
          name="file"
          :headers="requestHeaders"
          :show-upload-list="false"
          :action="uploadFileUrl"
          :before-upload="beforeUpload"
          @change="handleChange"> 
            <Button type="primary" ghost>{{ $t('ui.widgets.userInfo.editAvatar') }}</Button>
          </Upload>
      </div>
     </div>
  </div>
  <div class="con mt-20">
    <div class="mb-20">
      <Form>
        <template #phone="slotProps">
          <div class="flex w-100">
            <div class="group-input">
              <Input :placeholder="$t('ui.widgets.userInfo.placeholder')" v-bind="slotProps" />
            </div>
            <div class="group-btn text-right">
              <Button type="primary" @click="bindCodeBtn('phone')">{{ $t('ui.widgets.userInfo.bindBtn') }}</Button>
            </div>
          </div>
        </template>
        <template #email="slotProps">
          <div class="flex w-100">
            <div class="group-input">
              <Input :placeholder="$t('ui.widgets.userInfo.placeholder')" v-bind="slotProps" />
            </div>
            <div class="group-btn text-right">
              <Button type="primary" @click="bindCodeBtn('email')">{{$t('ui.widgets.userInfo.bindBtn')}}</Button>
            </div>
          </div>
          
        </template>
      </Form>
      <codeForm v-if="isShowCode">
        <template #code="slotProps">
          <div class="flex w-100">
            <div class="group-input" style="width: 60%">
              <Input :placeholder="$t('ui.widgets.userInfo.placeholder')" v-bind="slotProps" />
            </div>
            <div class="group-btn text-right" style="width: 40%">
              <Button type="primary">{{ isCodeBtnType == true ? $t('ui.widgets.userInfo.phoneCodeTip') : $t('ui.widgets.userInfo.emailCodeTip') }}</Button>
            </div>
          </div>
        </template>
      </codeForm>
      <userForm>
        <template #state="slotProps">
          <div class="flex" >
              <div class="bg-color-success status-btn" v-bind="slotProps">正常</div>
          </div>
        </template>
        <template #role="slotProps">
          <div class="flex"  v-bind="slotProps">
              <div class="bg-color-processing status-btn mr-10" v-for="(item,i) in userRoles" :key="i">
                {{ item.name }}
              </div>
          </div>
        </template>
      </userForm>
    </div>
    <div class="text-center">
      <Button type="primary" class="" :disabled="isBtnDisabled" @click="updateInfo">{{ $t('ui.widgets.userInfo.updateData') }}</Button>
    </div>
  </div>
</div>
    
  
</template>
<style lang="less" scoped>
.drawer-container{
  padding: 20px 40px;
}
.user-img{
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background-color: plum;
}
.user-info{
  width: calc(100% - 130px);
}
.avatar-uploade-btn{
  
}
:deep(.user-imgs){
  width: 50px;
  height: 50px;
  border-radius: 50% !important;
}
.group-input{
  width: 75%;
}
.group-btn{
  width: 25%;
}
</style>
