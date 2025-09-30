<script lang="ts" setup>
import { ref,onMounted,h,defineProps,watchEffect,watch } from "vue";
import { Input, message,Button,Select,Tag,Tabs, Upload,Table,Image,Switch,Alert } from "ant-design-vue";
import { CloseCircleOutlined,PlusOutlined,LeftSquareOutlined,RightSquareOutlined,ExclamationCircleOutlined } from '@ant-design/icons-vue';
import { $t } from '#/locales';

import { useVbenForm, z  } from '#/adapter/form';
import { handleIsCode } from '#/common'
import { addDeptList ,editDeptList , viewDeptList} from '#/api'

const emit = defineEmits<{ select: [string] }>();

const showDefaultBtn = ref(true)
const props = defineProps({
  parentID:{
    type: String,
    default: '1'
  },
  type:{
    type: String,
    default: 'add'
  },
  detailId:{
    type: String,
    default: '1'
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
      fieldName: 'name',
      // 界面显示的label
      label: $t('page.departmentManage.name'),
      // rules: 'required',
      rules: z.string().min(1, { message:  $t('page.departmentManage.name')}),
    },
    {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Input',
      // 对应组件的参数
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      // 字段名
      fieldName: 'sort',
      // 界面显示的label
      label: $t('page.departmentManage.sort'),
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
      label: $t('page.departmentManage.desc'),
      // rules: 'required',
    },
    {
      component: 'Switch',
      componentProps: {
        class: 'w-auto',
      },
      fieldName: 'switch',
      label: $t('page.common.status'),
    },
  ]
})
const switchStatus = ref(false)

async function onSubmit(values) {
  props.type == 'view' ? showDefaultBtn.value = false : showDefaultBtn.value = true;
  const params = {
    parentID:props.parentID,
    ...values,
    status:switchStatus.value == false ? 2 : 1
  }
  params.sort = Number(params.sort)
  const { code,msg } = props.type == 'edit' ? (params.id = props.detailId, await editDeptList(params)) : await addDeptList(params)
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  console.log(params)
  emit('handleModelEvent')
}

const getInfo = async() => {
  const { code,data,msg } = await viewDeptList({id: props.detailId, "withFather": false,"withChildren": false })
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  switchStatus.value = data.status == 1 ? true : false;
  setValues(data);
}

onMounted(() => {
  props.type == 'view' ? showDefaultBtn.value = false : showDefaultBtn.value = true;
  if(props.type == 'view' || props.type == 'edit'){
    getInfo()
  }
})

</script>


<template>
  <div class="con p-20">
    <Form :showDefaultActions="showDefaultBtn">
      <template #switch="slotProps">
        <div class="w-100" style="display:block" v-bind="slotProps">
          <Switch v-model:checked="switchStatus" :checked-children="$t('page.common.enable')" :un-checked-children="$t('page.common.forbidden')" />
        </div>
      </template>
    </Form>
  </div>
</template>
<style lang="less" scoped>

</style>
