<script lang="ts" setup>
import { ref,onMounted,h,defineProps,watchEffect,watch,nextTick } from "vue";
import { Input, message,Button,Select,Tag,Tabs, Upload,Table,Image,Switch,Alert } from "ant-design-vue";
import { CloseCircleOutlined,PlusOutlined,LeftSquareOutlined,RightSquareOutlined,ExclamationCircleOutlined,MinusSquareOutlined } from '@ant-design/icons-vue';
import { $t } from '#/locales';

import { handleIsCode } from '#/common'
import { useVbenForm, z  } from '#/adapter/form';

import { setProtocolAgreement,editProtocolAgreement,viewProtocolAgreement } from '#/api'
import EditorTemp from './editor.vue'

const props = defineProps({
  detailId:{
    type: String,
    default: '1'
  }
})

const emit = defineEmits<{ select: [string] }>();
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
  handleReset: onReset,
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
      label: $t('page.protocolManage.modelCode'),
      // rules: 'required',
      // rules: z.string().min(1, { message:  $t('page.departmentManage.name')}),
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
      label: $t('page.protocolManage.name'),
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
      fieldName: 'title',
      // 界面显示的label
      label: $t('page.protocolManage.modelText'),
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
      fieldName: 'content',
      // 界面显示的label
      label: $t('page.protocolManage.modelCon'),
      // rules: 'required',
    },
  ]
})

const detailId = ref(null)
const type = ref('add')
const refEditor = ref(null)
const editorValue = ref("")
async function onSubmit(values) { 
  const params = {
    ...values,
    content: editorValue.value
  }

  console.log(params)
  detailId.value = detailId.value == null ? props.detailId : detailId.value
  const { code,msg } = type.value == 'edit' ? (params.id = detailId.value, await editProtocolAgreement(params)) : await setProtocolAgreement(params)
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  console.log(params)
  emit('handleModelEvent')
}


//表单赋值
const getOpenAuthInfo = async (obj) => {
  type.value = 'edit'
  const { code,data,msg } = await viewProtocolAgreement({id:obj.id})
  if(!handleIsCode(code)){
    message.error(msg);
    return;
  }
  editorValue.value = data.content;
  setValues(data)
}

async function onReset() {
  editorValue.value = "";
  resetForm();
}

const resetFunc = () => {
  type.value = 'add'
  editorValue.value = "";
  resetForm()
}

defineExpose({
  getOpenAuthInfo,
  resetFunc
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
  <div class="con">
    <Form>
      <template #content="slotProps">
        <div class="w-100" style="display:block" v-bind="slotProps">
          <EditorTemp  v-model="editorValue" ref="refEditor"></EditorTemp>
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
