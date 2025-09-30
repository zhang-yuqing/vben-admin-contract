<script lang="ts" setup>
import { ref,onMounted,h } from "vue";
import { Input, message,Button,Select,Tag,Tabs, Upload,Table,Image } from "ant-design-vue";
import { CloseCircleOutlined,PlusOutlined,LeftSquareOutlined,RightSquareOutlined } from '@ant-design/icons-vue';
//头像
import type { UploadChangeParam, UploadProps } from 'ant-design-vue';

import { $t } from '#/locales';

import { useVbenForm, z  } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { handleIsCode,ObjectArrConversion } from '#/common'
import { getRoleList,setUserInfo,viewUserInfo,editUserInfos } from '#/api'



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
      fieldName: 'userName',
      // 界面显示的label
      label: $t('page.userManage.modelUserName'),
      // rules: 'required',
      rules: z.string().min(8, { message: $t('page.userManage.userNameRules')}),
    },
    {
      component: 'InputPassword',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'password',
      label:  $t('page.userManage.modelPwd'),
      // rules: 'required',
    },
    {
      component: 'InputPassword',
      // componentProps: {
      //   placeholder: '请输入',
      // },
      fieldName: 'passwordNew',
      label:  $t('page.userManage.modelPwds'),
      componentProps:{
        placeholder: $t('page.common.placeholder'),
        // onChange: ({target:{value}}) => {
        //    console.log(value)
        // },
      }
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
              .refine(val => !!val, $t('page.common.placeholderEmail'))
              .refine(val => z.string().email().safeParse(val).success, 
                   $t('page.userManage.emailRules'));
          }
          return null;
        },
        triggerFields: ['verifyType']
      },
      rules: z.string()
        .email($t('page.userManage.emailRules'))
        .or(z.literal(''))
        .optional()
    },
    {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Input',
      // 对应组件的参数
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      class: 'tags-style',
      // 字段名
      fieldName: 'tagsInfo',
      // 界面显示的label
      label: $t('page.userManage.modelLabel'),
      // rules: 'required',
    },
    {
      component: 'RadioGroup',
      componentProps: {
        options: [
          {
            label: $t('page.status.success'),
            value: 1,
          },
          {
            label: $t('page.status.disabled'),
            value: 2,
          },
        ],
      },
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
        placeholder: $t('page.common.placeholder'),
      },
      class: 'tags-style',
      // 字段名
      fieldName: 'userImg',
      // 界面显示的label
      label: $t('page.userManage.modelUserImg'),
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
      fieldName: 'userRole',
      // 界面显示的label
      label: '',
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

//头像处理
const imageUrl = ref(import.meta.env.VITE_FILE_API_URL)
const uploadFileUrl = ref(import.meta.env.VITE_UPLOAD_FILE_API_URL)
const loading = ref<boolean>(false);

const token = ref('')
token.value = localStorage.getItem("token")
token.value = JSON.parse(token.value).accessToken
const requestHeaders = ref({
  "ithings-token": token.value,
  "ithings-user-role": 1,
})
function getBase64(img: Blob, callback: (base64Url: string) => void) {
  const reader = new FileReader();
  reader.addEventListener('load', () => callback(reader.result as string));
  reader.readAsDataURL(img);
}
const fileInfo = ref({filePath:null,fileUri:null})
const userImage = ref(null)

const beforeUpload = (file: UploadProps['fileList'][number]) => {
  // const isJpgOrPng = file.type === 'image/jpeg' || file.type === 'image/png';
  // if (!isJpgOrPng) {
  //   message.error('You can only upload JPG file!');
  // }
  // const isLt2M = file.size / 1024 / 1024 < 2;
  // if (!isLt2M) {
  //   message.error('Image must smaller than 2MB!');
  // }
  // return isJpgOrPng && isLt2M;
};
const handleChange = (info: UploadChangeParam) => {
  if (info.file.status === 'uploading') {
    loading.value = true;
    return;
  }
  if (info.file.status === 'done') {
    let res = info.file.response;
    if(handleIsCode(res.code)){
      // console.log(res.data)
      fileInfo.value = res.data;
      userImage.value = imageUrl.value + res.data.fileUri
      // userInfo.value.info.headImg = imageUrl.value + res.data.fileUri;
      // fromInfo.value.headImg = res.data.filePath;
      // isBtnDisabled.value = false
      // localStorage.setItem("userInfo",JSON.stringify(userInfo.value))
      return
    }
    message.error(res.data.msg);
  }
  if (info.file.status === 'error') {
    loading.value = false;
    message.error('upload error');
  }
};

//选择用户角色信息
//表格
const tableFrom = ref({
  "page":{"page":1,"size":150000},"name":""
})
const columns = ref([
    { key: 'id', dataIndex: 'name', title: $t('page.userManage.modelRoleName')},
    { key: 'id', dataIndex: 'desc', title: $t('page.userManage.modelRoleDesc')},
  ])
//可选择
const choosableCount = ref(0)
const choosableTable = ref([])

const getList = async () => {
  const { code,data,msg } = await getRoleList(tableFrom.value)
  if(!handleIsCode(code)){
    message.error(msg)
    return;
  }
  choosableTable.value = data.list;
  choosableCount.value = data.total;
  return data
}

//已选择
const selectedCount = ref(0)
const selectedData = ref([])
const selectedTable = ref([])
const rowSelection = {
  onChange: (selectedRowKeys, selectedRows) => {
    selectedTable.value = selectedRows;
    console.log(`selectedRowKeys: ${selectedRowKeys}`, 'selectedRows: ', selectedRows);
  },
  // getCheckboxProps: (record) => ({
  //   disabled: record.name === 'Disabled User', // Column configuration not to be checked
  //   name: record.name,
  // }),
};

const delSelectedEvent = () => {
  const map = new Map();
  choosableTable.value = choosableTable.value.concat(selectedTable.value); 
  choosableTable.value = choosableTable.value.filter(v => !map.has(v.id) && map.set(v.id, v));
  selectedData.value = selectedData.value.filter((v) => selectedTable.value.every((val) => val.id !== v.id));
  choosableCount.value = choosableTable.value.length;
  // selectedCount.value = choosableCount.value - selectedCount.value;
  selectedCount.value = selectedData.value.length;
  selectedTable.value = [];
  selectedTable.value.length = 0;
}

const addSelectedEvent = () => {
  choosableTable.value = choosableTable.value.filter((v) => selectedTable.value.every((val) => val.id !== v.id));
  selectedData.value = selectedData.value.concat(selectedTable.value);
  selectedCount.value = selectedData.value.length;
  choosableCount.value = choosableTable.value.length;
  selectedTable.value = [];
  selectedTable.value.length = 0;
}

//表单重新赋值 
const showDefaultBtn = ref(true)
const isOperation = ref("add");
const userID = ref(null)
const setInfoEvent = async (type,obj) => {
  isOperation.value = type
  userID.value = obj.userID;
  obj.passwordNew = obj.password;
  console.log(type)
  resetForm();
  updateSchema([
    {
      fieldName: 'password',
      formItemClass: 'hidden' // 或空字符串取消隐藏
    },
    {
      fieldName: 'passwordNew',
      formItemClass: 'hidden' // 或空字符串取消隐藏
    }
  ])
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
  userImage.value = imageUrl.value + data.headImg
  selectedData.value = [];
  // selectedTable.value = data.roles
  // choosableCount.value = 0;
  selectedCount.value = 0;
  // choosableTable.value = [];
  selectedCount.value = data.roles.length;
  choosableCount.value = choosableCount.value - selectedCount.value;
  selectedData.value = selectedData.value.concat(data.roles) 
  choosableTable.value = choosableTable.value.filter((v) => selectedData.value.every((val) => val.id !== v.id));
  // console.log(data)
  setValues(data)
  
  labelList.value = ObjectArrConversion(data.env);
}

//提交信息
async function onSubmit(values: Record<string, any>) {
  const result = labelList.value.reduce((acc, item) => {
    // 以key作为属性名，value作为属性值
    acc[item.key] = item.value;
    return acc;
  }, {}); // 初始值为空对象
  tags.value = result;
  values.tags = result;
  values.status = Number(values.status);
  values.isUpdateHeadImg = true;
  values.headImg = fileInfo.value.filePath;
  let roleIDs =  [...new Set(selectedData.value.map(item => item.id))];
  let params = {
    info:values,
    roleIDs:roleIDs
  }
  userID.value == null ? params : (params = values,params.userID = userID.value)
  const { code,data,msg } =  isOperation.value == "add" ? await setUserInfo(params) : await editUserInfos(params);
  if(!handleIsCode(code)){
    message.error(msg);
    return
  }
  message.success(msg);
  fileInfo.value = {filePath:null,fileUri:null}
  userImage.value = null;
  emit("refreshList");
  await getList();
  selectedCount.value = 0;
  selectedData.value = [];
  selectedTable.value = [];
  console.log("提交参数",params)
  // message.success({
  //   content: `form values: ${JSON.stringify(values)}`,
  // });
}

defineExpose({
  setInfoEvent,
})

onMounted( async () => {
  await getList()
})
</script>


<template>
  <Form :showDefaultActions="showDefaultBtn">
    <template #tagsInfo="slotProps">
      <div class="w-100">
        <Tag color="cyan" class="" style="display:contents" v-bind="slotProps" @click="addLabel">{{ $t('page.userManage.modelAddLabel') }}</Tag>
        <div class="flex mt-10" v-for="(item,i) in labelList" :key="i">
           <Input class="mr-10" v-model:value="item.key" :placeholder="$t('page.userManage.modelLabelKey')"/>
           <Input class="mr-10" v-model:value="item.value" :placeholder="$t('page.userManage.modelLabelVal')"/>
           <CloseCircleOutlined @click="delLabel(i)"/>
        </div> 
      </div>
    </template>
    <template #userImg="slotProps">
      <div class="w-100" v-bind="slotProps">
        <Upload 
          v-model:file-list="fileList"
          name="file"
          :headers="requestHeaders"
          :show-upload-list="false"
          :action="uploadFileUrl"
          :before-upload="beforeUpload"
          @change="handleChange"> 
            <div v-if="!userImage" type="primary" class="img-style">
              <div class="text-center icon-style">
                <PlusOutlined />
              </div>
              {{ $t('page.userManage.modelUpImg') }}
            </div>
            <div v-else>
               <Image class="user-imgs" style="width: 100px;height:100px;border-radius:50%" :src="userImage || 'https://unpkg.com/@vbenjs/static-source@0.1.7/source/avatar-v1.webp'"/>
            </div>
        </Upload>
      </div>
    </template>
    <template #userRole="slotProps">
      <div class="w-100" v-bind="slotProps">
        <div class="flex">
          <div class="card-con">
            <div class="table-title">
              {{ choosableCount + $t('page.userManage.modelText') }}
            </div> 
            <Table :row-selection="rowSelection" :pagination="false" :scroll="{ y: 500 }" :rowKey="(record => record.id)" :columns="columns" :data-source="choosableTable"></Table>
          </div>
          <div class="directive text-center">
            <div class="mb-10 pointer" @click="delSelectedEvent"><LeftSquareOutlined /></div>
            <div class="mt-10 pointer" @click="addSelectedEvent"><RightSquareOutlined /></div>
          </div>
          <div class="card-con">
            <div class="table-title">
              {{ selectedCount + $t('page.userManage.modelSelectText') }}
            </div> 
           <Table :row-selection="rowSelection" :pagination="false" :scroll="{ y: 500 }" :rowKey="(record => record.id)" :columns="columns" :data-source="selectedData"></Table>
          </div>
        </div>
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
