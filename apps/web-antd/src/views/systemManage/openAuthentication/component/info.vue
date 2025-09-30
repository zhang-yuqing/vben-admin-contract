<script lang="ts" setup>
import { ref,onMounted,h,defineProps,watchEffect,watch } from "vue";
import { Input, message,Button,Select,Tag,Tabs, Upload,Table,Image,Switch,Alert } from "ant-design-vue";
import { CloseCircleOutlined,PlusOutlined,LeftSquareOutlined,RightSquareOutlined,ExclamationCircleOutlined,MinusSquareOutlined } from '@ant-design/icons-vue';
import { $t } from '#/locales';

import { useVbenForm, z  } from '#/adapter/form';

import { editOpenAccessInfo, setOpenAccessInfo,getUserList } from '#/api'
import { handleIsCode } from '#/common'


const emit = defineEmits<{ select: [string] }>();

const showDefaultBtn = ref(true)
const props = defineProps({
  detailId:{
    type: String,
    default: '1'
  }
})
const switchStatus = ref(false)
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
      label: $t('page.openAuthentication.modelCode'),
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
      fieldName: 'userID',
      // 界面显示的label
      label: $t('page.openAuthentication.modelBind'),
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
      fieldName: 'ipRange',
      // 界面显示的label
      label: $t('page.openAuthentication.modelIp'),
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
    {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Input',
      // 对应组件的参数
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      // 字段名
      fieldName: 'accessSecret',
      formItemClass: switchStatus.value == true ? '' : 'hidden',
      // 界面显示的label
      label: $t('page.openAuthentication.key'),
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

const key= ref('')
const ipList = ref([])
const userIDs = ref('')
const detailId = ref(null)
const type = ref('add')
async function onSubmit(values) { 
  let ipRange = ipList.value?.map(item => item.value)
  const params = {
    ...values,
    ipRange:ipRange,
    // status:switchStatus.value == false ? 2 : 1
  }
  params.userID = userIDs.value
  
  console.log(params)
  params.sort = Number(params.sort)
  detailId.value = detailId.value == null ? props.detailId : detailId.value
  const { code,msg } = type.value == 'edit' ? (params.id = detailId.value, await editOpenAccessInfo(params)) : await setOpenAccessInfo(params)
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  console.log(params)
  emit('handleModelEvent')
}

const switchStatusFunc = () => {
  console.log(switchStatus.value)
  updateSchemaInfo()
}
const updateSchemaInfo = () => {
  updateSchema([
    {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'InputPassword',
      // 对应组件的参数
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      // 字段名
      fieldName: 'accessSecret',
      // 界面显示的label
      label: $t('page.openAuthentication.key'),
      formItemClass: switchStatus.value == true ? '' : 'hidden',
      // rules: 'required',
    },
  ])
}
const delIp = (index) => {
  ipList.value = ipList.value.filter((item,i) => i != index)
}

const addIpInfo = () => {
  ipList.value.push({value:""})
}

//用户信息
const userOptions = ref([])

const getUser = async() => {
  const { code,data,msg } = await getUserList({})
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  userOptions.value.length = 0;
  data.list?.forEach(item => {
    userOptions.value.push({
      label: item.userName,   // 对象的 key 对应目标数组的 label
      value: item.userID  // 对象的 value 对应目标数组的 value
    })
  })
}

//表单赋值
const getOpenAuthInfo = (obj) => {
  type.value = 'edit'
  ipList.value = obj.ipRange .map(item => ({
    value: item
  }))
  userIDs.value = obj.user.userID
  if(obj.accessSecret) switchStatus.value = true;
  setValues(obj)
  updateSchemaInfo();
}

const resetFunc = () => {
  type.value = 'add'
  userIDs.value = "";
  ipList.value = [];
  switchStatus.value = false;
  resetForm()
  updateSchemaInfo();
}

defineExpose({
  getOpenAuthInfo,
  resetFunc
})

onMounted(() => {
  getUser()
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
      <template #userID="slotProps">
        <div class="w-100" style="display:block" v-bind="slotProps">
          <Select class="w-100" v-model:value="userIDs" :allowClear="true" :options="userOptions"></Select>
        </div>
      </template>
      <template #ipRange="slotProps">
        <div class="w-100" style="display:block" v-bind="slotProps">
          <div class="flex mb-10" v-for="(item,i) in ipList" :key="i">
            <Input class="mr-10" :placeholder="$t('page.userManage.placeholder') + $t('page.common.ip') + $t('page.projectManage.address')" 
            v-model:value="item.value"/> <MinusSquareOutlined class="pointer" @click="delIp(i)"/>
          </div>
          <Tag color="lime" @click="addIpInfo"> {{ $t('page.openAuthentication.modelAddIp') }} </Tag>
        </div>
      </template>
      <template #switch="slotProps">
        <div class="w-100" style="display:block" v-bind="slotProps">
          <Switch v-model:checked="switchStatus" @change="switchStatusFunc" :checked-children="$t('page.openAuthentication.customKey')" :un-checked-children="$t('page.openAuthentication.generateKey')" />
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
