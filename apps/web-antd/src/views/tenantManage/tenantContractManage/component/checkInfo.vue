<script lang="ts" setup>
import { ref,onMounted,h,defineProps,watchEffect,watch,nextTick,defineExpose } from "vue";
import { Input, message,Button,Select,Tag,Tabs, Upload,Table,Image,Switch,Alert,Spin,Descriptions,DescriptionsItem } from "ant-design-vue";
import { CloseCircleOutlined,PlusOutlined,LeftSquareOutlined,RightSquareOutlined,ExclamationCircleOutlined,MinusSquareOutlined } from '@ant-design/icons-vue';
import { $t } from '#/locales';
//头像
import type { UploadChangeParam, UploadProps } from 'ant-design-vue';
import { useVbenForm, z  } from '#/adapter/form';

import { setCheckContractInfo ,isUserOverdueBlacklist } from '#/api'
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
      id: fileInfo.value.id,
      status: 3,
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

const fileInfo = ref(null)

async function onSubmit(values) {
  values.name = fileInfo.value.name;
  console.log(values)
  let parmes = {
    id: fileInfo.value.id,
    status: 4,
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
const pdfSrc = ref('')
const detailInfo = ref({
  "userMobile": "",//联系方式
})
const setInfoFunc = (type,obj) => {
  fileInfo.value = obj;
  detailInfo.value = obj;
  getUser(obj.userMobile)
    let timer = setTimeout(() => {
      clearTimeout(timer)
      imgloading.value = false;
      pdfSrc.value = obj.signedContractImageUrls?.map(item => {
        return item = viewFileUrl.value + item;
      })
  },1000)
}

//判断用户是否是黑名单
const userState = ref(false)
const getUser = async(phone) => {
  const { code,data,msg } = await isUserOverdueBlacklist(phone);
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  userState.value = data.exists;
}


defineExpose({
  setInfoFunc
})


</script>

<template>
  <div class="w-100">
    <div class="view-file" style="text-align:center;">
      <Spin tip="Loading..." :spinning="imgloading">
        <Descriptions><!--基本信息-->
          <DescriptionsItem :label="$t('page.contractGeneration.mobile')">{{detailInfo.userMobile}}</DescriptionsItem> 
          <DescriptionsItem :label="$t('page.overdueManage.isOverdue')">
            <Tag :color="userState == true ? 'error' : 'success'">{{ 
              userState == true ? $t('page.overdueManage.overdueUser') : $t('page.overdueManage.successUser')
              }} </Tag>
          </DescriptionsItem> 
        </Descriptions>
        <Image v-for="(item,i) in pdfSrc" :key="i" :src="item" style="width: 511px;height: 779px;" :preview="false" />
      </Spin>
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
