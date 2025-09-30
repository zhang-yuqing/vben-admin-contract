<script lang="ts" setup>
import { ref,onMounted,h,defineProps,watchEffect,watch } from "vue";
import { Input, message,Button,Select,Tag,Tabs, Upload,Table,Image,Switch,Alert } from "ant-design-vue";
import { CloseCircleOutlined,PlusOutlined,LeftSquareOutlined,RightSquareOutlined,ExclamationCircleOutlined,MinusSquareOutlined } from '@ant-design/icons-vue';
import { $t } from '#/locales';

import { useVbenForm, z  } from '#/adapter/form';

import { editAllAppInfo, setAllAppInfo,viewAppInfo } from '#/api'

import { handleIsCode } from '#/common'

const emit = defineEmits<{ select: [string] }>();

const showDefaultBtn = ref(true)
const props = defineProps({
  detailId:{
    type: String,
    default: '1'
  }
})


const typeOptions = ref([
  {
    label: $t('page.common.web'),
    value: "web",
  },
  {
    label: $t('page.common.app'),
    value: "app",
  },
  {
    label: $t('page.common.mini'),
    value: "mini",
  }
])

const subTypeOptions = ref([])


const selectType = ref(typeOptions.value[0].value)

const selectSubType = ref('')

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
      label: $t('page.platformAppManage.num'),
      // rules: 'required',
      rules: z.string().min(1, { message:  $t('page.platformAppManage.num')}),
    },
    {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Input',
      // 对应组件的参数
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      // 字段名
      fieldName: 'name',
      // 界面显示的label
      label: $t('page.platformAppManage.name'),
      // rules: 'required',
      rules: z.string().min(1, { message:  $t('page.platformAppManage.name')}),
    },
    {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Input',
      // 对应组件的参数
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      // 字段名
      fieldName: 'type',
      // 界面显示的label
      label: $t('page.platformAppManage.type'),
      // rules: 'required',
      // rules: z.string().min(1, { message:  $t('page.platformAppManage.type')}),
    },
    
    {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Select',
      // 对应组件的参数
      componentProps: {
        placeholder: $t('page.common.selectPlaceholder'),
      },
      // 字段名
      fieldName: 'subType',
      // 界面显示的label
      label: $t('page.platformAppManage.typeName'),
      formItemClass: 'hidden',
      // rules: '',
      // rules: selectType.value == 'web' ? false :  z.string().min(1, { message:  $t('page.platformAppManage.typeName')}),
    },
    {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Input',
      // 对应组件的参数
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      // 字段名
      fieldName: 'appId',
      formItemClass: selectSubType.value == '' ? 'hidden' : '',
      // 界面显示的label
      label: $t('page.platformAppManage.appId'),
      // rules: 'required',
    },
    {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Input',
      // 对应组件的参数
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      formItemClass: selectSubType.value == '' ? 'hidden' : '',
      // 字段名
      fieldName: 'appKey',
      // 界面显示的label
      label: $t('page.platformAppManage.appKey'),
      // rules: 'required',
    },
    {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Input',
      // 对应组件的参数
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      formItemClass: selectSubType.value == '' ? 'hidden' : '',
      // 字段名
      fieldName: 'appSecret',
      // 界面显示的label
      label: $t('page.platformAppManage.appSecret'),
      // rules: 'required',
    },
    {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Input',
      // 对应组件的参数
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      // 字段名
      fieldName: 'desc',
      // 界面显示的label
      label: $t('page.common.desc'),
      // rules: 'required',
    },
  ]
})

const detailId = ref(null)
const type = ref('add')
async function onSubmit(values) { 
  // let ipRange = ipList.value?.map(item => item.value)
  values.subType = selectSubType.value
  const params = {
    type: selectType.value,
    subType: selectSubType.value,
    desc: values.desc,
    name: values.name,
    code: values.code,
  }
  if(selectSubType.value === 'wx' && type.value == 'add'){
    params.miniWx = {
      appID:values.appId,
      appKey:values.appKey,
      appSecret:values.appSecret,
    }
  }
  const { code,msg } = type.value == 'edit' ? (params.id = detailId.value, await editAllAppInfo(params)) : await setAllAppInfo(params)
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  emit('handleModelEvent')
}

//根据应用类型判断子应用
const appTypeFunc = () => {
  selectSubType.value = "";
  setFieldValue('subType','')
  subAppTypeFunc();

  if(selectType.value == 'app'){
    subTypeOptions.value = [
      {
        label: $t('page.platformAppManage.android'),
        value: "android",
      },
      {
        label: $t('page.platformAppManage.ios'),
        value: "ios",
      },
    ]
  } else if (selectType.value == 'mini'){
    subTypeOptions.value = [
      {
        label: $t('page.common.wx'),
        value: "wx",
      },
      {
        label: $t('page.common.ding'),
        value: "ding",
      },
    ]
  }
  updateSchema([
    {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Select',
      // 对应组件的参数
      componentProps: {
        placeholder: $t('page.common.selectPlaceholder'),
        options: subTypeOptions.value,
        onChange: (value) => {
          selectSubType.value = value;
            type.value != 'edit' ? subAppTypeFunc() : '';
        },
      },
      // 字段名
      fieldName: 'subType',
      // 界面显示的label
      label: $t('page.platformAppManage.typeName'),
      formItemClass: selectType.value == 'web' ? 'hidden' : '',
      rules: selectType.value == 'web' ? '' : 'required',
    },
  ])
  
}


//子类型触发事件
const subAppTypeFunc = () => {
  updateSchema([
    {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Input',
      // 对应组件的参数
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      // 字段名
      fieldName: 'appId',
      formItemClass: selectSubType.value !== 'wx' ? 'hidden' : '',
      // 界面显示的label
      label: $t('page.platformAppManage.appId'),
      // rules: 'required',
    },
    {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Input',
      // 对应组件的参数
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      formItemClass: selectSubType.value !== 'wx' ? 'hidden' : '',
      // 字段名
      fieldName: 'appKey',
      // 界面显示的label
      label: $t('page.platformAppManage.appKey'),
      // rules: 'required',
    },
    {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Input',
      // 对应组件的参数
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      formItemClass: selectSubType.value !== 'wx' ? 'hidden' : '',
      // 字段名
      fieldName: 'appSecret',
      // 界面显示的label
      label: $t('page.platformAppManage.appSecret'),
      // rules: 'required',
    },
  ])
}


//表单赋值
const getOpenAuthInfo = async (obj) => {
  type.value = 'edit'
  detailId.value = obj.id;
  const { code,data,msg } = await viewAppInfo({id:obj.id});
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  selectType.value = data.type;
  setValues(data)
  appTypeFunc();
  setFieldValue('subType',data.subType) 
  updateSchemaInfo();
}

const resetFunc = () => {
  type.value = 'add' 
  selectType.value = typeOptions.value[0].value
  resetForm()
  appTypeFunc();
}

defineExpose({
  getOpenAuthInfo,
  resetFunc
})

onMounted(() => {
  // getUser()
})

// 监听对象类型 props（需要深度监听）
watch(() => props.detailId,
  (newVal, oldVal) => {
    console.log('projectId 变化:', newVal, oldVal);
    detailId.value = newVal;
  },
  { deep: true } // 深度监听对象内部属性变化
);
</script>


<template>
  <div class="w-100">
     <Form :showDefaultActions="showDefaultBtn">
      <template #type="slotProps">
        <div class="w-100" style="display:block" v-bind="slotProps">
          <Select class="w-100" v-model:value="selectType" :allowClear="true"
           :options="typeOptions" @change="appTypeFunc"></Select>
        </div>
      </template> 
    </Form>
  </div>
</template>
<style lang="less" scoped>
:deep(.items-center){
  align-items: baseline;
}
</style>
