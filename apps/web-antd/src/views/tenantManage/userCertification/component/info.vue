<script lang="ts" setup>
import { ref,onMounted,h,defineProps,watchEffect,watch,nextTick,defineExpose,reactive } from "vue";
import { Input, message,Button,Select,Tag,Tabs, Upload,Table,Image,Switch,Alert, } from "ant-design-vue";
import { CloseCircleOutlined,PlusOutlined,LeftSquareOutlined,RightSquareOutlined,ExclamationCircleOutlined,MinusSquareOutlined } from '@ant-design/icons-vue';
import { $t } from '#/locales';
//头像
import type { UploadChangeParam, UploadProps } from 'ant-design-vue';
import { useVbenForm, z  } from '#/adapter/form';

import {   } from '#/api'
import { handleIsCode,convertProxyToFile } from '#/common'
import { useVbenModal, VbenButton, useVbenDrawer,AnalysisChartCard } from '@vben/common-ui'; 
const emit = defineEmits<{ select: [string] }>();

const [Modal, modalApi] = useVbenModal();

const viewFile = reactive(import.meta.env.VITE_FILE_API_URL);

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
    
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      disabled: true,
       formItemClass: 'hidden',
      // show: detailInfo.value?.status == 4 ? true : false,
      fieldName: 'rejectReason',
      label: $t('page.common.rejectText'),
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
  obj.statusText = obj.status == 1 ? $t('page.common.unverified') : 
              obj.status == 2 ? $t('page.common.pendingReview') : 
              obj.status == 3 ? $t('page.common.verified') : $t('page.common.authFailure');
  detailInfo.value = obj
  console.log(obj)
  setValues(obj)
  if(obj.status == 4){
    updateSchema([
      {
        component: 'Input',
        componentProps: {
          placeholder: $t('page.common.placeholder'),
        },
        disabled: true,
        formItemClass: '',
        // show: detailInfo.value?.status == 4 ? true : false,
        fieldName: 'rejectReason',
        label: $t('page.common.rejectText'),
      }
    ])
    return;
  }
  updateSchema([
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      disabled: true,
      formItemClass: 'hidden',
      // show: detailInfo.value?.status == 4 ? true : false,
      fieldName: 'rejectReason',
      label: $t('page.common.rejectText'),
    }
  ])
}


defineExpose({
  setInfoFunc
})


</script>

<template>
  <div class="w-100">
    <div class="view-file">
      <Form :showDefaultActions="false"></Form>
      <div class="pl-20 flex" v-if="detailInfo?.status != 1">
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
    <!-- <Modal class="w-[600px]" :footer="false" :title="$t('page.common.reject')">
      <Form />
    </Modal> -->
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
