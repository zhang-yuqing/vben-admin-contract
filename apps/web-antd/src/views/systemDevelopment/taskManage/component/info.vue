<script lang="ts" setup>
import { ref,onMounted,h,defineProps,watchEffect,watch,nextTick } from "vue";
import { Input, message,Button,Select,Tag,Tabs, Upload,Table,Image,Switch,Alert, } from "ant-design-vue";
import { CloseCircleOutlined,PlusOutlined,LeftSquareOutlined,RightSquareOutlined,ExclamationCircleOutlined,MinusSquareOutlined } from '@ant-design/icons-vue';
import { $t } from '#/locales';

import { useVbenForm, z  } from '#/adapter/form';

import { getJobTaskGroupList,getJobTaskGroupInfo,setJobTaskGroupInfo,editJobTaskGroupInfo, } from '#/api'
import { handleIsCode,ArrObjectConversion,ObjectArrConversion } from '#/common'
import Codemirror from "codemirror-editor-vue3";


const emit = defineEmits<{ select: [string] }>();

const tenantCode = localStorage.getItem('tenantCode');

//获取分组列表
const groupData = ref([]);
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
      label: $t('page.taskManage.code'),
      rules: z.string().min(1, { message:  $t('page.taskManage.code')}),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'name',
      label: $t('page.taskManage.name'),
    },
    {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Select',
      // 对应组件的参数
      componentProps: {
        placeholder: $t('page.common.selectPlaceholder'),
        options: [
          {
            label: 'queue',
            value: 'queue',
          },
          {
            label: 'sql',
            value: 'sql',
          },
          {
            label: 'script',
            value: 'script',
          },
          // {
          //   label: '消息队列消息发送',
          //   value: 'queue',
          // },
          // {
          //   label: '执行sql',
          //   value: 'sql',
          // },
          // {
          //   label: '脚本执行',
          //   value: 'script',
          // },
          // {
          //   label: '邮件发送',
          //   value: 'email',
          // },
          // {
          //   label: 'http请求',
          //   value: 'http',
          // },
        ],
        onChange: (value) => {
          // selectSubType.value = value;
          subTypeFunc(value);
        },
      },
      fieldName: 'type',
      label: $t('page.taskManage.type'), 
    },
    {
      component: 'Select',
      componentProps: {
        options: [
          {
            label: 'natsJs',
            value: 'natsJs',
          },
          {
            label: 'nats',
            value: 'nats',
          },
          {
            label: 'nats',
            value: 'js',
          },
        ],
      },
      fieldName: 'subType',
      label: $t('page.taskManage.type1'),
    },
    // {
    //   component: 'Select',
    //   componentProps: {
    //     options: [
    //       {
    //         label: '最高优先级 ',
    //         value: 'critical',
    //       },
    //       {
    //         label: '普通优先级',
    //         value: 'default',
    //       },
    //       {
    //         label: '低优先级',
    //         value: 'low',
    //       },
    //     ],
    //   },
    //   defaultValue: 1,
    //   fieldName: 'priority',
    //   label: $t('page.taskManage.level'),
    // },
    {
      component: 'InputNumber',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      defaultValue:1,
      fieldName: 'priority',
      label: $t('page.taskManage.level'),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'envi',
      label: $t('page.taskManage.envi'),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'text',
      label: $t('page.taskManage.config'),
    },
  ]
})

const subTypeFunc = (val) => {
 setFieldValue('subType','')
  const options = val == "queue" ? [{ label: 'natsJs', value: 'natsJs', }, {label: 'nats',value: 'nats',}] : 
  val == "sql" ? [] : [{ label: 'js', value: 'js', }]
  updateSchema([
      {
        component: 'Select',
        componentProps: {
          options:options,
        },
        fieldName: 'subType',
        label: $t('page.taskManage.type1'),
      },
  ])
}

const dictInfo = ref(null)
const type = ref('add')
const bodyValue = ref('')
async function onSubmit(values) {
  // const result = labelList.value?.reduce((acc, item) => {
  //   acc[item.key] = item.value;
  //   return acc;
  // }, {}); 
  values.env = ArrObjectConversion(labelList.value)
  values.config = bodyValue.value;
  const params = type.value == 'add' ? values : values = {...dictInfo.value,...values}
  console.log(params)
  const { code,msg } = type.value == 'add' ? await setJobTaskGroupInfo(params) : await editJobTaskGroupInfo(params)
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
  await onlyViewFunc(val);
  dictInfo.value = obj == undefined ? null : obj;
  if(val == 'add') return;
  const { code,data,msg } = await getJobTaskGroupInfo({code:obj.code})
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  setValues(data)
  bodyValue.value = data.body;
  
  labelList.value = ObjectArrConversion(data.env);
  console.log(labelList.value)
  // let isShow = data.subType == 3 ? false : true;
  // updateFrom(isShow)
}

//只读
const onlyViewFunc = (val) => {
  updateSchema([
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'code',
      label: $t('page.taskManage.code'),
      disabled: val == 'edit' ? true : false,
      rules: z.string().min(1, { message:  $t('page.taskManage.code')}),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'name',
      label: $t('page.taskManage.name'),
      disabled: val == 'edit' ? true : false,
    },
    {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Select',
      // 对应组件的参数
      componentProps: {
        placeholder: $t('page.common.selectPlaceholder'),
        options: [
          {
            label: 'queue',
            value: 'queue',
          },
          {
            label: 'sql',
            value: 'sql',
          },
          {
            label: 'script',
            value: 'script',
          },
        ],
        onChange: (value) => {
          // selectSubType.value = value;
          subTypeFunc(value);
        },
      },
      fieldName: 'type',
      label: $t('page.taskManage.type'), 
      disabled: val == 'edit' ? true : false,
    },
    {
      component: 'Select',
      componentProps: {
        options: [
          {
            label: 'natsJs',
            value: 'natsJs',
          },
          {
            label: 'nats',
            value: 'nats',
          },
          {
            label: 'nats',
            value: 'js',
          },
        ],
      },
      fieldName: 'subType',
      label: $t('page.taskManage.type1'),
      disabled: val == 'edit' ? true : false,
    },
  ])
}

//变量属性
const labelList = ref([{key:"",value:""}])
const tags = ref({})

const addLabel = () => {
  labelList.value.push({key:"",value:""})
}

const delLabel = (val) => {
  labelList.value = labelList.value.filter((item,i) => i !== val)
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
       <template #envi="slotProps">
        <div class="w-100" v-bind="slotProps">
          <div class="flex mt-10" v-for="(item,i) in labelList" :key="i">
            <Input class="mr-10" v-model:value="item.key" :placeholder="$t('page.common.placeholder')+'env'"/>
            <Input class="mr-10" v-model:value="item.value" :placeholder="$t('page.common.placeholder')+'env'"/>
            <CloseCircleOutlined @click="delLabel(i)" v-if="labelList.length != 1"/>
          </div> 
          <div class="text-left mt-10">
            <Tag color="green" class="pointer" @click="addLabel">{{ $t('page.common.add') + 'ENV' }}</Tag>
          </div>
        </div>
      </template>
      <template #text="slotProps">
        <div class="w-100" v-bind="slotProps">
          <Codemirror v-model:value="bodyValue" :height="200"></Codemirror>
        </div>
      </template>
    </Form>
  </div>
</template>
<style lang="less" scoped>
:deep(.items-center){
  align-items: flex-start !important; 
}

</style>
