<script lang="ts" setup>
import { ref,onMounted,h,defineProps,watchEffect,watch,nextTick } from "vue";
import { Input, message,Button,Select,Tag,Tabs, Upload,Table,Image,Switch,Alert, } from "ant-design-vue";
import { CloseCircleOutlined,PlusOutlined,LeftSquareOutlined,RightSquareOutlined,ExclamationCircleOutlined,MinusSquareOutlined } from '@ant-design/icons-vue';
import { $t } from '#/locales';

import { useVbenForm, z  } from '#/adapter/form';

import { getTenantList,setLoanConfigInfo,editLoanConfigInfo } from '#/api'
import { handleIsCode,ArrObjectConversion,ObjectArrConversion } from '#/common'
import { useVbenModal, VbenButton, useVbenDrawer,AnalysisChartCard } from '@vben/common-ui';
import Codemirror from "codemirror-editor-vue3";


const emit = defineEmits<{ select: [string] }>();

//获取租户列表
const tenantData = ref([])
const getTenant = async () => {
  const { code,data,msg } = await getTenantList({page:{page:1,size:9999999}})
  if(!handleIsCode(code)){
    message.error(msg)
    return;
  }
  tenantData.value = data.list?.map(item => {return {label:item.name,value:item.code}});
  updateSchema([
     {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Select',
      // 对应组件的参数
      componentProps: {
        placeholder: $t('page.common.selectPlaceholder'),
        options:tenantData.value,
        onChange: (value) => {
          console.log(value)
        },
      },
      fieldName: 'tenantCode',
      label: $t('page.loanTextMsg.tenantCode'), 
      rules: 'required',
    },
  ])
}

const [Form,{resetForm,setFieldValue,setValues,updateSchema,getValues}] = useVbenForm({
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
      component: 'Select',
      // 对应组件的参数
      componentProps: {
        placeholder: $t('page.common.selectPlaceholder'),
        options:tenantData.value,
        // onChange: (value) => {
        // },
      },
      fieldName: 'tenantCode',
      label: $t('page.loanTextMsg.tenantCode'), 
      rules: 'required',
    },
    // {
    //   component: 'Input',
    //   componentProps: {
    //     placeholder: $t('page.common.placeholder'),
    //   },
    //   fieldName: 'configs',
    //   label: $t('page.languageManage.code'),
    //   rules: z.string().min(1, { message:  $t('page.languageManage.code')}),
    // },
  ]
})

const modelType = ref('add')
const detailInfo = ref(null)
async function onSubmit() {
  const values = await getValues();
  if(!values.tenantCode){
    message.error($t('page.common.selectPlaceholder') + $t('page.loanTextMsg.tenantCode'))
  }
  let parmas = modelType.value == 'add' ? {
    tenantCode: values.tenantCode,
    configs: configsData.value
  } : {
    ...detailInfo.value,
    tenantCode: values.tenantCode,
    name:configsData.value[0].name,
    type:configsData.value[0].type,
    value:configsData.value[0].value
  }
  console.log(parmas)
  const { code,msg } = modelType.value == 'edit' ? await editLoanConfigInfo(parmas) : await setLoanConfigInfo(parmas)
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  message.success(msg)
  configsData.value = [];
  resetForm()
  emit('handleModelEvent')
}

const setInfoFunc = (type,obj) => {
  modelType.value = type;
  resetForm();
  configsData.value = [];
  if(type == 'add') {return};
  console.log(obj)
  detailInfo.value = obj
  configsData.value = [{name:obj.name,type:obj.type,value:obj.value}]
  setValues({tenantCode:obj.tenantCode})
  updateSchema([
     {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Select',
      // 对应组件的参数
      componentProps: {
        placeholder: $t('page.common.selectPlaceholder'),
        options:tenantData.value,
        onChange: (value) => {
          console.log(value)
        },
      },
      disabled: true,
      fieldName: 'tenantCode',
      label: $t('page.loanTextMsg.tenantCode'), 
      rules: 'required',
    },
  ])
}

const configsData = ref([])

const setConfigs = () => {
  configsData.value.push({
    name:"",
    type:"",
    value:""
  })
}

const delConfigs = (v) => {
  configsData.value = configsData.value.filter((item,i) => i != v)
}

defineExpose({
  setInfoFunc
})

onMounted(() => {
  getTenant();
})

</script>

<template>
  <div class="w-100">
    <Form :showDefaultActions="false">
      <!-- <template #configs="slotProps">
        <div class="flex flex-wrap gap-3" v-bind="slotProps">
          <div class="flex-item img-item w-[calc(50%-8px)]" v-for="(i,s) in 5" :key="s">
            <AnalysisChartCard class="w-100 mb-20 p-relative card-no-title" title="">
            {{ i }}
            </AnalysisChartCard>
          </div>
        </div>
      </template> -->
    </Form>
    <div class="my-10 title">
      <div class="d-in-block w-50">
      {{ $t('page.loanManage.loanConfig') }}
      </div>
      <div class="text-right d-in-block w-50" v-if="modelType == 'add'">
        <Tag color="success" class="pointer" @click="setConfigs">{{ $t('page.common.add') + $t('page.loanManage.loanConfig') }}</Tag>
      </div>
    </div>
    <div class="flex flex-wrap gap-3" v-bind="slotProps">
      <div class="flex-item img-item w-[calc(50%-8px)]" v-for="(item,i) in configsData" :key="i">
        <AnalysisChartCard :class="modelType == 'add' ? 'w-100 mb-20 p-relative': 'w-100 mb-20 p-relative card-no-title'" title="">
          <div class="text-right close-btn"  v-if="modelType == 'add'">
            <CloseCircleOutlined @click="delConfigs(i)"/>
          </div>
          <div class="w-100" v-for="s in 3" :key="s">
            <div class="flex w-100 mb-10">
              <div class="label-style">{{ s == 1 ? $t('page.loanConfig.name') : s == 2 ? $t('page.loanConfig.type') : $t('page.loanConfig.value')  }}</div>
              <div class="input-style">
                <div class="w-100" v-if="s == 1" >
                  <Input v-model:value="item.name" />
                </div>
                <div class="w-100" v-else-if="s == 2">
                  <Input v-model:value="item.type" />
                </div>
                <div class="w-100" v-else>
                  <Input v-model:value="item.value" />
                </div>
              </div>
            </div>
          </div>
        </AnalysisChartCard>
      </div>
    </div>
    <div class="mt-10 text-right btn-style">
      <Button type="primary" @click="onSubmit">{{ $t('page.common.save') }}</Button>
    </div>
  </div>
</template>
<style lang="less" scoped>
:deep(.items-center){
  align-items: baseline !important;
}
:deep(.card-no-title .flex) {
  padding-bottom: 0px !important;
}
.title{
  padding-bottom: 5px;
  border-bottom: 1px solid #36363a;
  font-size: 14px;
}
.label-style{
  width: 15%;
  font-size: 12px;
  line-height: 34px;
}
.input-style{
  width: 85%;
}
.btn-style{
  padding-top: 20px;
  border-top: 1px solid #36363a;
}
.close-btn{
  position: absolute;
  top: 10px;
  right: 20px;
  cursor: pointer;
}
</style>
