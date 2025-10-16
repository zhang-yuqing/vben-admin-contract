<script lang="ts" setup>
import { ref,onMounted,h,defineProps,watchEffect,watch,nextTick,defineExpose } from "vue";
import { Input, message,Button,Select,Tag,Tabs, Upload,Table,Image,Switch,Alert, } from "ant-design-vue";
import { CloseCircleOutlined,PlusOutlined,LeftSquareOutlined,RightSquareOutlined,ExclamationCircleOutlined,MinusSquareOutlined } from '@ant-design/icons-vue';
import { $t } from '#/locales';
//头像
import type { UploadChangeParam, UploadProps } from 'ant-design-vue';
import { useVbenForm, z  } from '#/adapter/form';

import {  setContractList } from '#/api'
import { handleIsCode,convertProxyToFile } from '#/common'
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
      fieldName: 'title',
      label: $t('page.contractManage.name'),
      rules: z.string().min(1, { message:  $t('page.contractManage.name')}),
    },
    {
      component: 'Select',
      componentProps: {
        placeholder: $t('page.contractManage.templete'),
      },
      fieldName: 'template',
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
const fileInfos = ref(null)
const fileList = ref([]);
const handleChange = (info: UploadChangeParam) => {
  console.log(fileList.value)
  const file = convertProxyToFile(fileList.value[0])
  fileInfos.value = file;
  console.log(file)
  // if (info.file.status === 'uploading') {
  //   loading.value = true;
  //   return;
  // }
  // if (info.file.status === 'done') {
  //   let res = info.file.response;
  //   if(handleIsCode(res.code)){
  //     fileInfo.value = res.data;
  //     return
  //   }
  //   message.error(res.data.msg);
  // }
  // if (info.file.status === 'error') {
  //   loading.value = false;
  //   message.error('upload error');
  // }
};


const setInfoFunc = () => {
  console.log("打开页面")
}


defineExpose({
  setInfoFunc
})


</script>

<template>
  <div class="w-100">
    <Form :showDefaultActions="true">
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
              <Button type="primary" ghost size="small">{{ $t('page.common.importText') + $t('page.contractManage.templete') }}</Button>
            </Upload>
          </div>
          <div v-else>
            {{ fileList[0]?.name }}
          </div>
        </div>
      </template>
    </Form>
    <div class="file">
    </div>
    <!-- <EditorTemp  v-model="editorValue"/>  -->
    <!-- <div class="w-100 text-right mt-10">
      <Button type="primary" @click="onSubmit">{{ $t('page.common.save') }}</Button>
    </div> -->
  </div>
</template>
