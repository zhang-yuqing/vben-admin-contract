<script lang="ts" setup>
import { ref,onMounted,h,defineProps,watchEffect,watch,nextTick } from "vue";
import { Input, message,Button,Select,Tag,Tabs, Upload,Table,Image,Switch,Alert, } from "ant-design-vue";
import { CloseCircleOutlined,PlusOutlined,LeftSquareOutlined,RightSquareOutlined,ExclamationCircleOutlined,MinusSquareOutlined } from '@ant-design/icons-vue';
import { $t } from '#/locales';

import { useVbenForm, z  } from '#/adapter/form';

import { setLangInfo,editLangInfo } from '#/api'
import { handleIsCode,ArrObjectConversion,ObjectArrConversion } from '#/common'
import Codemirror from "codemirror-editor-vue3";


const emit = defineEmits<{ select: [string] }>();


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
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'code',
      label: $t('page.languageManage.code'),
      rules: z.string().min(1, { message:  $t('page.languageManage.code')}),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'name',
      label: $t('page.languageManage.name'),
      rules: z.string().min(1, { message:  $t('page.languageManage.name')}),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'nativeName',
      label: $t('page.languageManage.nativeName'),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      defaultValue: '',
      fieldName: 'flagIcon',
      label: $t('page.languageManage.flagIcon'),
    },
    {
      component: 'InputNumber',
      componentProps: {
        placeholder: $t('page.languageManage.sortOrder'),
      },
      defaultValue: 0,
      fieldName: 'sortOrder',
      label: $t('page.languageManage.sortOrder'),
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
            value: 0,
          },
        ],
      },
      defaultValue: 0,
      fieldName: 'isDefault',
      label: $t('page.languageManage.isDefault'),
    },
    {
      component: 'RadioGroup',
      componentProps: {
        options: [
          {
            label: $t('page.common.enable'),
            value: 1,
          },
          {
            label: $t('page.common.forbidden'),
            value: 0,
          },
        ],
      },
      defaultValue: 1,
      fieldName: 'isEnabled',
      label: $t('page.languageManage.isEnabled'),
    },
  ]
})

const isType = ref('add')
const detailInfo = ref(null)

async function onSubmit(values){
  console.log(values)
  const params = values;
  isType.value == 'edit' ? params.id = detailInfo.value.id : '';
  const { code,msg } =  isType.value == 'edit' ? await editLangInfo(params) : await setLangInfo(params)
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  message.success(msg)
  resetForm()
  emit('handleModelEvent')
}

const setInfoFunc = (type,obj) => {
  resetForm();
  isType.value = type; 
  if(type == 'add') return;
  detailInfo.value = obj;
  setValues(obj)
}

defineExpose({
  setInfoFunc
})

</script>


<template>
  <div>
    <Form></Form>
  </div>
</template>
