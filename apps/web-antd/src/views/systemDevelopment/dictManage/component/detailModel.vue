<script lang="ts" setup>
import { ref,onMounted,h,defineProps,watchEffect,watch,nextTick } from "vue";
import { Input, message,Button,Select,Tag,Tabs, Upload,Table,Image,Switch,Alert } from "ant-design-vue";
import { CloseCircleOutlined,PlusOutlined,LeftSquareOutlined,RightSquareOutlined,ExclamationCircleOutlined,MinusSquareOutlined } from '@ant-design/icons-vue';
import { $t } from '#/locales';

import { useVbenForm, z  } from '#/adapter/form';

import { getDictDetailInfo,setDictDetailInfo,editDictDetailInfo } from '#/api'
import { handleIsCode } from '#/common'
import Codemirror from "codemirror-editor-vue3";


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
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'label',
      label: $t('page.dictManage.name'),
      rules: z.string().min(1, { message:  $t('page.dictManage.name')}),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'value',
      label: $t('page.dictManage.num'),
      rules: z.string().min(1, { message:  $t('page.dictManage.num')}),
    },
    {
      component: 'InputNumber',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'sort',
      label: $t('page.departmentManage.sort'),
      rules: z.number().min(1, { message:  $t('page.departmentManage.sort')}),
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
      component: 'Switch',
      componentProps: {
        class: 'w-auto',
      },
      fieldName: 'switch',
      label: $t('page.common.status'),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'text',
      label: $t('page.dictManage.text'),
    },
  ]
})

const dictInfo = ref(null)
const parentObj = ref(null)
const type = ref('add')
const bodyValue = ref('')
const switchStatus = ref(true)
async function onSubmit(values) {
  values.body = bodyValue.value;
  values.status = switchStatus.value == true ? 1 : 2;
  values.dictCode = parentObj.value.code
  // values.parentID = parentObj.value.id;
  const params = type.value == 'add' ? values : values = {...dictInfo.value,...values}
  console.log(params)
  const { code,msg } = type.value == 'add' ? await setDictDetailInfo(params) : await editDictDetailInfo(params)
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  message.success(msg)
  emit('handleModelEvent')
}

//获取详情
const getInfo = async (val,obj,info) => {
  type.value = val;
  bodyValue.value = '';
  resetForm();
  console.log(info)
  dictInfo.value = obj;
  parentObj.value = info;
  if(val == 'add') return;
  const { code,data,msg } = await getDictDetailInfo({id:obj.id,dictCode:info.code})
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  setValues(data)
  bodyValue.value = data.body;
  switchStatus.value = data.status == 1 ? true : false;
  // let isShow = data.subType == 3 ? false : true;
  // updateFrom(isShow)
}
onMounted(() => {
})
defineExpose({
  getInfo
})

</script>
<template>
  <div class="w-100">
    <Form>
       <template #text="slotProps">
        <div class="w-100" v-bind="slotProps">
          <Codemirror v-model:value="bodyValue" :height="200"></Codemirror>
        </div>
      </template>
      <template #switch="slotProps">
        <div class="w-100" style="display:block" v-bind="slotProps">
          <Switch v-model:checked="switchStatus" :checked-children="$t('page.common.enable')" :un-checked-children="$t('page.common.forbidden')" />
        </div>
      </template>
    </Form>
  </div>
</template>
