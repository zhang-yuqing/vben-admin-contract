<script lang="ts" setup>
import { ref,onMounted,h,defineProps,watchEffect,watch,nextTick,defineExpose,reactive } from "vue";
import { Input, message,Button,Select,Tag,Tabs, Upload,Table,Image,Switch,Alert,Textarea,DatePicker,Spin } from "ant-design-vue";
import { CloseCircleOutlined,PlusOutlined,LeftSquareOutlined,RightSquareOutlined,ExclamationCircleOutlined,MinusSquareOutlined } from '@ant-design/icons-vue';
import { $t } from '#/locales';

import type { UploadChangeParam, UploadProps } from 'ant-design-vue';
import { useVbenForm, z  } from '#/adapter/form';
import download from "downloadjs";
import { getUserApplicationContractList ,uploadH5ContractManagementFile,setH5ContractManagementInfo } from '#/api'
import { handleIsCode,convertProxyToFile,debounceFunc,handleDateYYDDMM ,handleFileName,isImageByExtension,downloadFile} from '#/common'
import { useVbenModal, VbenButton, useVbenDrawer,AnalysisChartCard } from '@vben/common-ui'; 
const emit = defineEmits<{ select: [string] }>();
import dayjs from 'dayjs';
const [Modal, modalApi] = useVbenModal();

const viewFile = reactive(import.meta.env.VITE_FILE_API_URL);
const tempId = ref(null)
const [Form,{resetForm,setFieldValue,setValues,updateSchema,getValues}] = useVbenForm({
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
      component: 'Input',
      componentProps: {
        placeholder: $t('page.contractManage.amount'),
      },
      fieldName: 'borrowingAmount',
      label: $t('page.contractManage.amount'),
      rules: z.string().min(1, { message:  $t('page.contractManage.amount')}),
    },  
    {
      component: 'DatePicker',
      defaultValue: undefined,
      fieldName: 'loanDate',
      label: $t('page.contractGeneration.loanDate'),
      rules: 'selectRequired',
    },
    // {
    //   component: 'InputNumber',
    //   fieldName: 'repaymentInfo',
    //   label: $t('page.contractGeneration.repaymentInfo'),
    //   rules: 'selectRequired',
    // },
    {
      component: 'InputNumber',
      fieldName: 'installmentCount',
      label: $t('page.contractGeneration.periods'),
      rules: 'selectRequired',
    },
    {
      component: 'Select',
      componentProps: {
        allowClear: true,
        filterOption: true,
        options: [
          {
            label: $t('page.contractGeneration.day'),
            value: "day"
          },
          {
            label: $t('page.contractGeneration.week'),
            value: "week"
          },
          {
            label: $t('page.contractGeneration.month'),
            value: "month"
          },
        ],
      },
      // 字段名
      fieldName: 'installmentType',
      label: $t('page.contractGeneration.periodsType'),
      rules: 'selectRequired',
    },
    {
      component: 'DatePicker',
      defaultValue: undefined,
      fieldName: 'repaymentDueDate',
      label: $t('page.contractGeneration.repaymentDueDate'),
      rules: 'selectRequired',
    },
    {
      component: 'Select',
      componentProps: {
        allowClear: true,
        filterOption: true,
        options: [],
        onChange: (value) => {
          tempId.value = value;
          modalApi.open();
        },
      },
      // 字段名
      fieldName: 'templateId',
      label: $t('page.contractGeneration.temp'),
      rules: 'selectRequired',
    },
    {
      component: 'Select',
      componentProps: {
        placeholder: $t('page.contractManage.upload'),
      },
      fieldName: 'template',
      label: $t('page.contractManage.upload'),
    },
  ]
})

//获取合同模版列表
const tempArr = ref([])
const getTempList = async() => {
  let params = {
    page:1,
    pageSize: 99999999
  }
  const { code,data,msg } = await getUserApplicationContractList(params);
  if(!handleIsCode(code)){
    message.error(msg)
    return
  } 
  let list = data.list || [];
  tempArr.value = list;
  list = list?.map(item => {
     return {
        label: item.title,
        value: item.id
      }
  })
  updateSchema([
    {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Select',
      componentProps: {
        allowClear: true,
        filterOption: true,
        options: list,
        onChange: (value) => {
          tempId.value = value;
          modalApi.open();
        },
      },
      // 字段名
      fieldName: 'templateId',
      // 界面显示的label
      label: $t('page.contractGeneration.temp'),
      rules: 'selectRequired',
    },
  ])
}
//上传附件处理
const viewFileUrl = ref(import.meta.env.VITE_FILE_API_URL)
const imgloading = ref(false);

const loading = ref<boolean>(false);

const token = ref('')
token.value = localStorage.getItem("token")
token.value = JSON.parse(token.value).accessToken
const requestHeaders = ref({
  "ithings-token": token.value,
  "ithings-user-role": 1,
})
const fileInfo = ref({filePath:null,fileUri:null,convertedImageUrls:null})

const fileList = ref([]);
const isFileFormat = ref(false)
const beforeUpload = (file: UploadProps['fileList'][number]) => {
  isFileFormat.value = true;
  return true; 
};

const uploadFileFunc = (info: UploadChangeParam) => {
  debounceFunc(handleChange(info),1000)
}
const fileText = ref( $t('page.contractManage.upload') )
const handleChange = async (info: UploadChangeParam) => {
  if(info.file.status !== 'done'){return}
  // console.log(fileList.value)
  if(!isFileFormat.value) {
    fileList.value.length = 0;
    return
  };
  const file = convertProxyToFile(fileList.value[0])
  // fileInfos.value = file;
  // 1. 构造 FormData
  if(!fileList.value[0]) return;
  const formData = new FormData();
  formData.append('file', file); // 追加文件
  formData.append('type', "contract");
  console.log(formData)
  imgloading.value = true;
  const { code,data,msg } = await uploadH5ContractManagementFile(formData);
  if(!handleIsCode(code)){
    imgloading.value = false;
    message.error(msg)
    return 
  }
  imgloading.value = false;
  fileInfo.value = data;
  let fileArr = data.filePath.split("/");
  fileText.value = fileArr[fileArr.length - 1]
};
const detailInfo = ref({detailInfo:""})

async function onSubmit(values) {
  // values.name = detailInfo.value.name;
  if(!fileInfo.value.fileUri){
    message.error($t('page.contractManage.contractFileMsg'))
    return
  }
  values.borrowingAmount = Number(values.borrowingAmount)
  values.loanDate = handleDateYYDDMM(values.loanDate, 'YYYY-MM-DD');
  values.repaymentDueDate = handleDateYYDDMM(values.repaymentDueDate, 'YYYY-MM-DD')
  let params = {
    ...values,
    originalContractUrl: fileInfo.value.fileUri,
    originalContractImageUrls: fileInfo.value.convertedImageUrls
  }
  console.log(params)
  const {code,msg} = await setH5ContractManagementInfo(params)
  if(!handleIsCode(code)){
    message.error(msg);
    return;
  }
  message.success(msg);
  resetForm();
  fileText.value = $t('page.contractManage.upload')
  fileInfo.value = { filePath:null,fileUri:null,convertedImageUrls:null }
  modalApi.close();
  emit('handleModelEvent')
}

const setInfoFunc = (type,obj) => {
  // detailInfo.value = obj
  console.log(obj)
  setValues(obj)
}
const customRequest = (file: any) => {
  setTimeout(() => {
    file.onSuccess();
  }, 1000);
}

defineExpose({
  setInfoFunc
})
//模版下载
const downFile = (val) => {
  let info = tempArr.value?.filter(item => item.id == tempId.value)
  console.log(info[0])
  if(!info)return;
  // download(info[0]?.fileUrl);
  downloadFile(info[0]?.fileUrl,handleFileName(info[0]?.fileUrl));
  modalApi.close();
}
onMounted(() => {
  getTempList();
})


//还款数据
const repaymentData = ref([])

//新增还款期数
const addRepayment = () => {
  repaymentData.value.push({period:"",date: null})
}

//删除还款期数
const delRepayment = (val) => {
  repaymentData.value = repaymentData.value?.filter((item,i) => { return i !== val })
}

</script>

<template>
  <div class="w-100">
    <Spin :spinning="imgloading">
      <div class="view-file" >
        <Form :showDefaultActions="true">
          <!-- <template #repaymentInfo="slotProps">
            <div class="" v-bind="slotProps">
              <div class="common-flex-con">
                <div class="common-flex-con-item p-relative" v-for="(item,i) in repaymentData" :key="i">
                  <div class="common-flex-con-item-close">
                    <CloseCircleOutlined class="pointer" @click="delRepayment(i)"/>
                  </div>
                  <div class="mb-10">
                    <Input v-model:value="item.period" :placeholder="$t('page.contractGeneration.periods')"/>
                  </div>
                  <div class="w-100">
                    <DatePicker class="w-100" v-model:value="item.date"/>
                  </div>
                </div>
              </div>
              <div :class="repaymentData.length == 0 ? '' : 'mt-20'">
                <Tag :bordered="false" color="green" class="pointer" @click="addRepayment">
                  <PlusOutlined /> {{ $t('page.common.add') + $t('page.contractGeneration.periods')}}
                </Tag>
              </div>
            </div>
          </template> -->
          <template #template="slotProps">
            <div class="" v-bind="slotProps">
                <Upload 
                  name="file"
                  v-model:fileList="fileList"
                  :headers="requestHeaders"
                  :show-upload-list="false"
                  :action="false"
                  :before-upload="beforeUpload"
                  :customRequest="customRequest"
                  @change="uploadFileFunc"> 
                  <Button type="primary" ghost size="small">{{ fileText }}</Button>
                </Upload>
            </div>
          </template>
        </Form>
      </div> 
    </Spin>
     <Modal class="w-[600px]" :footer="false" :title="$t('page.contractManage.tempDown')">
      <div>
          <div class="tip-style">
            {{ $t('page.contractManage.tempDown') + $t('page.contractGeneration.tip') }} : 
          </div> 
           <div class="tip-text-style">
            {{ $t('page.contractGeneration.tipText') }}
          </div> 
          <div class="text-right mt-20">
            <Button type="primary" class="ml-20" @click="downFile">
              {{ $t('page.common.confirm') }}
            </Button>  
          </div>  
        </div>
     </Modal>
  </div>
</template>
<style lang="less" scoped>
.img-info{
  padding: 20px;
  border: 1px solid #36363a;
  margin-right: 10px;
  border-radius: 10px;
}
.info-title{
  padding-bottom: 10px;
  font-size: 14px;
}
.tip-style{
  padding: 20px 40px 0 20px;
  font-size: 14px;
  color: red;
}
.tip-text-style{
  font-size: 14px;
  padding: 10px 20px;
  text-indent: 2em;
  color: red;
}
:deep(.items-center){
  align-items: normal !important;  
}
</style>
