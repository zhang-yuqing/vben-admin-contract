<script setup lang="ts">
import { ref,onMounted,h,nextTick,defineExpose,watch } from "vue";
import { Input, message,Button,Select,Tag,Tabs ,Image,Popconfirm ,InputNumber,SelectOption,Upload,Switch } from "ant-design-vue";
import { CloseCircleOutlined,PlusOutlined,LeftSquareOutlined,RightSquareOutlined } from '@ant-design/icons-vue';
import { $t } from '#/locales';
import { getTenantAppInfo,setTenantInfo,editTenant,editTenantDb,getTenantDb  } from '#/api'
import { AnalysisChartCard } from '@vben/common-ui';
import { useVbenModal, VbenButton, useVbenDrawer } from '@vben/common-ui';
// import type { VxeGridProps } from '#/adapter/vxe-table';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import useClipboard from 'vue-clipboard3'
import { handleIsCode } from '#/common'


import { ColorPicker } from "vue3-colorpicker";
import "vue3-colorpicker/style.css";
import { useVbenForm, z  } from '#/adapter/form';

const type = ref('add')

const emit = defineEmits<{ select: [string] }>();
const isPublicDatabase = ref(false)

const [Form,{resetForm,setValues,updateSchema}] = useVbenForm({
  // 所有表单项共用，可单独在表单内覆盖
  commonConfig: {
    // 所有表单项
    componentProps: {
      class: 'w-full',
    },
    // labelClass: 'w-50'
  },

  // 提交函数
  showCollapseButton:false,
  handleSubmit: onSubmit,
  // 垂直布局，label和input在不同行，值为vertical
  // 水平布局，label和input在同一行
  scrollToFirstError: true,
  layout: 'horizontal',
  schema: [
    {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Input',
      // 对应组件的参数
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      // 字段名
      fieldName: 'userName',
      // 界面显示的label
      label: $t('page.userManage.modelUserName'),
      // rules: 'required',
      rules: z.string().min(1, { message:  $t('page.userManage.modelUserName')}),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'nickName',
      label: $t('page.userManage.modelNickname'),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'phone',
      label: $t('page.common.phone'),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'email',
      label: $t('page.common.email'),
    },
    {
      component: 'InputPassword',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'password',
      label: $t('page.userManage.modelPwd'),
      rules: z.string().min(1, { message:  $t('page.userManage.modelPwd')}),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'tenantName',
      label: $t('page.tenant.name'),
      rules: z.string().min(1, { message:  $t('page.tenant.name')}),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'code',
      label: $t('page.tenant.code'),
      rules: z.string().min(1, { message:  $t('page.tenant.code')}),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'isPublicDatabase',
      label: $t('page.tenant.isDatabase'),
      // rules: z.string().min(1, { message:  $t('page.tenant.isDatabase')}),
    },
    {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Select',
      // 对应组件的参数
      componentProps: {
        placeholder: $t('page.common.selectPlaceholder'),
        options:[
          {
            label: "mysql",
            value: "mysql",
          }
        ]
      },
      defaultValue: "mysql",
      // 字段名
      fieldName: 'dbType',
      // 界面显示的label
      label: $t('page.tenant.dataType'),
      formItemClass: isPublicDatabase.value == true ? 'hidden' : '',
      // rules: 'required',
      rules: isPublicDatabase.value == false ?  z.string().min(1, { message:  $t('page.tenant.dataType')}) : '',
    },{
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Input',
      // 对应组件的参数
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      // 字段名
      fieldName: 'dbHost',
      // 界面显示的label
      label: $t('page.tenant.dataUrl'),
      formItemClass: isPublicDatabase.value == true ? 'hidden' : '',
      // rules: 'required',
      rules: isPublicDatabase.value == false ?  z.string().min(1, { message:  $t('page.tenant.dataUrl')}) : '',
    },{
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Input',
      // 对应组件的参数
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      // 字段名
      fieldName: 'dbPort',
      // 界面显示的label
      label: $t('page.tenant.port'),
      formItemClass: isPublicDatabase.value == true ? 'hidden' : '',
      // rules: 'required',
      rules: isPublicDatabase.value == false ?  z.string().min(1, { message:  $t('page.tenant.port')}) : '',
    },{
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Input',
      // 对应组件的参数
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      // 字段名
      fieldName: 'dbUser',
      // 界面显示的label
      label: $t('page.tenant.dataUser'),
      formItemClass: isPublicDatabase.value == true ? 'hidden' : '',
      // rules: 'required',
      rules: isPublicDatabase.value == false ?  z.string().min(1, { message:  $t('page.tenant.dataUser')}) : '',
    },{
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Input',
      // 对应组件的参数
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      // 字段名
      fieldName: 'dbPassword',
      // 界面显示的label
      label: $t('page.tenant.dataPwd'),
      formItemClass: isPublicDatabase.value == true ? 'hidden' : '',
      // rules: 'required',
      rules: isPublicDatabase.value == false ?  z.string().min(1, { message:  $t('page.tenant.dataPwd')}) : '',
    },
    {
      component: 'Switch',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      formItemClass: isPublicDatabase.value == true ? 'hidden' : '',
      fieldName: 'dbStatus',
      label: $t('page.tenant.dataStatus'),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'title',
      label: $t('page.oemConfiguration.zhTitle'),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'titleEn',
      label: $t('page.oemConfiguration.enTitle'),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'color',
      label: $t('page.oemConfiguration.color'),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'bgImg',
      label: $t('page.oemConfiguration.background'),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'logoImg',
      label: $t('page.oemConfiguration.logo'),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.tenant.info'),
      },
      fieldName: 'companyInfo',
      label: $t('page.oemConfiguration.info'),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'filing',
      label: $t('page.oemConfiguration.filing'),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.tenant.icp'),
      },
      fieldName: 'ICPbeiAnNum',
      label: $t('page.oemConfiguration.icp'),
    },
  ]
})

//背景颜色
const bgColor = ref('')

// 提取 RGB 分量
function extractRgbValues(rgbStr){
  // 正则表达式1. 正则匹配括号内的内容（如 "81, 45, 167"）
  // 2. 按逗号分割并去除空格
  // 3. 转换为数字类型
  const match = rgbStr.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
  
  if (match && match.length === 4) {
    return [
      parseInt(match[1], 10),
      parseInt(match[2], 10),
      parseInt(match[3], 10)
    ];
  }
  
  return []; // 格式不匹配时返回空数组
}

// RGB 转十六进制的工具函数
const rgbToHex = (r, g, b) => {
  // 确保数值在 0-255 范围内
  const clamp = (val) => Math.max(0, Math.min(255, Math.round(val)));
  
  // 转换为两位十六进制数，不足补 0
  const toHex = (val) => {
    const hex = clamp(val).toString(16);
    return hex.padStart(2, '0');
  };
  
  // 拼接为 #rrggbb 格式（小写）
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
};


//图片处理
const imageUrl = ref(import.meta.env.VITE_FILE_API_URL)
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
const bgFileInfo = ref({filePath:null,fileUri:null})
const logoFileInfo = ref({filePath:null,fileUri:null})
const bgImage = ref(null)
const logoImage = ref(null);
const imgType = ref('logo')

const clickImgTypeFunc = (type) => {
  imgType.value = type;
}

const handleChange = (info: UploadChangeParam) => {
  if (info.file.status === 'uploading') {
    loading.value = true;
    return;
  }
  if (info.file.status === 'done') {
    let res = info.file.response;
    if(handleIsCode(res.code)){
      if(imgType.value == 'logo'){
       logoFileInfo.value = res.data
       logoImage.value = imageUrl.value + res.data.fileUri
      }else{
        bgFileInfo.value = res.data
        bgImage.value = imageUrl.value + res.data.fileUri
      }
      return
    }
    message.error(res.data.msg);
  }
  if (info.file.status === 'error') {
    loading.value = false;
    message.error('upload error');
  }
};

//备案号

const provinceObj = ref({
  "jing": "京",
  "tianjing": "津",
  "shanxi": "晋",
  "xiang": "湘",
  "gan": "赣",
  "hu": "沪",
  "yu": "渝",
  "hebei": "冀",
  "liao": "辽",
  "jilin": "吉",
  "he": "黑",
  "su": "苏",
  "zhe": "浙",
  "wan": "皖",
  "min": "闽",
  "lv": "鲁",
  "henan": "豫",
  "e": "鄂",
  "qing": "青",
  "yue": "粤",
  "qong": "琼",
  "chuan": "川",
  "qian": "黔",
  "dian": "滇",
  "shan": "陕",
  "gansu": "甘",
  "zang": "藏",
  "gui": "桂",
  "nei": "内蒙古",
  "ning": "宁",
  "xin": "新",
  "gang": "港",
  "ao": "澳",
  "tai": "台"
})
// 转换逻辑：遍历对象的 key 和 value，组装成目标数组
const provinceArr = Object.entries(provinceObj.value).map(([key, value]) => ({
  label: key,   // 对象的 key 对应目标数组的 label
  value: value  // 对象的 value 对应目标数组的 value
}));

const filingInfo = ref({
  province:provinceArr[14].value,
  beiAnNum:"",
  ICPbeiAnNum:null,
  companyInfo:"",
})

const userInfo = ref(null)
//数据库是否公用
const switchStatusFunc = () => {
  updateSchema([{
    // 组件需要在 #/adapter.ts内注册，并加上类型
    component: 'Select',
    // 对应组件的参数
    componentProps: {
      placeholder: $t('page.common.selectPlaceholder'),
      options:[
        {
          label: "mysql",
          value: "mysql",
        }
      ]
    },
    defaultValue: "mysql",
    // 字段名
    fieldName: 'dbType',
    // 界面显示的label
    label: $t('page.tenant.dataType'),
    formItemClass: isPublicDatabase.value == true ? 'hidden' : '',
    // rules: 'required',
    rules: isPublicDatabase.value == false ?  z.string().min(1, { message:  $t('page.tenant.dataType')}) : '',
  },{
    // 组件需要在 #/adapter.ts内注册，并加上类型
    component: 'Input',
    // 对应组件的参数
    componentProps: {
      placeholder: $t('page.common.placeholder'),
    },
    // 字段名
    fieldName: 'dbHost',
    // 界面显示的label
    label: $t('page.tenant.dataUrl'),
    formItemClass: isPublicDatabase.value == true ? 'hidden' : '',
    // rules: 'required',
    rules: isPublicDatabase.value == false ?  z.string().min(1, { message:  $t('page.tenant.dataUrl')}) : '',
  },{
    // 组件需要在 #/adapter.ts内注册，并加上类型
    component: 'Input',
    // 对应组件的参数
    componentProps: {
      placeholder: $t('page.common.placeholder'),
    },
    // 字段名
    fieldName: 'dbPort',
    // 界面显示的label
    label: $t('page.tenant.port'),
    formItemClass: isPublicDatabase.value == true ? 'hidden' : '',
    // rules: 'required',
    rules: isPublicDatabase.value == false ?  z.string().min(1, { message:  $t('page.tenant.port')}) : '',
  },{
    // 组件需要在 #/adapter.ts内注册，并加上类型
    component: 'Input',
    // 对应组件的参数
    componentProps: {
      placeholder: $t('page.common.placeholder'),
    },
    // 字段名
    fieldName: 'dbUser',
    // 界面显示的label
    label: $t('page.tenant.dataUser'),
    formItemClass: isPublicDatabase.value == true ? 'hidden' : '',
    // rules: 'required',
    rules: isPublicDatabase.value == false ?  z.string().min(1, { message:  $t('page.tenant.dataUser')}) : '',
  },{
    // 组件需要在 #/adapter.ts内注册，并加上类型
    component: 'Input',
    // 对应组件的参数
    componentProps: {
      placeholder: $t('page.common.placeholder'),
    },
    // 字段名
    fieldName: 'dbPassword',
    // 界面显示的label
    label: $t('page.tenant.dataPwd'),
    formItemClass: isPublicDatabase.value == true ? 'hidden' : '',
    // rules: 'required',
    rules: isPublicDatabase.value == false ?  z.string().min(1, { message:  $t('page.tenant.dataPwd')}) : '',
  },{
      component: 'Switch',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      defaultValue: false,
      formItemClass: isPublicDatabase.value == true ? 'hidden' : '',
      fieldName: 'dbStatus',
      label: $t('page.tenant.dataStatus'),
    },])
}

const dbStatus = ref(false)
//保存
async function onSubmit(values) {
  filingInfo.value.companyInfo = values.companyInfo;
  filingInfo.value.ICPbeiAnNum = values.ICPbeiAnNum;
  let footer = JSON.stringify(filingInfo.value) 
  const [r, g, b] = extractRgbValues(bgColor.value);

  const parame = {
    adminUserInfo:{
      email: values.email,
      nickName: values.nickName,
      password: values.password,
      phone: values.phone,
      userName: values.userName
    },
    info:{
      backgroundColour:bgColor.value != '' ?rgbToHex(r, g, b) : '',
      backgroundImg: bgFileInfo.value.filePath,
      logoImg: logoFileInfo.value.filePath,
      isUpdateBackgroundImg:true,
      isUpdateLogoImg:true,
      title:values.title,
      titleEn:values.titleEn,
      name:values.tenantName,
      code:values.code,
      footer:JSON.stringify(footer),
      isPublicDatabase:isPublicDatabase.value,
    },
    // isPublicDatabase:isPublicDatabase.value,
    dbShardInfo:{
      dbType:values.dbType,
      dbHost:values.dbHost,
      dbPort:Number(values.dbPort), 
      dbUser:values.dbUser,
      dbPassword:values.dbPassword,
      status: dbStatus.value == true ? 1 : 2,
    }
  }
  console.log(parame);
  type.value == 'edit' ? (parame.info.id = userInfo.value.id,parame.info.isPublicDatabase = isPublicDatabase.value) : '';
  console.log(type.value)
  const { code,msg } = type.value == 'add' ? await setTenantInfo(parame) : await editTenant(parame.info);
  if(!handleIsCode(code)){
    message.error(msg);
    return;
  }
  if(type.value == 'edit'){
    await editdb(parame)
  }
  message.success(msg);
  emit('handleEvent')
  resetFunc();
}

const editdb = async (obj) => {
  let parame = isPublicDatabase.value == false ? {
    ...obj.dbShardInfo,
    id: obj.info.id,
  } : {
    dbType:null,
    dbHost:null,
    dbPort:null, 
    dbUser:null,
    dbPassword:null,
    status:null,
  }
  const { code,msg } = await editTenantDb(parame)
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
}


const resetFunc = () => {
  bgImage.value = "";
  bgFileInfo.value.filePath= '';
  logoFileInfo.value.filePath= "";
  logoImage.value = "";
  isPublicDatabase.value = false;
  filingInfo.value = {
    province:provinceArr[14].value,
    beiAnNum:"",
    ICPbeiAnNum:null,
    companyInfo:"",
  }
  userInfo.value = null;
  // disabled
  updateSchema([
    {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Input',
      // 对应组件的参数
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      // 字段名
      fieldName: 'userName',
      // 界面显示的label
      label: $t('page.userManage.modelUserName'),
      formItemClass: type.value == 'edit' ? 'hidden' : '',
      // rules: 'required',
      rules: z.string().min(1, { message:  $t('page.userManage.modelUserName')}),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'nickName',
      disabled: type.value == 'edit' ? true : false,
      label: $t('page.userManage.modelNickname'),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'phone',
      disabled: type.value == 'edit' ? true : false,
      label: $t('page.common.phone'),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'email',
      disabled: type.value == 'edit' ? true : false,
      label: $t('page.common.email'),
    },
    {
      component: 'InputPassword',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'password',
      formItemClass: type.value == 'edit' ? 'hidden' : '',
      disabled: type.value == 'edit' ? true : false,
      label: $t('page.userManage.modelPwd'),
      rules: type.value == 'edit' ? "" : z.string().min(1, { message:  $t('page.userManage.modelPwd')}),
    },
    // {
    //   component: 'Input',
    //   componentProps: {
    //     placeholder: $t('page.common.placeholder'),
    //   },
    //   fieldName: 'tenantName',
    //   disabled: type.value == 'edit' ? true : false,
    //   label: $t('page.tenant.name'),
    //   rules: z.string().min(1, { message:  $t('page.tenant.name')}),
    // },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'code',
      disabled: type.value == 'edit' ? true : false,
      label: $t('page.tenant.code'),
      rules: z.string().min(1, { message:  $t('page.tenant.code')}),
    },
  ])
  resetForm();

}

const showModel = (val,obj) => {
  isPublicDatabase.value = false;
  type.value = val;
  resetFunc();
  if(val == 'edit'){
    getInfo(obj);
    getdbInfo(obj);
    userInfo.value = obj;
  }
}

//获取数据库详情
const getdbInfo = async (val) => {
  const { code,data,msg } = await getTenantDb(val.code)
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  // isPublicDatabase.value = data != null ? true : false;
  data != null ? setValues(data) : ''
}

// 获取详情
const getInfo = async (val) => {
  const { code,data,msg } = await getTenantAppInfo({code:val.code,id:val.id})
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  let info = {...data,...data.adminUserInfo }//Object.assign(data,data.adminUserInfo)
  let footer = info.footer != '{}' ? JSON.parse(info.footer) : info.footer
  let obj = {...footer,...info}
  console.log("footer",obj)
  obj.tenantName = obj.name
  bgColor.value = obj.backgroundColour;
  logoImage.value = obj.logoImg != '' ? imageUrl.value + obj.logoImg : ''
  bgImage.value =  obj.backgroundImg != '' ? imageUrl.value + obj.backgroundImg : ''
  obj.beiAnNum = obj.beiAnNum == null ?  obj.province + '-' + '' :  obj.province + '-' + obj.beiAnNum
  // userInfo.value = obj;
  bgFileInfo.value.filePath =  obj.backgroundImg
  logoFileInfo.value.filePath =  obj.logoImg
  filingInfo.value = JSON.parse(footer)
  isPublicDatabase.value = data.isPublicDatabase
  console.log(obj)
  setValues(obj)
  switchStatusFunc()
}

defineExpose({
  showModel
})

</script>
  
<template>
  <div>
    <Form>
      <template #isPublicDatabase="slotProps">
        <div class="w-100 flex" v-bind="slotProps">
          <div class="w-100" style="display:block" v-bind="slotProps">
            <Switch v-model:checked="isPublicDatabase" @change="switchStatusFunc" :checked-children="$t('page.common.yes')" :un-checked-children="$t('page.common.no')" />
          </div>
        </div>
      </template>
      <template #dbStatus="slotProps">
        <div class="w-100 flex" v-bind="slotProps">
          <div class="w-100" style="display:block" v-bind="slotProps">
            <Switch v-model:checked="dbStatus" :checked-children="$t('page.common.yes')" :un-checked-children="$t('page.common.no')" />
          </div>
        </div>
      </template>
      <template #color="slotProps">
        <div class="w-100 flex" v-bind="slotProps">
          <div class="w-50">
            <Input class="w-100" disabled v-model:value="bgColor"></Input>
          </div>
          <div class="w-50 text-center">
            <ColorPicker v-model:pureColor="bgColor" :show-alpha="true" />
          </div>
        </div>
      </template>
      <template #bgImg="slotProps">
        <div class="img-con" v-bind="slotProps" @click="clickImgTypeFunc('bg')">
          <Upload 
            name="file"
            :headers="requestHeaders"
            :show-upload-list="false"
            :action="uploadFileUrl"
            :before-upload="beforeUpload"
            @change="handleChange"> 
              <div v-if="!bgImage" type="primary" class="img-style">
                <div class="text-center icon-style">
                  <PlusOutlined />
                </div>
                {{ $t('page.common.upload') }}
              </div>
              <div v-else>
                <Image class="user-imgs" style="width: 100px;height:100px;" :src="bgImage || 'https://unpkg.com/@vbenjs/static-source@0.1.7/source/avatar-v1.webp'"/>
              </div>
          </Upload>
        </div>
      </template>
      <template #logoImg="slotProps">
        <div class="img-con" v-bind="slotProps" @click="clickImgTypeFunc('logo')">
          <Upload 
            name="file"
            :headers="requestHeaders"
            :show-upload-list="false"
            :action="uploadFileUrl"
            :before-upload="beforeUpload"
            @change="handleChange"> 
              <div v-if="!logoImage" type="primary" class="img-style">
                <div class="text-center icon-style">
                  <PlusOutlined />
                </div>
                {{ $t('page.common.upload') }}
              </div>
              <div v-else>
                <Image class="user-imgs" style="width: 100px;height:100px;" :src="logoImage || 'https://unpkg.com/@vbenjs/static-source@0.1.7/source/avatar-v1.webp'"/>
              </div>
          </Upload>
        </div>
      </template>
      <template #filing="slotProps">
        <div class="w-100" v-bind="slotProps">
          <InputNumber class="w-100" v-model:value="filingInfo.beiAnNum">
            <template #addonBefore>
              <Select style="min-width: 120px" v-model:value="filingInfo.province">
                <SelectOption v-for="(item,i) in provinceArr" :key="i" :value="item.value">{{ $t('page.province.'+item.label) }}</SelectOption>
              </Select>
            </template>
          </InputNumber>
        </div>
      </template>
    </Form>
  </div>
</template>
<style lang="less" scoped>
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
