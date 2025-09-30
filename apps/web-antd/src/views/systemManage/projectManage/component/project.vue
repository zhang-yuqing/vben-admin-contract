<script lang="ts" setup>
import { ref,onMounted,h } from "vue";
import { Input, message,Button,Select,Tag,Tabs, Upload,Table,Image, } from "ant-design-vue";
import { CloseCircleOutlined,PlusOutlined,LeftSquareOutlined,RightSquareOutlined } from '@ant-design/icons-vue';
import { $t } from '#/locales';
import type { UploadChangeParam, UploadProps } from 'ant-design-vue';
import { handleIsCode } from '#/common'

import { useVbenForm, z  } from '#/adapter/form';
import { getUserList,setProjectInfo } from '#/api'

const emit = defineEmits<{ select: [string] }>();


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
      fieldName: 'projectName',
      // 界面显示的label
      label: $t('page.projectManage.name'),
      // rules: 'required',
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
      fieldName: 'soltImg',
      // 界面显示的label
      label: $t('page.projectManage.img'),
      // rules: 'required',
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
      fieldName: 'administrator',
      // 界面显示的label
      label: $t('page.projectManage.administrator'),
      // rules: 'required',
    },
    {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Textarea',
      // 对应组件的参数
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      class: 'tags-style',
      // 字段名
      fieldName: 'desc',
      // 界面显示的label
      label: $t('page.projectManage.desc'),
      // rules: 'required',
    },
  ],
  wrapperClass: 'grid-cols-1',
});


//图片处理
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

//获取用户列表
const adminUserID = ref(null)
const userList = ref([])
const getUser = async () => {
  const { code,data,msg } = await getUserList();
  if(!handleIsCode(code)){
    message.error(msg);
    return
  }
  userList.value.length = 0;
  data.list?.forEach(item => {
    userList.value.push({value: item.userID,name:item.userName,label:item.userName})
  })
}

//提交
async function onSubmit(values) {
  const params = {
    isUpdateProjectImg: true,
    adminUserID:adminUserID.value,
    projectImg:fileInfo.value.fileUri,
    ...values
  }
  console.log(params)
  const { code,data,msg } = await setProjectInfo(params);
  if(!handleIsCode(code)){
    message.error(msg);
    return
  }
  message.success(msg)
  emit('handleModelEvent')
}
onMounted(() => {
  getUser();
})

</script>


<template>
    <Form>
      <template #administrator="slotProps">
        <div class="w-100" v-bind="slotProps">
          <Select class="w-100" :placeholder="$t('page.common.selectPlaceholder')" v-model:value="adminUserID" show-search allowClear :options="userList">
          </Select>
        </div>
      </template>
      <template #soltImg="slotProps">
        <div class="w-100" v-bind="slotProps">
          <Upload 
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
                {{ $t('page.common.upload') }}
              </div>
              <div v-else>
                <Image class="user-imgs" style="width: 100px;height:100px;border-radius:50%" :src="userImage || 'https://unpkg.com/@vbenjs/static-source@0.1.7/source/avatar-v1.webp'"/>
              </div>
          </Upload>
        </div>
      </template>
    </Form>
</template>
<style lang="less" scoped>
:deep(.items-center){
  align-items: self-start !important; 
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
