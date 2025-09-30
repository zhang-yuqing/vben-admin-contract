<script lang="ts" setup>
import { ref,onMounted,h,defineProps,watchEffect,watch,defineExpose } from "vue";
import { Input, message,Button,Select,Tag,Tabs, Upload,Table,Image,Switch,Alert } from "ant-design-vue";
import { CloseCircleOutlined,PlusOutlined,LeftSquareOutlined,RightSquareOutlined,ExclamationCircleOutlined,MinusSquareOutlined } from '@ant-design/icons-vue';
import { $t } from '#/locales';

import { useVbenForm, z  } from '#/adapter/form';

import { setAccessInfo,editAccessInfo } from '#/api'

import { handleIsCode } from '#/common'

const emit = defineEmits<{ select: [string] }>();

const showDefaultBtn = ref(true)


const [Form,{resetForm,setFieldValue,setValues,updateSchema}] = useVbenForm({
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
      component: 'Input',
      // 对应组件的参数
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      // 字段名
      fieldName: 'code',
      // 界面显示的label
      label: $t('page.platformauthManage.authCode'),
      // rules: 'required',
      rules: z.string().min(1, { message:  $t('page.platformauthManage.authCode')}),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'group',
      label: $t('page.platformauthManage.group'),
      rules: z.string().min(1, { message:  $t('page.platformauthManage.group')}),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'name',
      label: $t('page.platformauthManage.auth'),
      rules: z.string().min(1, { message:  $t('page.platformauthManage.auth')}),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'desc',
      label: $t('page.common.desc'),
    },
    {
      component: 'RadioGroup',
      componentProps: {
        options: [
          {
            label: $t('page.common.yes'),
            value: 1,
          },
          {
            label: $t('page.common.no'),
            value: 2,
          },
        ],
      },
      defaultValue: 1,
      fieldName: 'isNeedAuth',
      label: $t('page.platformauthManage.isAuthentication'),
    },
  ]
})

const type = ref('add')
const detailInfo = ref(null)
async function onSubmit(values) { 
  const params = values;
  // let ipRange = ipList.value?.map(item => item.value)
  console.log(values)
  const { code,msg } = type.value == 'edit' ? (params.id = detailInfo.value.id, await editAccessInfo(params)) : await setAccessInfo(params)
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  emit('handleModelEvent')
}

const resetFunc = (typeVal,obj) => {
  resetForm()
  type.value = typeVal;
  detailInfo.value = obj
  obj != undefined ? setValues(obj) : ''
}


defineExpose({
  resetFunc
})


</script>


<template>
  <div class="w-100">
    <Form></Form>
  </div>
</template>
<style lang="less" scoped>

</style>
