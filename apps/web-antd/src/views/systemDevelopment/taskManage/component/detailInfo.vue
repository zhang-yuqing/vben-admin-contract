<script lang="ts" setup>
import { ref,onMounted,h,defineProps,watchEffect,watch,nextTick } from "vue";
import { Input, message,Button,Select,Tag,Tabs, Upload,Table,Image,Switch,Alert, } from "ant-design-vue";
import { CloseCircleOutlined,PlusOutlined,LeftSquareOutlined,RightSquareOutlined,ExclamationCircleOutlined,MinusSquareOutlined } from '@ant-design/icons-vue';
import { $t } from '#/locales';

import { useVbenForm, z  } from '#/adapter/form';

import { useVbenModal,AnalysisChartCard, useVbenDrawer } from '@vben/common-ui';
import { getJobTaskInfo,setJobTaskInfo,editJobTaskInfo, } from '#/api'
import { handleIsCode,ArrObjectConversion,ObjectArrConversion } from '#/common'
import Codemirror from "codemirror-editor-vue3";


const [Modal, modalApi] = useVbenModal();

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
      label: $t('page.taskManage.taskcode'),
      rules: z.string().min(1, { message:  $t('page.taskManage.taskcode')}),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'name',
      label: $t('page.taskManage.taskName'),
    },
    {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Select',
      // 对应组件的参数
      componentProps: {
        placeholder: $t('page.common.selectPlaceholder'),
        options: [
          {
            label: $t('page.taskManage.timing'),
            value: 1,
          },
          {
            label: $t('page.taskManage.delayed'),
            value: 2,
          },
          {
            label: $t('page.taskManage.queueing'),
            value: 3,
          },
        ],
        onChange: (value) => {
          // selectSubType.value = value;
          subTypeFunc(value);
        },
      },
      defaultValue: 1,
      fieldName: 'type',
      label: $t('page.taskManage.taskType'), 
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'text',
      label: $t('page.taskManage.taskParam'),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'cronExpr',
      label: $t('page.taskManage.cron'),
      formItemClass: ''
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'envi',
      label: 'Topics',
      formItemClass: 'hidden'
    },
    {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Select',
      // 对应组件的参数
      componentProps: {
        placeholder: $t('page.common.selectPlaceholder'),
        options: [
          {
            label: $t('page.taskManage.normal'),
            value: 1,
            disabled:true,
          },
          {
            label: $t('page.taskManage.waitRun'),
            value: 2,
          },
          {
            label: $t('page.taskManage.waitPause'),
            value: 3,
          },
          {
            label: $t('page.taskManage.pause'),
            value: 4,
            disabled:true,
          },
          {
            label: $t('page.taskManage.waitDel'),
            value: 5,
          },
        ],
      },
      defaultValue: 2,
      fieldName: 'status',
      label: $t('page.feedback.status'), 
    },
    {
      component: 'InputNumber',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      defaultValue:1,
      fieldName: 'priority',
      label: $t('page.taskManage.taskLevel'),
    },
    // {
    //   component: 'Input',
    //   componentProps: {
    //     placeholder: $t('page.common.placeholder'),
    //   },
    //   fieldName: 'text',
    //   label: $t('page.taskManage.config'),
    // },
  ]
})

const subTypeFunc = (val) => {
  updateSchema([
      {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'cronExpr',
      label: $t('page.taskManage.cron'),
      formItemClass: val == 1 ? '' : 'hidden'
    },
     {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'envi',
      label: 'Topics',
      formItemClass: val == 3 ? '' : 'hidden'
    },
  ])
}

const detailsInfo = ref(null)
const type = ref('add')
const bodyValue = ref('')
async function onSubmit(values) {
  let obj = {
    topic: topic.value,
    payload: payload.value
  }
  values.params = JSON.stringify(obj)
  values.groupCode = detailsInfo.value.code;
  values.topics = labelList.value?.map(item => item.value)

  // const result = labelList.value?.reduce((acc, item) => {
  //   acc[item.key] = item.value;
  //   return acc;
  // }, {}); 
  // values.env = ArrObjectConversion(labelList.value)
  // // values.config = bodyValue.value;
  const params = type.value == 'add' ? values : values = {...detailsInfo.value,...values}
  // console.log(params)
  const { code,msg } = type.value == 'add' ? await setJobTaskInfo(params) : await editJobTaskInfo(params)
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
  topic.value = "";
  payload.value = "";
  labelList.value = []
  resetForm();
  detailsInfo.value = obj == undefined ? null : obj;
  console.log(obj)
  if(val == 'add') return;
  const { code,data,msg } = await getJobTaskInfo({code:obj.code,groupCode:obj.groupCode})
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  setValues(data)
  let params = JSON.parse(data.params);
  topic.value = params.topic;
  payload.value = params.payload;
  labelList.value = data.topics.map(item => {return{value:item}});
  console.log(labelList.value)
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

const topic = ref('')
const payload = ref('')
const codemirrorType = ref('')
const topics = ref('')
const showCodemirror = (type) => {
  codemirrorType.value = type;
  topics.value = type == 'topic' ? topic.value : payload.value
  modalApi.open();
}

const saveTopics = () => {
  codemirrorType.value == 'topic' ? topic.value = topics.value : payload.value = topics.value;
  modalApi.close();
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
          <div class="flex mt-10">
            <Input class="mr-10" v-model:value="topic" @click="showCodemirror('topic')" :placeholder="'topic'"/>
            <Input class="mr-10" v-model:value="payload" @click="showCodemirror('payload')" :placeholder="'payload'"/>
          </div> 
        </div>
      </template>
       <template #envi="slotProps">
        <div class="w-100" v-bind="slotProps">
          <div class="flex mt-10" v-for="(item,i) in labelList" :key="i">
            <Input class="mr-10" v-model:value="item.value" :placeholder="$t('page.common.placeholder')+'Topics'"/>
            <!-- <Input class="mr-10" v-model:value="item.value" :placeholder="$t('page.common.placeholder')+'env'"/> -->
            <CloseCircleOutlined @click="delLabel(i)" v-if="labelList.length != 1"/>
          </div> 
          <div class="text-left mt-10">
            <Tag color="green" class="pointer" @click="addLabel">{{ $t('page.common.add') + 'Topics' }}</Tag>
          </div>
        </div>
      </template>
      <!-- <template #text="slotProps">
        <div class="w-100" v-bind="slotProps">
          <Codemirror v-model:value="bodyValue" :height="200"></Codemirror>
        </div>
      </template> -->
    </Form>
    <Modal class="w-[600px]" :footer="false" :title="codemirrorType">
        <Codemirror v-model:value="topics" :height="200"></Codemirror>
        <div class="mt-20 w-100 text-right">
          <Button type="primary" @click="saveTopics">{{ $t('page.common.save') }}</Button>
        </div>
    </Modal>
  </div>
</template>
<style lang="less" scoped>
:deep(.items-center){
  // align-items: flex-start !important; 
  align-items: baseline !important;
}

</style>
