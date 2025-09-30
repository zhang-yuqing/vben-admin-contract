<script lang="ts" setup>
import { ref,onMounted,h,defineProps,watchEffect,watch,defineExpose } from "vue";
import { Input, message,Button,Select,Tag,Tabs, Upload,Table,Image,Switch,Alert } from "ant-design-vue";
import { CloseCircleOutlined,PlusOutlined,LeftSquareOutlined,RightSquareOutlined,ExclamationCircleOutlined,MinusSquareOutlined } from '@ant-design/icons-vue';
import { $t } from '#/locales';

import { useVbenForm, z  } from '#/adapter/form';

import { setNotifyInfo,editNotifyInfo } from '#/api'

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
      label: $t('page.noticeConfiguration.group'),
      // rules: 'required',
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'group',
      label: $t('page.noticeConfiguration.code')
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'name',
      label: $t('page.noticeConfiguration.name'),
    },
    {
      component: 'CheckboxGroup',
      componentProps: {
        options: [
          { value: 'sms', label: $t('page.noticeConfiguration.sms') },
          { value: 'email', label: $t('page.noticeConfiguration.email')},
          { value: 'dingTalk', label: $t('page.noticeConfiguration.dingTalk') },
          { value: 'dingWebhook', label: $t('page.noticeConfiguration.dingWebhook')},
          { value: 'wxEWebHook', label: $t('page.noticeConfiguration.wxEWebHook') },
        ],
      },
      fieldName: 'checkboxGroup', //isNeedAuth
      label: $t('page.platformauthManage.isAuthentication'),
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
      fieldName: 'isRecord',
      label: $t('page.noticeConfiguration.record'),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'params',
      label: $t('page.noticeConfiguration.attr'),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'desc',
      label: $t('page.common.desc'),
    },
  ]
})

//变量属性
const labelList = ref([])
const tags = ref({})

const addLabel = () => {
  labelList.value.push({key:"",value:""})
}

const delLabel = (val) => {
  labelList.value = labelList.value.filter((item,i) => i !== val)
}


const type = ref('add')
const detailInfo = ref(null)
async function onSubmit(values) { 
  const params = values;
  const result = labelList.value?.reduce((acc, item) => {
  // 以key作为属性名，value作为属性值
    acc[item.key] = item.value;
    return acc;
  }, {}); // 初始值为空对象
  params.supportTypes = values.checkboxGroup
  params.params = result
  // let ipRange = ipList.value?.map(item => item.value)
  console.log(values)
  const { code,msg } = type.value == 'edit' ? (params.id = detailInfo.value.id, await editNotifyInfo(params)) : await setNotifyInfo(params)
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  emit('handleModelEvent')
}

const setInfoFunc = (typeVal,obj) => {
  resetForm()
  console.log(obj);
  type.value = typeVal;
  detailInfo.value = obj
  obj != undefined ? setValues(obj) : ''
}


defineExpose({
  setInfoFunc
})


</script>


<template>
  <div class="w-100">
    <Form>
      <template #params="slotProps">
      <div class="w-100">
        <div class="flex mt-10" v-for="(item,i) in labelList" :key="i">
           <Input class="mr-10" v-model:value="item.key" :placeholder="$t('page.noticeConfiguration.keyName')"/>
           <Input class="mr-10" v-model:value="item.value" :placeholder="$t('page.noticeConfiguration.keyVal')"/>
           <CloseCircleOutlined @click="delLabel(i)"/>
        </div> 
        <Tag color="cyan" class="" style="display:contents" v-bind="slotProps" @click="addLabel">{{ $t('page.common.add') }}</Tag>
      </div>
    </template>
    </Form>
  </div>
</template>
<style lang="less" scoped>
:deep(.items-center){
  align-items: baseline !important; 
}

</style>
