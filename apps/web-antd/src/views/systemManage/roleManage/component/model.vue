<script lang="ts" setup>
import { ref,onMounted,h,defineProps,watchEffect,watch } from "vue";
import { Input, message,Button,Select,Tag,Tabs, Upload,Table,Image,Switch,Alert } from "ant-design-vue";
import { CloseCircleOutlined,PlusOutlined,LeftSquareOutlined,RightSquareOutlined,ExclamationCircleOutlined } from '@ant-design/icons-vue';
import { $t } from '#/locales';

import { useVbenForm, z  } from '#/adapter/form';
import { handleIsCode } from '#/common'
import { setRoleInfo ,editRoleInfo } from '#/api'

const emit = defineEmits<{ select: [string] }>();

const showDefaultBtn = ref(true)
const props = defineProps({
  // parentID:{
  //   type: String,
  //   default: '1'
  // },
  type:{
    type: String,
    default: 'add'
  },
  detailId:{
    type: String,
    default: '1'
  },
  userInfo:{
    type:Object,
    default: {}
  }
})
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
      component: 'Input',
      // 对应组件的参数
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      // 字段名
      fieldName: 'code',
      // 界面显示的label
      label: $t('page.roleManage.roleCode'),
      // rules: 'required',
      // rules: z.string().min(1, { message:  $t('page.roleManage.roleCode')}),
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
      label: $t('page.roleManage.roleName'),
      rules: z.string().min(1, { message:  $t('page.roleManage.roleName')}),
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
      label: $t('page.roleManage.roleDesc'),
      rules: z.string().min(1, { message:  $t('page.roleManage.roleDesc')}),
      // rules: 'required',
    }
  ]
})
const switchStatus = ref(false)

async function onSubmit(values) {
  const params = {
    // parentID:props.parentID,
    ...values,
    // status:switchStatus.value == false ? 2 : 1
  }
  params.sort = Number(params.sort)
  const { code,msg } = props.type == 'edit' ? (params.id = props.userInfo.id, await editRoleInfo(params)) : await setRoleInfo(params)
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  emit('handleModelEvent')
}

onMounted(() => {
  if(props.type == 'edit'){
    setValues(props.userInfo)
  }
})

</script>


<template>
  <div class="con p-20">
    <Form :showDefaultActions="showDefaultBtn"></Form>
  </div>
</template>
<style lang="less" scoped>

</style>
