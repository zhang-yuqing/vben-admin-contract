<script lang="ts" setup>
import { ref,onMounted,h,defineProps,watchEffect,watch,nextTick,defineExpose,reactive } from "vue";
import { Input, message,Button,Select,Tag,Tabs, Upload,Table,Image,Switch,Alert,Textarea,DatePicker,Spin } from "ant-design-vue";
import { CloseCircleOutlined,PlusOutlined,LeftSquareOutlined,RightSquareOutlined,ExclamationCircleOutlined,MinusSquareOutlined } from '@ant-design/icons-vue';
import { $t } from '#/locales';

import type { UploadChangeParam, UploadProps } from 'ant-design-vue';
import { useVbenForm, z  } from '#/adapter/form';
import download from "downloadjs";
import { setOverdueBlacklistUserInfo,editOverdueBlacklistUserInfo } from '#/api'
import { handleIsCode,convertProxyToFile,debounceFunc,handleDateYYDDMM ,handleFileName,isImageByExtension,downloadFile} from '#/common'
import { useVbenModal, VbenButton, useVbenDrawer,AnalysisChartCard } from '@vben/common-ui'; 
const emit = defineEmits<{ select: [string] }>();
import dayjs from 'dayjs';
const [Modal, modalApi] = useVbenModal();

const viewFile = reactive(import.meta.env.VITE_FILE_API_URL);
const tempId = ref(null)
const [Form,{resetForm,setFieldValue,setValues,updateSchema,getValues}] = useVbenForm({
  // 所有表单项共用，可单独在表单内覆盖
  commonConfig: {
    // 所有表单项
    componentProps: {
      class: 'w-full',
    },
  },
  // 提交函数
  handleSubmit: onSubmit,
  // 垂直布局，label和input在不同行，值为vertical
  // 水平布局，label和input在同一行
  scrollToFirstError: true,
  layout: 'horizontal',
  schema: [
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'username',
      label: $t('page.overdueManage.name'),
      rules: z.string().min(1, { message:  $t('page.overdueManage.name')}),
    }, 
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'mobile',
      renderComponentContent: () => ({
        prefix: () => '+66',
      }),
      label: $t('page.overdueManage.phone'),
      rules: z.string().min(1, { message:  $t('page.overdueManage.phone')}),
    }, 
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'source',
      label: $t('page.overdueManage.source'),
      rules: z.string().min(1, { message:  $t('page.overdueManage.source')}),
    },  
  ]
})

const detailInfo = ref({id:null})

async function onSubmit(values) {
  values.phone = "66" + values.mobile;
  let params = modelType.value == 'add' ? {
    ...values,
  } : {
    ...detailInfo.value,
    ...values,
  }
  console.log(params)
  const {code,msg} = modelType.value == 'add' ? await setOverdueBlacklistUserInfo(params) : await editOverdueBlacklistUserInfo(params)
  if(!handleIsCode(code)){
    message.error(msg);
    return;
  }
  message.success(msg);
  resetForm();
  modalApi.close();
  emit('handleModelEvent')
}
const loading = ref(false)
const modelType = ref('add')
const setInfoFunc = (type,obj) => {
  modelType.value = type;
  detailInfo.value = obj;
  resetForm();
  setFieldValue('username','暂无')
  if(type == 'add') return;
  obj.mobile = obj.phone.substring(0, 2) === "66" ? obj.phone.substring(2) : obj.phone;
  setValues(obj);
}
defineExpose({
  setInfoFunc
})


</script>

<template>
  <div class="w-100">
    <Spin :spinning="loading">
      <div class="view-file" >
        <Form :showDefaultActions="modelType == 'view' ? false : true"></Form>
      </div> 
    </Spin>
  </div>
</template>
<style lang="less" scoped>

</style>
