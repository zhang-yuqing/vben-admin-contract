<script lang="ts" setup>
import { ref,onMounted,h,defineProps,watchEffect,watch,nextTick,defineExpose,reactive } from "vue";
import { Input, message,Button,Select,Tag,Tabs, Upload,Table,Image,Switch,Alert, } from "ant-design-vue";
import { CloseCircleOutlined,PlusOutlined,LeftSquareOutlined,RightSquareOutlined,ExclamationCircleOutlined,MinusSquareOutlined } from '@ant-design/icons-vue';
import { $t } from '#/locales';
//头像
import type { UploadChangeParam, UploadProps } from 'ant-design-vue';
import { useVbenForm, z  } from '#/adapter/form';

import { setUserAuthenticationCheckInfo } from '#/api'
import { handleIsCode,convertProxyToFile } from '#/common'
import { useVbenModal, VbenButton, useVbenDrawer,AnalysisChartCard } from '@vben/common-ui'; 
const emit = defineEmits<{ select: [string] }>();

const viewFile = reactive(import.meta.env.VITE_FILE_API_URL);

const [Modal, modalApi] = useVbenModal();
const checkType = ref('through')
const checkFunc = async (type) => {
  checkType.value = type;
  let params = await getValues();
  if(type == 'through'){
    const { code,msg } = await setUserAuthenticationCheckInfo({id:detailInfo.value.id,status:3});
    if(!handleIsCode(code)){
      message.error(msg);
      return;
    }
    message.success(msg);
    emit('handleModelEvent')
    return
  }
  modalApi.open();
}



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
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'realName',
      disabled: true,
      label: $t('page.authentication.username'),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      disabled: true,
      fieldName: 'mobile',
      label: $t('page.common.phone'),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      disabled: true,
      fieldName: 'statusText',
      label: $t('page.common.status'),
    },
  ]
})

const detailInfo = ref({idCardBackPhoto:"",idCardFrontPhoto:"",holdingPhoto:""})

async function onSubmit(values) {
  // values.name = detailInfo.value.name;
  console.log(values)
  resetForm();
  modalApi.close();
  emit('handleModelEvent')
}

const setInfoFunc = (type,obj) => {
  detailInfo.value = obj
  //1-未认证 2-待审核, 3-认证成功, 4-认证失败
  obj.statusText = obj.status == 1 ? $t('page.common.unverified') : 
            obj.status == 2 ? $t('page.common.pendingReview') : 
            obj.status == 3 ? $t('page.common.verified') : $t('page.common.authFailure');
  setValues(obj)
  console.log(obj)
}



const [CheckForm,checkFormApi] = useVbenForm({
  // 所有表单项共用，可单独在表单内覆盖
  commonConfig: {
    // 所有表单项
    componentProps: {
      class: 'w-full',
    },
  },
  // 提交函数
  showCollapseButton:false,
  handleSubmit: onSubmitCheck,
  // 垂直布局，label和input在不同行，值为vertical
  // 水平布局，label和input在同一行
  scrollToFirstError: true,
  layout: 'horizontal',
  schema: [
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.rejectText'),
      },
      fieldName: 'rejectReason',
      label: $t('page.common.rejectText'),
      rules: z.string().min(1, { message:  $t('page.common.rejectText')}),
    },
  ]
})

async function onSubmitCheck(values){
  let info = {
    ...detailInfo.value,
    rejectReason: values.rejectReason,
    status: 4
  }
  submitChack(info)
}

const submitChack = async (value) => {
  let params = {
    id: value.id,
    status: 4,
    rejectReason: value.rejectReason
  }
  const { code,msg } = await setUserAuthenticationCheckInfo(params);
  if(!handleIsCode(code)){
    message.error(msg);
    return;
  }
  message.success(msg);
  modalApi.close();
  checkFormApi.resetForm();
  emit('handleModelEvent')
}

defineExpose({
  setInfoFunc
})


</script>

<template>
  <div class="w-100">
    <div class="view-file">
      <Form :showDefaultActions="false"/>
      <div class="pl-20 flex">
        <div class="img-info">
          <div class="info-title">
            {{ $t('page.authentication.frontImg') }}
          </div>
          <div class="info-img">
            <Image :width="200" :src="viewFile + detailInfo.idCardFrontPhoto"></Image>
          </div>
        </div>
        <div class="img-info">
          <div class="info-title">
            {{ $t('page.authentication.backImg') }}
          </div>
          <div class="info-img">
            <Image :width="200" :src="viewFile + detailInfo.idCardBackPhoto"></Image>
          </div>
        </div>
        <div class="img-info">
          <div class="info-title">
            {{ $t('page.authentication.handImg') }}
          </div>
          <div class="info-img">
            <Image :width="200" :src="viewFile + detailInfo.holdingPhoto"></Image>
          </div>
        </div>
      </div>
    </div>
    <div class="flex w-100 mt-20">
      <div class="text-right w-100">
        <Button type="primary" danger @click="checkFunc('reject')">
          {{ $t('page.common.reject') }}
        </Button>
        <Button type="primary" class="ml-20" @click="checkFunc('through')">
          {{ $t('page.common.through') }}
        </Button>
      </div>
    </div>
    <Modal class="w-[600px]" :footer="false" :title="$t('page.common.reject')">
      <CheckForm />
    </Modal>
  </div>
</template>
<style lang="less" scoped>
.img-info{
  padding: 20px;
  border: 1px solid #36363a;
  margin-right: 10px;
  border-radius: 10px;
}
.info-title{
  padding-bottom: 10px;
  font-size: 14px;
}
</style>
