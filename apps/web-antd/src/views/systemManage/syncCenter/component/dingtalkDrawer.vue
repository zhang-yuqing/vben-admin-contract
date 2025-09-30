<script lang="ts" setup>
import { ref,onMounted,h,defineProps,watchEffect,watch } from "vue";
import { Input, message,Button,Select,Tag,Tabs, Upload,Table,Image,Switch,Alert } from "ant-design-vue";
import { CloseCircleOutlined,PlusOutlined,LeftSquareOutlined,RightSquareOutlined,ExclamationCircleOutlined } from '@ant-design/icons-vue';
//头像
import type { UploadChangeParam, UploadProps } from 'ant-design-vue';
import { handleTimestamp,handleIsCode } from '#/common'

import { $t } from '#/locales';

import { useVbenForm, z  } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { setSyncCenterInfo,viewSyncCenterInfo,editSyncCenterInfo,getCommonThirdDept } from '#/api'

const emit = defineEmits<{ select: [string] }>();
const direction = ref(null); //同步的方向,1上游同步到联犀(默认),2联犀同步到下游

const props = defineProps({
  // 布尔类型
  direction: {
    type: Number,
    default: false
  },
  infoId:{
    type: String,
    default: '0'
  },
  infoType:{
    type: String,
    default: true
  }
})

const showDefaultBtn = ref(true)

const [Form,{resetForm,setValues,updateSchema}] = useVbenForm({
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
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'InputPassword',
      // 对应组件的参数
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      // 字段名
      fieldName: 'appID',
      // 界面显示的label
      label: $t('page.syncCenter.appID'),
      // rules: 'required',
      rules: z.string().min(1, { message:  $t('page.syncCenter.appIDText')}),
    },
    {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'InputPassword',
      // 对应组件的参数
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      // 字段名
      fieldName: 'appKey',
      // 界面显示的label
      label: $t('page.syncCenter.appKey'),
      // rules: 'required',
      rules: z.string().min(1, { message: $t('page.syncCenter.appKeyText')}),
    },
    {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'InputPassword',
      // 对应组件的参数
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      // 字段名
      fieldName: 'appSecret',
      // 界面显示的label
      label: $t('page.syncCenter.appSecret'),
      // rules: 'required',
      rules: z.string().min(1, { message: $t('page.syncCenter.appSecretText') }),
    },
    {
      component: 'Switch',
      componentProps: {
        class: 'w-auto',
      },
      fieldName: 'switch',
      label: $t('page.syncCenter.scope'),
    },
    
    {
      component: 'Switch',
      componentProps: {
        class: 'w-auto',
      },
      fieldName: 'textInfo',
      label: $t('page.syncCenter.synchronization'),
    },
    {
      component: 'RadioGroup',
      componentProps: {
        options: [
          {
            label: $t('page.syncCenter.timingType1'),
            value: 1,
          },
          {
            label: $t('page.syncCenter.timingType2'),
            value: 2,
          },
          {
            label: $t('page.syncCenter.timingType3'),
            value: 3,
          },
        ],
      },
      defaultValue: 1,
      fieldName: 'syncMode',
      label:  $t('page.syncCenter.timing'),
      // rules: 'selectRequired',
    },
  ]
})
const switchStatus = ref(false)

async function onSubmit(values: Record<string, any>) {
  const params = {
    thirdConfig: {
      "appID": values.appID,
      "appKey": values.appKey,
      "appSecret": values.appSecret
    },
    direction: props.direction,
    syncMode: values.syncMode,
    thirdType: 'ding'
  }
  props.infoType == 'edit' ? params.id = props.infoId : '';
  console.log(params)
  const { code,msg } = props.infoType == 'edit' ? await editSyncCenterInfo(params) : await setSyncCenterInfo(params)
  if(!handleIsCode(code)){
    message.error(msg)
    return;
  }
  message.success(msg)
  emit("handleFunc")
}

const getInfo = async () => {
  if(!props.infoId) return;
  props.infoType == 'view' ? showDefaultBtn.value = false : showDefaultBtn.value = true;
  const params = {
    "id": props.infoId,
    "withFather": true,
    "withChildren": true
  }
  const { code,data,msg } = await viewSyncCenterInfo(params);
  if(!handleIsCode(code)){
    message.error(msg);
    return
  };
  let info = {
    ...data,
    ...data.thirdConfig,  // 展开嵌套对象
    thirdConfig: undefined  // 移除原始的嵌套对象键
  };
  setValues(info);
  await getCommonDept(data);
};

const getCommonDept = async (data) => {
  const { code,msg } = await getCommonThirdDept(data);
  if(!handleIsCode(code)){
    message.error(msg);
    return
  };
}


onMounted(() => {
  getInfo()
})

</script>

<template>
<div class="w-100 flex">
    <Form class="w-80" :showDefaultActions="showDefaultBtn">
      <template #switch="slotProps">
        <div class="w-100">
          <div class="w-100" style="display:block" v-bind="slotProps">
            <Switch v-model:checked="switchStatus" :checked-children="$t('page.common.open')" :un-checked-children="$t('page.common.close')" />
          </div>
          <div class="department-con mt-20" v-if="switchStatus">
            <div class=" flex">
              <div class="mr-10 w-50 min-height font-12">
                {{ $t('page.syncCenter.organization') }}
              </div>
              <div class="ml-10 w-50 min-height font-12">
                {{ $t('page.syncCenter.department') }}
              </div>
            </div>
          </div>
        </div>
      </template>
      <template #textInfo="slotProps">
        <div v-bind="slotProps">
          <Alert show-icon>
            <template #icon><ExclamationCircleOutlined /></template>
            <template #description>
              <div class="alert-title">
                {{ $t('page.syncCenter.synchronizationTitle') }}
              </div>
              <div class="alert-con">
                {{ $t('page.syncCenter.synchronizationDesc') }}
              </div>
            </template>
          </Alert>
        </div>
      </template>
    </Form>
    <div class="w-20 tip-text">
      <div>
        {{ $t('page.syncCenter.appKeyDesc') }}
      </div>
      <div class="mt-40">
        {{ $t('page.syncCenter.appSecretDesc') }}
      </div>
    </div>

</div>
    
</template>
<style scoped>
.w-80{
  width: 80%;
}
.mt-40{
  margin-top: 40px;
}
.tip-text{
  padding-top: 70px;
  font-size: 12px;
  color: #9499a1;
}
.w-20{
  width: 20%;
}
:deep(.items-center){
  align-items: baseline !important;
}
.min-height{
  min-height: 300px;
  background-color: rgba(238, 238, 238, 0.1);
  padding: 10px;
  border-radius: 5px;
}
.alert-con{
  color:#9499a1;
}
</style>
