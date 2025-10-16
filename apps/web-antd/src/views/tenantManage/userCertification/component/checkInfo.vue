<script lang="ts" setup>
import { ref,onMounted,h,defineProps,watchEffect,watch,nextTick,defineExpose } from "vue";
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
const checkType = ref('through')
const checkFunc = async (type) => {
  checkType.value = type;
  let status = type == 'through' ? 3 : 4;
  let params = await getValues();
  params.status = status;
  console.log(params)
  // if(type == 'through'){
  //   emit('handleModelEvent')
  //   return
  // }
  // modalApi.open();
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
      fieldName: 'username',
      label: $t('page.authentication.username'),
      rules: z.string().min(1, { message:  $t('page.authentication.username')}),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'phone',
      label: $t('page.common.phone'),
      rules: z.string().min(1, { message:  $t('page.common.phone')}),
    },
  ]
})

const detailInfo = ref(null)

async function onSubmit(values) {
  // values.name = detailInfo.value.name;
  console.log(values)
  resetForm();
  modalApi.close();
  emit('handleModelEvent')
}

const setInfoFunc = (type,obj) => {
  detailInfo.value = obj
  setValues(obj)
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
            <Image :width="200" src="https://zos.alipayobjects.com/rmsportal/jkjgkEfvpUPVyRjUImniVslZfWPnJuuZ.png"></Image>
          </div>
        </div>
        <div class="img-info">
          <div class="info-title">
            {{ $t('page.authentication.backImg') }}
          </div>
          <div class="info-img">
            <Image :width="200" src="https://zos.alipayobjects.com/rmsportal/jkjgkEfvpUPVyRjUImniVslZfWPnJuuZ.png"></Image>
          </div>
        </div>
        <div class="img-info">
          <div class="info-title">
            {{ $t('page.authentication.handImg') }}
          </div>
          <div class="info-img">
            <Image :width="200" src="https://zos.alipayobjects.com/rmsportal/jkjgkEfvpUPVyRjUImniVslZfWPnJuuZ.png"></Image>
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
