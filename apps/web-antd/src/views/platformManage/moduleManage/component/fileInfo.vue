<script lang="ts" setup>
import { ref,onMounted,h,defineProps,watchEffect,watch,nextTick,defineExpose } from "vue";
import { Input, message,Button,Select,Tag,Tabs, Upload,Table,Image,Switch,Alert,UploadDragger,RadioGroup,Radio } from "ant-design-vue";
import { CloseCircleOutlined,PlusOutlined,LeftSquareOutlined,InboxOutlined,
RightSquareOutlined,ExclamationCircleOutlined,MinusSquareOutlined,UploadOutlined } from '@ant-design/icons-vue';
import { $t } from '#/locales';
import type { UploadChangeParam, UploadProps } from 'ant-design-vue';
import { exportJson,convertProxyToFile,handleIsCode } from '#/common'

import { useVbenForm, z  } from '#/adapter/form';

import { exportModuleMulti,importModuleMenuMulti } from '#/api'

const emit = defineEmits<{ select: [string] }>();

const tenantCode = localStorage.getItem('tenantCode');

const modelInfo = ref(null)

const beforeUpload = (file: UploadProps['fileList'][number]) => {
  const isJpgOrPng = file.type === 'application/json';
  if (!isJpgOrPng) {
    message.error($t('page.common.upFileTip'));
    return false; // 阻止文件上传流程
  }
  return false
};


const fileList = ref([]);
const jsonContent = ref('')

const exportFunc = async () => {
  const { code,data,msg} = await exportModuleMulti({moduleCodes:[modelInfo.value.code]});
  if(!handleIsCode(code)){
    message.error(msg);
    return;
  }
  exportJson(modelInfo.value.code,data.modules)
}

const setInfo = (obj) => {
  mode.value = 1;
  fileList.value.length = 0;
  modelInfo.value = obj;
  console.log(modelInfo.value)
}

const cancelFunc = () => {
  jsonContent.value = '';
  emit('cancelModelEvent')
}

const isDisabled = ref(true)

const mode = ref(1)
const saveFunc = async () => {
  if(jsonContent.value == ''){
    message.error($t('page.common.fileTextErr'))
    return;
  }
  const params = {
    mode: mode.value,
    menu: jsonContent.value,
    moduleCode: modelInfo.value.code
  }
  console.log(params)
  const { code,msg } = await importModuleMenuMulti(params)
  if(!handleIsCode(code)){
    message.error(msg);
    return;
  }
  message.success(msg);
  emit('handleModelEvent')
}

// // 从上传组件获取文件对象（以Ant Design Vue为例）
const handleFileChange = (event) => {
  const file = convertProxyToFile(fileList.value[0])
  if(!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      jsonContent.value = e.target.result;
      isDisabled.value = false;
      message.success($t('page.common.successStatus'))
    }catch (err) {
      message.error(err)
    }
  }
  reader.readAsText(file) 
};



defineExpose({
  setInfo
})

</script>
<template>
  <!-- <div class="json-file-parser">
    <h3>JSON文件上传与数据解析</h3>
    
  </div> -->
  <div class="w-100"> 
     <!-- <input type="file" @change="handleFileChanges" :accept="'.json'"/> -->

    <UploadDragger 
      :accept="'.json'"
      v-model:fileList="fileList"
      name="file"
      :action="false"
      :multiple="false"
      :showUploadList="false"
      :before-upload="beforeUpload"
      @change="handleFileChange" >
      <p class="ant-upload-drag-icon">
        <InboxOutlined></InboxOutlined>
      </p>
      <p class="ant-upload-text">{{ $t('page.common.upFileText') }}</p>
      <p class="ant-upload-hint">
        {{ $t('page.common.upFileTip') }}
      </p>
    </UploadDragger>
    <div class="mt-20 font-12 flex">
      <div class="font-14 mr-10">{{ $t('page.moduleManage.mode') }} :</div>
      <RadioGroup class="font-12" v-model:value="mode">
        <Radio :value="1">{{ $t('page.moduleManage.mode1') }}</Radio>
        <Radio :value="2">{{ $t('page.moduleManage.mode2') }}</Radio>
        <Radio :value="3">{{ $t('page.moduleManage.mode3') }}</Radio>
      </RadioGroup>
    </div>
    <div class="mt-20">
      <Tag type="text" color="success" class="pointer" @click="exportFunc">{{ $t('page.common.downloadText') }}</Tag>
    </div>
    <div class="mt-20 text-right">
      <Button class="mr-20" @click="cancelFunc">{{ $t('page.common.cancel') }}</Button>
      <Button type="primary" :disabled="isDisabled" @click="saveFunc">{{ $t('page.common.save') }}</Button>
    </div>
  </div>
</template>
