<script lang="ts" setup>
import { ref,onMounted,h,defineProps,watchEffect,watch,nextTick,defineExpose } from "vue";
import { Input, message,Button,Select,Tag,Tabs, Upload,Table,Image,Switch,Alert, } from "ant-design-vue";
import { CloseCircleOutlined,PlusOutlined,LeftSquareOutlined,RightSquareOutlined,ExclamationCircleOutlined,MinusSquareOutlined } from '@ant-design/icons-vue';
import { $t } from '#/locales';
//头像
import type { UploadChangeParam, UploadProps } from 'ant-design-vue';
import { useVbenForm, z  } from '#/adapter/form';

import {  setContractTempInfo,setUserApplicationContractInfo,editUserApplicationContractInfo,viewUserApplicationContractInfo } from '#/api'
import { handleIsCode,convertProxyToFile } from '#/common'
import { useVbenModal, VbenButton, useVbenDrawer,AnalysisChartCard } from '@vben/common-ui';

import Codemirror from "codemirror-editor-vue3";
import EditorTemp from '#/views/common/editor.vue'
const emit = defineEmits<{ select: [string] }>();
import Vue3DraggableResizable from 'vue3-draggable-resizable';
import 'vue3-draggable-resizable/dist/Vue3DraggableResizable.css';

//附件处理
const uploadFileUrl = ref(import.meta.env.VITE_UPLOAD_HT_TEMP_FILE_API_URL)
const viewFileUrl = ref(import.meta.env.VITE_FILE_API_URL)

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
      fieldName: 'title',
      label: $t('page.contractManage.name'),
      rules: z.string().min(1, { message:  $t('page.contractManage.name')}),
    },
    {
      
      component: 'Input',
      componentProps: {
        placeholder: $t('page.contractManage.tempNote'),
      },
      fieldName: 'description',
      label: $t('page.contractManage.tempNote'),
    },
    {
      component: 'RadioGroup',
      componentProps: {
        options: [
          {
            label: $t('page.contractManage.state'),
            value: 1,
          },
          {
            label: $t('page.common.enable'),
            value: 2,
          },
          {
            label: $t('page.common.forbidden'),
            value: 3,
          },
        ],
      },
      defaultValue: 2,
      fieldName: 'status',
      label: $t('page.feedback.status'),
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
      defaultValue: 1,
      fieldName: 'isNeedAuth',
      label: $t('page.contractManage.defTemp'),
    },
    {
      component: 'Select',
      componentProps: {
        placeholder: $t('page.contractManage.templete'),
      },
      fieldName: 'tag',
      label: $t('page.userManage.userLabel'),
    },
    {
      component: 'Select',
      componentProps: {
        placeholder: $t('page.contractManage.templete'),
      },
      fieldName: 'template',
      label: $t('page.contractManage.templete'),
    },
    {
      component: 'imageA4',
      componentProps: {
        placeholder: $t('page.contractManage.signatureSize'),
      },
      fieldName: 'imageA4',
      label: $t('page.contractManage.signatureSize'),
    },
  ]
})
const editorValue = ref('')
const modelType = ref('add')
const detailInfo = ref(null)
async function onSubmit() {
  const values = await getValues();
  if(modelType.value == "add" && fileInfo.value.filePath != null){
    let file = fileInfo.value.filePath.split("/");
    fileInfo.value.fileName = file[file.length - 1]
  }
  const arr = labelList.value.map(item => item.value)
  if(!fileInfo.value.fileUri){
    message.error($t('page.common.fileTextErr'))
    return 
  }
  if(dpiPosition.value.signatureX == 0 && dpiPosition.value.signatureY == 0){
    message.error($t('page.contractManage.signatureSizeTip'))
    return 
  }
  const params = {
    ...detailInfo.value,
    ...fileInfo.value,
    fileUrl: viewFileUrl.value + fileInfo.value.fileUri,
    signatureX: dpiPosition.value.signatureX,
    signatureY: dpiPosition.value.signatureY,
    // filePath: fileInfo.value.filePath,
    // fileUri: fileInfo.value.fileUri,
    // fileName: fileInfo.value.fileName,
    // fileType: fileInfo.value.fileType,
    // fileSize: fileInfo.value.fileSize,
    tags: JSON.stringify(arr),
    ...values,
  }
  // console.log(uploadFileUrl.value)
  // console.log(params)
  const { code,msg } = modelType.value == 'edit' ? await editUserApplicationContractInfo(params) : await setUserApplicationContractInfo(params)
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  message.success(msg)
  resetForm()
  emit('handleModelEvent')
}

const loading = ref<boolean>(false);

const token = ref('')
token.value = localStorage.getItem("token")
token.value = JSON.parse(token.value).accessToken
const requestHeaders = ref({
  "ithings-token": token.value,
  "ithings-user-role": 1,
})
const fileInfo = ref({filePath:null,fileUri:null,fileName:null,fileType:null,fileSize:null,imageUrls:null})
// const fileInfos = ref(null)
const fileList = ref([]);
const isFileFormat = ref(false)
const beforeUpload = (file: UploadProps['fileList'][number]) => {
  // console.log(file.type)
  isFileFormat.value = true;
  return true;
  // const isJpgOrPng = file.type === 'application/pdf';
  // if (!isJpgOrPng) {
  //   message.error($t('page.contractManage.fileType'));
  // }
  // return isJpgOrPng
};

const handleChange = async (info: UploadChangeParam) => {
  // console.log(fileList.value)
  if(!isFileFormat.value) {
    fileList.value.length = 0;
    return
  };
  const file = convertProxyToFile(fileList.value[0])
  // fileInfos.value = file;
  // 1. 构造 FormData
  const formData = new FormData();
  formData.append('file', file); // 追加文件
  const { code,data,msg } = await setContractTempInfo(formData);
  if(!handleIsCode(code)){
    message.error(msg)
    return 
  }
  fileInfo.value = data;
  fileInfo.value.imageUrls = data.convertedImageUrls;
  signatureImg.value = data.convertedImageUrls[data.convertedImageUrls.length - 1]
  // console.log(data)
};

const labelList = ref([])

const addLabel = () => {
  labelList.value.push({value:""})
}

const delLabel = (val) => {
  labelList.value = labelList.value.filter((item,i) => i !== val)
}
const signatureImg = ref('')
const btnText = ref( $t('page.common.importText') + $t('page.contractManage.templete'))
const pdfSrc = ref(null)
const formDefault = ref(true)
// y: 3.441
// x: 2.284
const resetFormInfo = () => {
  // console.log(1)
  updateSchema([
      {
        component: 'imageA4',
        componentProps: {
          placeholder: $t('page.contractManage.signatureSize'),
        },
        fieldName: 'imageA4',
        formItemClass: '',
        label: $t('page.contractManage.signatureSize'),
      },
  ])
  // console.log(modelType.value)
  if(modelType.value != 'view') return;
  // console.log(2)
  updateSchema([
    {
      component: 'imageA4',
      componentProps: {
        placeholder: $t('page.contractManage.signatureSize'),
      },
      fieldName: 'imageA4',
      formItemClass: 'hidden',
      label: $t('page.contractManage.signatureSize'),
    },
  ])
}

const setInfoFunc = (type,obj) => {
  signatureImg.value = "";
  labelList.value.length = 0;
  detailInfo.value = null;
  modelType.value = type;
  btnText.value = $t('page.common.importText') + $t('page.contractManage.templete');
  formDefault.value = true;
  resetForm();
  localSize.value.signatureX = 0;
  localSize.value.signatureY = 0;
  dpiPosition.value.signatureX = 0;
  dpiPosition.value.signatureY = 0;
  fileList.value.length = 0;
  resetFormInfo();
  if(type == 'add')return;
  detailInfo.value = obj;
  let fileName = obj.filePath.split('/')
  fileName = fileName[fileName.length -1]
  if(type == 'view'){
    formDefault.value = false
    pdfSrc.value = obj.imageUrls?.map(item => {
      return item = viewFileUrl.value + item;
    })
    // pdfSrc.value = viewFileUrl.value + obj.fileUri
  }
  setValues(obj);
  type !== 'edit' ? fileList.value = [{name:fileName}] : ''
  fileInfo.value.filePath = obj.filePath;
  fileInfo.value.fileUri = obj.fileUri;
  fileInfo.value.fileName = fileName;
  fileInfo.value.fileType = obj.fileType;
  fileInfo.value.fileSize = obj.fileSize;
  btnText.value = fileName;
  dpiPosition.value.signatureX = obj.signatureX;
  dpiPosition.value.signatureY = obj.signatureY;
  localSize.value.signatureX = (obj.signatureX - 210)/3;
  localSize.value.signatureY = (obj.signatureY - 50)/3;
  // console.log(localSize.value,obj)
  if(!obj.tags)return;
  let tags = JSON.parse(obj.tags);
  labelList.value = tags.map(item => ({ value: item }));
  signatureImg.value = obj.imageUrls[obj.imageUrls.length - 1];
  fileInfo.value.imageUrls = obj.imageUrls
  // console.log(signatureImg.value)
}

const localSize = ref({
  signatureX: 0,
  signatureY: 0,
})
const dpiPosition = ref({
  signatureX: 0,
  signatureY: 0,
})

const onDragging = (e) => {
  dpiPosition.value.signatureX = e.x != 0 ? (e.x * 3) + 210 : e.x; // + 420 
  dpiPosition.value.signatureY = e.y != 0 ? (e.y * 3) + 50 : e.y; // + 152
  // console.log(dpiPosition.value)

}

defineExpose({
  setInfoFunc
})


</script>

<template>
  <div class="w-100">
    <Form :showDefaultActions="formDefault">
      <template #tag="slotProps">
        <div class="" v-bind="slotProps">
          <div class="flex mt-10 mb-10" v-for="(item,i) in labelList" :key="i">
            <Input class="mr-10" v-model:value="item.value" :placeholder="$t('page.userManage.userLabel')"/>
            <CloseCircleOutlined v-if="modelType != 'view'" @click="delLabel(i)"/>
          </div> 
          <Tag v-if="modelType != 'view'" color="cyan" class="pointer mt-10" style="display:contents" v-bind="slotProps" @click="addLabel">{{ $t('page.userManage.modelAddLabel') }}</Tag>
        </div>
      </template>
      <template #template="slotProps">
        <div class="" v-bind="slotProps">
          <div v-if="fileList.length == 0">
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
          </div>
          <div v-else>
            {{ fileList[0]?.name }}
          </div>
        </div>
      </template>
      <template #imageA4="slotProps">
        <div v-bind="slotProps">
          <div class="-p-relative" v-if="signatureImg" style="width: 511px;height: 779px;"><!--p-relative  width: 1653px;height: 2339px; style="width: 210mm;height: 297mm"-->
            <Image :src="viewFileUrl + signatureImg" style="width: 511px;height: 779px;" :preview="false" />
            <div class="signatureBor">
              <Vue3DraggableResizable
                :initW="100"
                :initH="50"
                v-model:x="localSize.signatureX"
                v-model:y="localSize.signatureY"
                @dragging="onDragging"
                :draggable="true"
                :resizable="false"
                :parent="true"
              >
              <div class="dialog">
                <!-- 移动内容 -->
                {{ $t('page.contractManage.signatureSize') }}
                </div>
                
              </Vue3DraggableResizable>
            </div>
          </div>
        </div>
      </template>
    </Form>
    <div class="file" v-if="modelType == 'view'">
       <Image v-for="(item,i) in pdfSrc" :key="i" :src="item" style="width: 511px;height: 779px;" :preview="false" />
      <!-- <iframe :src="pdfSrc"  width="100%" height="600px" scrolling="no"  /> -->
    </div>
  </div>
</template>
<style lang="less" scoped>
.left-label{
  width: 30%;
  font-size: 12px;
  line-height: 30px;
  text-align: right;
  padding-right: 10px;
}
.file-style{
  padding: 0 !important;
  border-radius: 0 !important;
  border: none !important;
}
:deep(.items-center){
  align-items: normal !important;  
}
.signatureBor{
  // width: 100%;
  // height: 100%;
  width: 511px; 
  height: 779px;
  transform-origin: top left; /* 从左上角开始缩放（默认值，可选） */
  position: absolute;
  top: 0;
  left: 0;
  z-index: 2; 
}
.dialog{
  color: #333;
  text-align: center;
  line-height: 49px;
  border: 1px solid #333;
}
</style>
