<script lang="ts" setup>
import { ref,onMounted,h,defineProps,watchEffect,watch,nextTick,defineExpose } from "vue";
import { Input, message,Button,Select,Tag,Tabs, Upload,Table,Image,Switch,Alert,Spin } from "ant-design-vue";
import { CloseCircleOutlined,PlusOutlined,LeftSquareOutlined,RightSquareOutlined,ExclamationCircleOutlined,MinusSquareOutlined } from '@ant-design/icons-vue';
import { $t } from '#/locales';
//头像
import type { UploadChangeParam, UploadProps } from 'ant-design-vue';
import { useVbenForm, z  } from '#/adapter/form';

import { setCheckContractInfo } from '#/api'
import { handleIsCode,convertProxyToFile } from '#/common'
import { useVbenModal, VbenButton, useVbenDrawer,AnalysisChartCard } from '@vben/common-ui'; 
const emit = defineEmits<{ select: [string] }>();

const viewFileUrl = ref(import.meta.env.VITE_FILE_API_URL)
const [Modal, modalApi] = useVbenModal();
const checkType = ref('through')
const checkFunc = async (type) => {
  checkType.value = type;
  if(type == 'through'){
    let parmes = {
      id: detailInfo.value.id,
      status: 7,
    } 
    const { code,msg } = await setCheckContractInfo(parmes);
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
        placeholder: $t('page.common.rejectText'),
      },
      fieldName: 'rejectText',
      label: $t('page.common.rejectText'),
      rules: z.string().min(1, { message:  $t('page.common.rejectText')}),
    },
  ]
})

const detailInfo = ref({repaymentRemark:'',id:0,name:'',status:0})

async function onSubmit(values) {
  values.name = detailInfo.value.name;
  console.log(values)
  let parmes = detailInfo.value.status == 6 ? {
    id: detailInfo.value.id,
    status: 8,
    reviewComment: values.rejectText
  } : {
    id: detailInfo.value.id,
    status: 11,
    reviewComment: values.rejectText
  }
  const { code,msg } = await setCheckContractInfo(parmes);
  if(!handleIsCode(code)){
    message.error(msg);
    return;
  }
  message.success(msg);
  resetForm();
  modalApi.close();
  emit('handleModelEvent')
}
const imgloading = ref(true);
const imgList = ref([])
const setInfoFunc = (type,obj) => {
  detailInfo.value = obj
  imgList.value = obj
}


defineExpose({
  setInfoFunc
})


</script>

<template>
  <div class="w-100">
    <div class="info-title p-20">
      <Alert  :message="$t('page.repaymentManage.remark') + ' : ' + detailInfo.repaymentRemark " type="success" />
    </div>
    <div class="info-title mt-20 pl-20">
      {{ $t('page.repaymentManage.prove') }} :
    </div>
    <div class="view-file" style="text-align:center;">
      <div class="pl-20 flex" style=" flex-wrap: wrap;">
        <div class="img-info mb-20" v-for="(item,i) in detailInfo.repaymentProofUrls" :key="i">
          <div class="info-img">
            <Image :width="200" :src="viewFileUrl + item"></Image>
          </div>
        </div>
      </div>
      <!-- <iframe :src="pdfSrc"  width="100%" height="600px" scrolling="no"  /> -->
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
      <Form />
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
