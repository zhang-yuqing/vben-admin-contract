<script lang="ts" setup>
import { ref,onMounted,h,defineProps,watchEffect,watch,nextTick } from "vue";
import { Input, message,Button,Select,Tag,Tabs, Upload,Table,Image,Switch,Alert } from "ant-design-vue";
import { CloseCircleOutlined,PlusOutlined,LeftSquareOutlined,RightSquareOutlined,ExclamationCircleOutlined,MinusSquareOutlined } from '@ant-design/icons-vue';
import { $t } from '#/locales';

import { useVbenForm, z  } from '#/adapter/form';

import { setModuleInfo,editModuleInfo,getModuleInfo } from '#/api'
import { handleIsCode } from '#/common'


const emit = defineEmits<{ select: [string] }>();

const tenantCode = localStorage.getItem('tenantCode');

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
      label: $t('page.moduleManage.code'),
      // rules: 'required',
      rules: z.string().min(1, { message:  $t('page.moduleManage.code')}),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'name',
      label: $t('page.moduleManage.name'),
      rules: z.string().min(1, { message:  $t('page.moduleManage.name')}),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'path',
      label: $t('page.moduleManage.path'),
      rules: z.string().min(1, { message:  $t('page.moduleManage.path')}),
    },
    {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Select',
      // 对应组件的参数
      componentProps: {
        placeholder: $t('page.common.selectPlaceholder'),
        options: [
          {
            label: $t('page.common.web'),
            value: 1,
          },
          {
            label: $t('page.common.mini'),
            value: 2,
          },
          {
            label: $t('page.common.app'),
            value: 3,
          },
        ],
        onChange: (value) => {
          // selectSubType.value = value;
          //   type.value != 'edit' ? subAppTypeFunc() : '';
        },
      },
      defaultValue: 1,
      fieldName: 'type',
      label: $t('page.moduleManage.appType'), 
      rules: 'required',
    },
    {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Select',
      // 对应组件的参数
      componentProps: {
        placeholder: $t('page.common.selectPlaceholder'),
        options: [
          {
            label: $t('page.moduleManage.type1'),
            value: 1,
          },
          {
            label: $t('page.moduleManage.type2'),
            value: 2,
          },
          {
            label: $t('page.moduleManage.type3'),
            value: 4,
          },
          {
            label: $t('page.moduleManage.type4'),
            value: 3,
          },
        ],
        onChange: (value) => {
          console.log(value)
          let isShow = value == 3 ? false : true;
          updateFrom(isShow)
          // selectSubType.value = value;
          //   type.value != 'edit' ? subAppTypeFunc() : '';
        },
      },
      defaultValue: 1,
      fieldName: 'subType',
      label: $t('page.moduleManage.type'), 
      rules: 'required',
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'url',
      label: $t('page.moduleManage.url'),
      rules: z.string().min(1, { message:  $t('page.moduleManage.url')}),
    },
    {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Select',
      // 对应组件的参数
      componentProps: {
        placeholder: $t('page.common.selectPlaceholder'),
        options: [
          {
            label: 'MenuOutlined',
            value: 'MenuOutlined',
          },
        ],
        onChange: (value) => {
          // selectSubType.value = value;
          //   type.value != 'edit' ? subAppTypeFunc() : '';
        },
      },
      fieldName: 'icon',
      label: $t('page.moduleManage.icon'), 
      rules: 'required',
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'desc',
      label: $t('page.moduleManage.desc'),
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
      defaultValue: 2,
      fieldName: 'hideInMenu',
      label: $t('page.moduleManage.isShow'),
    },
  ]
})

//操作表单访问地址是否显示
const updateFrom = (status) => {
  updateSchema([
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'url',
      formItemClass: status == true ? '' : 'hidden',
      label: $t('page.moduleManage.url'),
      rules: status == true ? z.string().min(1, { message:  $t('page.moduleManage.url')}) : '',
    },
  ])
}

const moduleInfo = ref(null)
const type = ref('add')

async function onSubmit(values) {
  console.log(values)
  const params = type.value == 'add' ? values : values = {...moduleInfo.value,...values}
  const { code,msg } = type.value == 'add' ? await setModuleInfo(params) : await editModuleInfo(params)
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  message.success(msg)
  emit('handleModelEvent')
}

//获取详情
const getInfo = async (val,obj) => {
  type.value = val;
  resetForm();
  moduleInfo.value = obj == undefined ? null : obj;
  if(type.value == 'add') return;
  const { code,data,msg } = await getModuleInfo({id:obj.id,code:obj.code})
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  setValues(data)
  let isShow = data.subType == 3 ? false : true;
  updateFrom(isShow)
}

defineExpose({
  getInfo
})

</script>
<template>
  <div class="w-100">
    <Form></Form>
  </div>
</template>
