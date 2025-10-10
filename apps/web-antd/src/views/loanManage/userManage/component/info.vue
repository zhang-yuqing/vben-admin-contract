<script lang="ts" setup>
import { ref,onMounted,h,defineProps,watchEffect,watch,nextTick } from "vue";
import { Input, message,Button,Select,Tag,Tabs, Upload,Table,Image,Switch,Alert, } from "ant-design-vue";
import { CloseCircleOutlined,PlusOutlined,LeftSquareOutlined,RightSquareOutlined,ExclamationCircleOutlined,MinusSquareOutlined } from '@ant-design/icons-vue';
import { $t } from '#/locales';
//头像
import type { UploadChangeParam, UploadProps } from 'ant-design-vue';
import { useVbenForm, z  } from '#/adapter/form';

import { getTenantList,setLoanUserInfo,editLoanUserInfo } from '#/api'
import { handleIsCode,ArrObjectConversion,ObjectArrConversion } from '#/common'
import { useVbenModal, VbenButton, useVbenDrawer,AnalysisChartCard } from '@vben/common-ui';
import Codemirror from "codemirror-editor-vue3";

const emit = defineEmits<{ select: [string] }>();

//获取租户列表
const tenantData = ref([])
const getTenant = async () => {
  const { code,data,msg } = await getTenantList({page:{page:1,size:9999999}})
  if(!handleIsCode(code)){
    message.error(msg)
    return;
  }
  tenantData.value = data.list?.map(item => {return {label:item.name,value:item.code}});
  updateSchema([
     {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Select',
      // 对应组件的参数
      componentProps: {
        placeholder: $t('page.common.selectPlaceholder'),
        options:tenantData.value,
        onChange: (value) => {
          console.log(value)
        },
      },
      fieldName: 'tenantCode',
      label: $t('page.loanTextMsg.tenantCode'), 
      rules: 'required',
    },
  ])
}

//头像处理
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
const fileInfo = ref({filePath:null,fileUri:null})
const userImage = ref(null)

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
const handleChange = (info) => {
  if (info.file.status === 'uploading') {
    loading.value = true;
    return;
  }
  if (info.file.status === 'done') {
    let res = info.file.response;
    if(handleIsCode(res.code)){
      fileInfo.value = res.data;
      userImage.value = imageUrl.value + res.data.fileUri 
      return
    }
    message.error(res.data.msg);
  }
  if (info.file.status === 'error') {
    loading.value = false;
    message.error('upload error');
  }
};

//表单内容
const [Form,{resetForm,setFieldValue,setValues,updateSchema,getValues,setState}] = useVbenForm({
  // 所有表单项共用，可单独在表单内覆盖
  commonConfig: {
    // 所有表单项
    componentProps: {
      class: 'w-full',
    },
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
      component: 'Select',
      // 对应组件的参数
      componentProps: {
        placeholder: $t('page.common.selectPlaceholder'),
        options:tenantData.value,
        // onChange: (value) => {
        // },
      },
      fieldName: 'tenantCode',
      label: $t('page.loanTextMsg.tenantCode'), 
      rules: 'required',
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'account',
      label: $t('page.loanUser.account'),
      rules: z.string().min(1, { message:  $t('page.loanUser.account')}),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'realName',
      label: $t('page.loanUser.realName'),
      rules: z.string().min(1, { message:  $t('page.loanUser.realName')}),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'nickname',
      label: $t('page.loanUser.nickname'),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'password',
      label: $t('page.loanUser.password'),
      rules: z.string().min(1, { message:  $t('page.loanUser.password')}),
    },
    {
      component: 'RadioGroup',
      componentProps: {
        options: [
          {
            label: $t('page.common.man'),
            value: 1,
          },
          {
            label: $t('page.common.woman'),
            value: 2,
          },
        ],
      },
      defaultValue: 1,
      fieldName: 'sex',
      label: $t('page.loanUser.sex'),
    },
    {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Select',
      // 对应组件的参数
      componentProps: {
        placeholder: $t('page.common.selectPlaceholder'),
        options:[
          {
            label: $t('page.common.wx'),
            value: 1
          },
          {
            label: $t('page.common.wxOff'),
            value: 2
          },
          {
            label: $t('page.common.phoneH5'),
            value: 3
          },
          {
            label: $t('page.common.webPc'),
            value: 4
          },
          {
            label: $t('page.common.ios'),
            value: 5
          },
          {
            label: $t('page.common.android'),
            value: 6
          },
        ],
        // onChange: (value) => {
        // },
      },
      fieldName: 'channel',
      label: $t('page.loanUser.channel'), 
      rules: 'required',
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'mobile',
      label: $t('page.loanUser.mobile'),
      rules: z.string().min(1, { message:  $t('page.loanUser.mobile')}),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'email',
      label: $t('page.loanUser.email'),
    },
    {
      component: 'RadioGroup',
      componentProps: {
        options: [
          {
            label: $t('page.common.yes'),
            value: 1,
          },
          {
            label: $t('page.common.no'),
            value: 0,
          },
        ],
      },
      defaultValue: 0,
      fieldName: 'isNewUser',
      label: $t('page.loanUser.isNewUser'),
    },
    {
      component: 'RadioGroup',
      componentProps: {
        options: [
          {
            label: $t('page.common.yes'),
            value: 1,
          },
          {
            label: $t('page.common.no'),
            value: 0,
          },
        ],
      },
      defaultValue: 0,
      fieldName: 'isDisable',
      label: $t('page.loanUser.isDisable'),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'avatar',
      label: $t('page.loanUser.avatar'),
    },
  ]
})

async function onSubmit(values) {
  const parmas = modelType.value == 'add' ? {
    ...values,
    avatar:fileInfo.value.filePath
  } : {
    ...detailInfo,
    ...values,
    avatar:fileInfo.value.filePath
  }
  const { code,msg } = modelType.value == 'edit' ? await editLoanUserInfo(parmas) : await setLoanUserInfo(parmas)
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  message.success(msg)
  fileInfo.value = {filePath:null,fileUri:null};
  userImage.value = null;
  resetForm()
  emit('handleModelEvent')

}

const detailInfo = ref(null)
const modelType = ref('add')
const setInfoFunc = (type,obj) => {
  modelType.value = type;
  if(type == 'add') return;
  detailInfo.value = obj;
  if(type == 'view'){
    setState({ commonConfig: { disabled: true } });
  }
  setValues(obj)
}

onMounted(() => {
  getTenant();
})

defineExpose({
  setInfoFunc
}) 
</script>

<template>
  <div class="w-100">
    <Form :showDefaultActions="modelType == 'view' ? false : true" :disabled="true">
      <template #avatar="slotProps">
        <div v-bind="slotProps">
          <Upload 
          v-model:file-list="fileList"
          name="file"
          :headers="requestHeaders"
          :show-upload-list="false"
          :action="uploadFileUrl"
          :before-upload="beforeUpload"
          @change="handleChange"> 
            <div v-if="!userImage" type="primary" class="img-style">
              <div class="text-center icon-style">
                <PlusOutlined />
              </div>
              {{ $t('page.userManage.modelUpImg') }}
            </div>
            <div v-else>
               <Image class="user-imgs" style="width: 100px;height:100px;" :src="userImage"/>
            </div>
        </Upload>
        </div>
      </template>
    </Form>
  </div>
</template>
<style lang="less" scoped>
:deep(.items-center){
  // align-items: baseline !important; 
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
.user-imgs{
  width: 100px !important;
  height: 100px !important;
}
.icon-style{
  display: block;
  align-items: center;
  // margin-top: 30px;
  font-size: 16px;
}
</style>
