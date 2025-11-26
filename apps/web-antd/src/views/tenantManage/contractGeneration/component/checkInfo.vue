<script lang="ts" setup>
import { ref,onMounted,h,defineProps,watchEffect,watch,nextTick,defineExpose,reactive } from "vue";
import { Input, message,Button,Select,Tag,Tabs, Upload,Table,Image,Switch,Alert,Textarea,Descriptions,DescriptionsItem  } from "ant-design-vue";
import { CloseCircleOutlined,PlusOutlined,LeftSquareOutlined,RightSquareOutlined,ExclamationCircleOutlined,MinusSquareOutlined } from '@ant-design/icons-vue';
import { $t } from '#/locales';

import type { UploadChangeParam, UploadProps } from 'ant-design-vue';
import { useVbenForm, z  } from '#/adapter/form';

import { checkH5ContractManagementInfo ,isUserOverdueBlacklist } from '#/api'
import { handleIsCode,convertProxyToFile } from '#/common'
import { useVbenModal, VbenButton, useVbenDrawer,AnalysisChartCard } from '@vben/common-ui'; 
const emit = defineEmits<{ select: [string] }>();

const [Modal, modalApi] = useVbenModal();

const viewFile = reactive(import.meta.env.VITE_FILE_API_URL);

const detailInfo = ref({
  id: 0,
  "username": "",//借款人
  "mobile": "",//联系方式
  "signedContractUrl": "",//签名后合同文件
  "signedContractImageUrls": [],
  "frontIdCardUrl": "",//身份证正面照片
  "backIdCardUrl": "",//身份证背面照片
  "holdingIdCardUrl": "",//手持身份证照片
})
const setInfoFunc = (type,obj) => {
  detailInfo.value = obj
  getUser(obj.mobile)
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
  console.log(userState.value)
}

//审核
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

async function onSubmit(values) {
  
  console.log(values)
  let parmes = {
    id: detailInfo.value.id,
    status: 2,
    remark: values.rejectText
  } 
  const { code,msg } = await checkH5ContractManagementInfo(parmes);
  if(!handleIsCode(code)){
    message.error(msg);
    return;
  }
  message.success(msg);
  resetForm();
  modalApi.close();
  emit('handleModelEvent')
}

const checkType = ref('through')
const checkFunc = async (type) => {
  checkType.value = type;
  if(type == 'through'){
    let parmes = {
      id: detailInfo.value.id,
      status: 1,
    } 
    const { code,msg } = await checkH5ContractManagementInfo(parmes);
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



defineExpose({
  setInfoFunc
})
</script>

<template>
  <div class="w-100">
    <Descriptions><!--基本信息-->
      <DescriptionsItem :label="$t('page.contractGeneration.username')">{{detailInfo.username}}</DescriptionsItem>
      <DescriptionsItem :label="$t('page.contractGeneration.mobile')">{{detailInfo.mobile}}</DescriptionsItem> 
      <DescriptionsItem :label="$t('page.overdueManage.isOverdue')">
        <Tag :color="userState == true ? 'error' : 'success'">{{ 
          userState == true ? $t('page.overdueManage.overdueUser') : $t('page.overdueManage.successUser')
          }} </Tag>
      </DescriptionsItem> 
    </Descriptions>
    <Descriptions layout="vertical"><!--身份证信息-->
      <DescriptionsItem :label="$t('page.contractGeneration.frontIdCardUrl')">
        <Image :src="viewFile + detailInfo.frontIdCardUrl" :width="200" />
      </DescriptionsItem>
      <DescriptionsItem :label="$t('page.contractGeneration.backIdCardUrl')">
        <Image :src="viewFile + detailInfo.backIdCardUrl" :width="200" />
      </DescriptionsItem>
      <DescriptionsItem :label="$t('page.contractGeneration.holdingIdCardUrl')">
        <Image :src="viewFile + detailInfo.holdingIdCardUrl" :width="200" />
      </DescriptionsItem>
    </Descriptions>
    <Descriptions layout="vertical"><!--合同文件-->
      <DescriptionsItem :label="$t('page.contractGeneration.originalContractUrl')">
        <div class="mr-10" style="gap: 10px; flex-wrap: wrap; justify-content: center;">
          <div  v-for="(item,i) in detailInfo.signedContractImageUrls" :key="i">
            <Image :src="viewFile + item"  :preview="true" :width="700"/>
          </div>
        </div>
      </DescriptionsItem>
    </Descriptions>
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
