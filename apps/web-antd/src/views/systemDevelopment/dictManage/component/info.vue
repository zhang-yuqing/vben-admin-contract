<script lang="ts" setup>
import { ref,onMounted,h,defineProps,watchEffect,watch,nextTick } from "vue";
import { Input, message,Button,Select,Tag,Tabs, Upload,Table,Image,Switch,Alert } from "ant-design-vue";
import { CloseCircleOutlined,PlusOutlined,LeftSquareOutlined,RightSquareOutlined,ExclamationCircleOutlined,MinusSquareOutlined } from '@ant-design/icons-vue';
import { $t } from '#/locales';

import { useVbenForm, z  } from '#/adapter/form';

import { getDictDetailList,getDictInfo,setDictInfo,editDictInfo, } from '#/api'
import { handleIsCode } from '#/common'
import Codemirror from "codemirror-editor-vue3";


const emit = defineEmits<{ select: [string] }>();

const tenantCode = localStorage.getItem('tenantCode');

//获取分组列表
const groupData = ref([]);
const getGroup = async () =>{
  const { code,data,msg } = await getDictDetailList({dictCode: "dictGroup"});
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  groupData.value = data.list?.map(item => {
    return {
      value: item.value,
      label: item.label
    }
  })
  updateSchema([
    {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Select',
      // 对应组件的参数
      componentProps: {
        placeholder: $t('page.common.selectPlaceholder'),
        options: groupData.value,
        onChange: (value) => {
          // selectSubType.value = value;
          //   type.value != 'edit' ? subAppTypeFunc() : '';
        },
      },
      fieldName: 'group',
      label: $t('page.dictManage.group'), 
      rules: 'required',
    }
  ])
}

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
      fieldName: 'name',
      label: $t('page.dictManage.name'),
      rules: z.string().min(1, { message:  $t('page.dictManage.name')}),
    },
    {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Select',
      // 对应组件的参数
      componentProps: {
        placeholder: $t('page.common.selectPlaceholder'),
        options: groupData.value,
        onChange: (value) => {
          // selectSubType.value = value;
          //   type.value != 'edit' ? subAppTypeFunc() : '';
        },
      },
      fieldName: 'group',
      label: $t('page.dictManage.group'), 
      rules: 'required',
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'code',
      label: $t('page.dictManage.code'),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'text',
      label: $t('page.dictManage.text'),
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
      component: 'Select',
      componentProps: {
        options: [
          {
            label: $t('page.dictManage.list'),
            value: 1,
          },
          {
            label: $t('page.dictManage.tree'),
            value: 2,
          },
        ],
      },
      defaultValue: 1,
      fieldName: 'structType',
      label: $t('page.dictManage.type'),
    },
  ]
})

const dictInfo = ref(null)
const type = ref('add')
const bodyValue = ref('')
async function onSubmit(values) {
  values.body = bodyValue.value;
  const params = type.value == 'add' ? values : values = {...dictInfo.value,...values}
  console.log(params)
  const { code,msg } = type.value == 'add' ? await setDictInfo(params) : await editDictInfo(params)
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
  bodyValue.value = '';
  resetForm();
  getGroup();
  console.log(val)
  dictInfo.value = obj == undefined ? null : obj;
  if(val == 'add') return;
  const { code,data,msg } = await getDictInfo({id:obj.id,dictCode:obj.code})
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  setValues(data)
  bodyValue.value = data.body;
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
    </Form>
  </div>
</template>
