<script lang="ts" setup>
import { ref,onMounted,h } from "vue";
import { Input, message,Button,Select,Tag,Tabs, Upload,Table,Image } from "ant-design-vue";
import { CloseCircleOutlined,PlusOutlined,LeftSquareOutlined,RightSquareOutlined } from '@ant-design/icons-vue';
//头像
import type { UploadChangeParam, UploadProps } from 'ant-design-vue';
import { handleTimestamp,handleIsCode,ObjectArrConversion } from '#/common'

import { $t } from '#/locales';

import { useVbenForm, z  } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { getUserRoleList,setUserInfo,viewUserInfo } from '#/api'


const emit = defineEmits<{ select: [string] }>();

const selectType = (type) => {
  if(type == "wechat"){
    message.error($t('page.common.noDeveloped'))
    return;
  }
    emit('handleModelEvent',type)
}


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
  // handleSubmit: onSubmit,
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
      fieldName: 'userName',
      // 界面显示的label
      label: $t('page.userManage.modelUserName'),
      // rules: 'required',
      rules: z.string().min(8, { message: $t('page.userManage.userNameRules') }),
    },
    {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Input',
      // 对应组件的参数
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      // 字段名
      fieldName: 'nickName',
      // 界面显示的label
      label: $t('page.userManage.modelNickname'),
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
      fieldName: 'phone',
      // 界面显示的label
      label: $t('page.userManage.modelPhone'),
      // rules: 'required',
      // rules: z.string().min(11, { message: '请输入有效的手机号码' }),
    },
    {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Input',
      // 对应组件的参数
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      // 字段名
      fieldName: 'email',
      // 界面显示的label
      label: $t('page.userManage.modelEmail'),
      // rules: 'required',
      dependencies: {
        rules(values) {
          if (values.verifyType === '2') {
            return z.string()
              .nullish()
              .refine(val => !!val,  $t('page.common.placeholderEmail'))
              .refine(val => z.string().email().safeParse(val).success, 
                     $t('page.userManage.emailRules'));
          }
          return null;
        },
        triggerFields: ['verifyType']
      },
      rules: z.string()
        .email( $t('page.userManage.emailRules'))
        .or(z.literal(''))
        .optional()
    },
    {
      component: 'RadioGroup',
      // componentProps: {
      //   options: [
      //     {
      //       label: $t('page.status.success'),
      //       value: 1,
      //     },
      //     {
      //       label: $t('page.status.disabled'),
      //       value: 2,
      //     },
      //   ],
      // },
      defaultValue: 1,
      fieldName: 'status',
      label:  $t('page.userManage.modelStatus'),
      // rules: 'selectRequired',
    },
    {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Input',
      // 对应组件的参数
      componentProps: {
        placeholder:  $t('page.common.placeholder'),
      },
      class: 'user-style',
      // 字段名
      fieldName: 'device',
      // 界面显示的label
      label:  $t('page.userManage.device'),
      // rules: 'required',
    },
    {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Input',
      // 对应组件的参数
      componentProps: {
        placeholder:  $t('page.common.placeholder'),
      },
      class: 'user-style',
      // 字段名
      fieldName: 'department',
      // 界面显示的label
      label:  $t('page.userManage.department'),
      // rules: 'required',
    },
    {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Input',
      // 对应组件的参数
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      class: 'user-style',
      // 字段名
      fieldName: 'allRole',
      // 界面显示的label
      label:  $t('page.userManage.allRole'),
      // rules: 'required',
    },
    {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Input',
      // 对应组件的参数
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      class: 'user-style',
      // 字段名
      fieldName: 'createdTime',
      // 界面显示的label
      label:  $t('page.common.createTime'),
      // rules: 'required',
    },
  ],
  wrapperClass: 'grid-cols-1',
});


//标签处理
const labelList = ref([])
const tags = ref({})

const addLabel = () => {
  labelList.value.push({key:"",value:""})
}

const delLabel = (val) => {
  labelList.value = labelList.value.filter((item,i) => i !== val)
}

//表单重新赋值 
const userDetailInfo = ref({
  status:0,
  deviceCount:0,
  createdTime:"",
})
const showDefaultBtn = ref(false)

const deptIDs = ref([])
const roles = ref([])
//获取用户信息
const setInfoEvent = async (type,obj) => {
  resetForm();
  await getRole(obj.userID)
  const { code,data,msg } = await viewUserInfo({
    "userID": obj.userID,
    "withRoles": true,
    "withTenant": true,
    "withDepts": true
  })
  if(!handleIsCode(code)){
    message.error(msg);
    return;
  }
  setValues(data)
  userDetailInfo.value = data;
  
  labelList.value = ObjectArrConversion(data.env);
}

//获取用户角色
const getRole = async (id) => {
  const { code,data,msg } = await getUserRoleList({"userID":id})
  if(!handleIsCode(code)){
    message.error(msg)
    return;
  }
  roles.value = data.list;
  console.log(userDetailInfo.value)
}

defineExpose({
  setInfoEvent,
})

</script>


<template>
  <Form :showDefaultActions="showDefaultBtn">
    <template #status="slotProps">
      <div class="w-100" v-bind="slotProps">
        <Tag :color="userDetailInfo.status == 1 ? 'success' : 'error' ">{{ userDetailInfo.status == 1 ? $t('page.status.success') : $t('page.status.disabled') }}</Tag>
      </div>
    </template>
    <template #device="slotProps">
      <div class="w-100" v-bind="slotProps">
        <Tag color="processing">{{ userDetailInfo.deviceCount || 0 }} {{ $t('page.common.a') }}</Tag>
      </div>
    </template>
    <template #department="slotProps">
      <div class="w-100" v-bind="slotProps">
        <div class="" v-if="deptIDs.length == 0">
          <Tag color="default">{{ $t('page.common.notText') }}</Tag>
        </div>
        <div v-else>
          <Tag v-for="(item,i) in deptIDs" :key="i" color="gold" class=" mr-10">{{ item }}</Tag>
        </div>
      </div>
    </template>
    <template #allRole="slotProps">
      <div class="w-100" v-bind="slotProps">
        <div class="" v-if="roles.length == 0">
          <Tag color="default">{{ $t('page.common.notText') }}</Tag>
        </div>
        <div v-else>
          <Tag v-for="(item,i) in roles" :key="i" color="lime" class=" mr-10">{{ item.name }}</Tag>
        </div>
      </div>
    </template>
    <template #createdTime="slotProps">
      <div class="w-100" v-bind="slotProps">
        {{ handleTimestamp(userDetailInfo.createdTime) }}
      </div>
    </template>
  </Form>
</template>
<style lang="less" scoped>

.table-title{
  font-size: 14px;
  padding: 5px 0 10px 0;
}
:deep(.items-center){
  align-items: baseline !important;
}
:deep(.tags-style .items-center){
  align-items: baseline !important;
}
.card-con{
  width: 47%;
  padding: 5px;
  border: 1px solid #eee;
  border-radius: 10px;
}
.pointer:hover{
  color: #008dff;
}
.directive{
  width: 6%;
  padding-top: 15%;
}
.img-style{
  height: 100px;
  width: 100px;
  border: 1px dashed #eee;
  border-radius: 5px;
  background-color: rgba(238, 238, 238, 0.1);
  text-align: center;
  // line-height: 100px;
  font-size: 12px;
  align-items: baseline !important;
  padding-top: 30px;
  display: block;
}
.user-imgs{
  width: 100px !important;
  height: 100px !important;
}
.icon-style{
  display: block;
  align-items: center;
  // margin-top: 30px;
  font-size: 16px;
}
</style>
<style>
:deep(.items-center){
  align-items: baseline !important; 
}

</style>
