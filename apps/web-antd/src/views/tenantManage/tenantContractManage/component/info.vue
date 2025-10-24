<script lang="ts" setup>
import { ref,onMounted,h,defineProps,watchEffect,watch,nextTick,defineExpose } from "vue";
import { Input, message,Button,Select,Tag,Tabs, Upload,Table,Image,Switch,Alert,Spin } from "ant-design-vue";
import { CloseCircleOutlined,PlusOutlined,LeftSquareOutlined,RightSquareOutlined,ExclamationCircleOutlined,MinusSquareOutlined } from '@ant-design/icons-vue';
import { $t } from '#/locales';
//头像
import type { UploadChangeParam, UploadProps } from 'ant-design-vue';
import { useVbenForm, z  } from '#/adapter/form';

import { setContractFileInfo,editUserContractManagementInfo  } from '#/api'
import { handleIsCode,convertProxyToFile,downloadFile } from '#/common'
import { useVbenModal, VbenButton, useVbenDrawer,AnalysisChartCard } from '@vben/common-ui';
import Codemirror from "codemirror-editor-vue3";
import EditorTemp from '#/views/common/editor.vue'
const emit = defineEmits<{ select: [string] }>();



const [Form,{resetForm,setFieldValue,setValues,updateSchema,getValues}] = useVbenForm({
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
      component: 'Input',
      componentProps: {
        placeholder: $t('page.contractManage.name'),
      },
      fieldName: 'contractTitle',
      label: $t('page.contractManage.name'),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.authentication.phone'),
      },
      fieldName: 'userMobile',
      label: $t('page.authentication.phone'),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.authentication.phone'),
      },
      fieldName: 'tenantCode',
      disabled: true,
      label: $t('page.authentication.code'),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.contractManage.name'),
      },
      fieldName: 'statusText',
      disabled: true,
      label: $t('page.common.status'),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.contractManage.name'),
      },
      fieldName: 'userVerificationStatusText',
      disabled: true,
      label: $t('page.authentication.userStatus'),
    },
    {
      component: 'Select',
      componentProps: {
        placeholder: $t('page.contractManage.upload'),
      },
      fieldName: 'template',
      label: $t('page.contractManage.upload'),
    },
    {
      component: 'downFile',
      componentProps: {
        placeholder: $t('page.contractManage.templete'),
      },
      fieldName: 'downFile',
      label: $t('page.contractManage.templete'),
    },
  ]
})
const editorValue = ref('')
const modelType = ref('add')
const detailInfo = ref(null)
async function onSubmit() {
  const values = await getValues();
  const params = {
    template: fileInfos.value,
    title: values.title
  }
  console.log(values)
  console.log(params)
  // const { code,msg } = await setContractList(params)//modelType.value == 'edit' ? await editLoanConfigInfo(parmas) : await setLoanConfigInfo(parmas)
  // if(!handleIsCode(code)){
  //   message.error(msg)
  //   return
  // }
  // message.success(msg)
  // resetForm()
  // emit('handleModelEvent')
}

//上传附件处理
const uploadFileUrl = ref(import.meta.env.VITE_UPLOAD_FILE_API_URL)
const viewFileUrl = ref(import.meta.env.VITE_FILE_API_URL)


const loading = ref<boolean>(false);

const token = ref('')
token.value = localStorage.getItem("token")
token.value = JSON.parse(token.value).accessToken
const requestHeaders = ref({
  "ithings-token": token.value,
  "ithings-user-role": 1,
})
const fileInfo = ref({filePath:null,fileUri:null,convertedImageUrls:null})

const fileList = ref([]);
const isFileFormat = ref(false)
const beforeUpload = (file: UploadProps['fileList'][number]) => {
  console.log(file.type)
  isFileFormat.value = true;
  return true;
  // const isJpgOrPng = file.type === 'application/pdf';
  // if (!isJpgOrPng) {
  //   message.error($t('page.contractManage.fileType'));
  // }
  // return isJpgOrPng
};
const handleChange = async (info: UploadChangeParam) => {
  console.log(fileList.value)
  if(!isFileFormat.value) {
    fileList.value.length = 0;
    return
  };
  const file = convertProxyToFile(fileList.value[0])
  // fileInfos.value = file;
  // 1. 构造 FormData
  if(!fileList.value[0]) return;
  const formData = new FormData();
  formData.append('file', file); // 追加文件
  console.log(formData)
  imgloading.value = true;
  const { code,data,msg } = await setContractFileInfo(formData);
  if(!handleIsCode(code)){
    imgloading.value = false;
    message.error(msg)
    return 
  }
  fileInfo.value = data;
  pdfSrc.value = [];
  let timer = setTimeout(() => {
    clearTimeout(timer);
    pdfSrc.value = data.convertedImageUrls?.map(item => {
      return viewFileUrl.value + item
    })
    imgloading.value = false;
  },1000)
  // pdfSrc.value = viewFileUrl.value + data.fileUri
  console.log(pdfSrc.value)
};
const imgloading = ref(true);

const btnText = ref( $t('page.contractManage.upload') )
const pdfSrc = ref(null)
const formDefault = ref(true);
const fileTempName = ref("fileName")
const setInfoFunc = (type,obj) => {
  modelType.value = type;
  detailInfo.value = obj;
  btnText.value = $t('page.contractManage.upload')
  console.log(obj);
  let fileName = obj.contractUrl?.split('/').pop()
  fileName = fileName.split('.').shift()
  fileTempName.value = fileName;
  imgloading.value = true;
  let timer = setTimeout(() => {
    imgloading.value = false;
    clearTimeout(timer)
    let fileData = null;
    fileData = type == "edit" ? fileInfo.value.convertedImageUrls = obj.contractImageUrls : fileInfo.value.convertedImageUrls = obj.originalContractImageUrls
    if(obj.status == 3 && type == 'view'){
      fileData = obj.signedContractImageUrls
    }
    console.log(fileData)
    pdfSrc.value = fileData?.map(item => {
      return item = viewFileUrl.value + item;
    })
  },1000)
  type == 'view' ? formDefault.value = false : formDefault.value = true;
  setValues(obj)
  imgloading.value = false;
  // pdfSrc.value = obj.contractUrl
  obj.statusText = obj.status == 1 ? $t('page.contractManage.status1') :
            obj.status == 2 ? $t('page.contractManage.status2') :
            obj.status == 3 ? $t('page.contractManage.status3') : $t('page.contractManage.status4');
  obj.userVerificationStatusText = obj.userVerificationStatus == 1 ? $t('page.common.unverified') : 
              obj.userVerificationStatus == 2 ? $t('page.common.pendingReview') : 
              obj.userVerificationStatus == 3 ? $t('page.common.verified') : $t('page.common.authFailure');
  if(type == "view"){
    updateSchema([
      {
        component: 'Select',
        componentProps: {
          placeholder: $t('page.contractManage.upload'),
        },
        formItemClass: 'hidden',
        fieldName: 'template',
        label: $t('page.contractManage.upload'),
      },
    ])
    return;
  }
   updateSchema([
      {
        component: 'Select',
        componentProps: {
          placeholder: $t('page.contractManage.upload'),
        },
        formItemClass: '',
        fieldName: 'template',
        label: $t('page.contractManage.upload'),
      },
    ])
}

const submitInfo = async() => {
  let info = await getValues();
  //   id
  // originalContractUrl
  // imageUrls
  // originalContractName
  // userName
  // userMobile
  let parmas = {
    // ...detailInfo.value,
    id: detailInfo.value.id,
    ...info,
    ...fileInfo.value,
    // fileUrl: viewFileUrl.value + fileInfo.value.fileUri,
    imageUrls: fileInfo.value.convertedImageUrls,
    originalContractUrl: fileInfo.value.fileUri, //客户上传文件url
    originalContractImageUrls: fileInfo.value.convertedImageUrls
  }
  console.log(parmas)
  const {code,msg} = await editUserContractManagementInfo(parmas)
   if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  message.success(msg)
  resetForm()
  emit('handleModelEvent')
}
defineExpose({
  setInfoFunc
})


</script>

<template>
  <div class="w-100">
    <Form :showDefaultActions="false">
      <template #template="slotProps">
        <div class="" v-bind="slotProps">
          <!-- <div v-if="fileList.length == 0"> -->
            <Upload 
              name="file"
              v-model:fileList="fileList"
              :headers="requestHeaders"
              :show-upload-list="false"
              :action="false"
              :before-upload="beforeUpload"
              @change="handleChange"> 
              <Button type="primary" ghost size="small">{{ btnText }}</Button>
            </Upload>
          <!-- </div>
          <div v-else>
            {{ fileList[0]?.name }}
          </div> -->
        </div>
      </template>
      <template #downFile="slotProps">
        <div class="" v-bind="slotProps">
            <Button type="primary" @click="downloadFile(detailInfo.contractUrl,fileTempName)">
              {{ $t('page.contractManage.downFile') }}
            </Button>
        </div>
      </template>
      
    </Form>
    <div class="file" style="text-align:center;"><!-- v-if="modelType == 'view'" -->
      <Spin tip="Loading..." :spinning="imgloading">
        <Image v-for="(item,i) in pdfSrc" :key="i" :src="item" style="width: 511px;height: 779px;" :preview="false" />
      </Spin>
      <!-- <iframe :src="pdfSrc"  width="100%" :height="modelType != 'view' ? '500px' : '600px'" scrolling="no"  /> -->
    </div>
    <div class="flex w-100 mt-20" v-if="modelType != 'view'">
      <div class="text-right w-100">
        <Button type="primary" class="ml-20" @click="submitInfo">
          {{ $t('page.common.save') }}
        </Button>
      </div>
    </div>
    <!-- <EditorTemp  v-model="editorValue"/>  -->
    <!-- <div class="w-100 text-right mt-10">
      <Button type="primary" @click="onSubmit">{{ $t('page.common.save') }}</Button>
    </div> -->
  </div>
</template>
