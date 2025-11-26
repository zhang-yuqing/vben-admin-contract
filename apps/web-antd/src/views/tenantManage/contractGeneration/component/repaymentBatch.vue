<script lang="ts" setup>
import { ref,onMounted,h,defineProps,watchEffect,watch,nextTick,defineExpose,reactive } from "vue";
import { Input, message,Button,Select,Tag,Tabs, Upload,Table,Image,Switch,Alert,Popconfirm,InputNumber,DatePicker,Dropdown,Menu,MenuItem,
  Descriptions,DescriptionsItem,Spin
 } from "ant-design-vue";
import { $t } from '#/locales';
import { CloseCircleOutlined,PlusOutlined,LeftSquareOutlined,RightSquareOutlined,ExclamationCircleOutlined,MinusSquareOutlined } from '@ant-design/icons-vue';
import { useVbenForm, z  } from '#/adapter/form';

import { useVbenModal, VbenButton, useVbenDrawer } from '@vben/common-ui';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { exportJson,convertProxyToFile,handleIsCode,startsWithPagesPrefix,handleFileName,handleDateYYDDMM,
startsWithSlash,isValidString,debounceFunc,isImageByExtension } from '#/common'

import { getH5ContractBatchList,setH5ContractBatchInstallmentRepaymentCertificate,uploadH5ContractManagementFile } from '#/api'
import dayjs from 'dayjs';
import type { UploadChangeParam, UploadProps } from 'ant-design-vue';
const viewFile = reactive(import.meta.env.VITE_FILE_API_URL);
const [Modal, modalApi] = useVbenModal();

const emit = defineEmits<{ select: [string] }>();

const fromInfo = ref({
  page: 1,
  pageSize: 20,
  contractH5Id: "",
  installmentNo:"",
  installmentSequence:"",
  status: "",
})
//搜索表单
const [SearchForm,{resetForm,setValues}] = useVbenForm({
  // 默认展开
  collapsed: false,
  // 所有表单项共用，可单独在表单内覆盖
  commonConfig: {
    // 所有表单项
    componentProps: {
      class: 'w-full',
    },
  },
  // 提交函数
  handleSubmit: onSubmit,
  handleReset: onReset,
  // 垂直布局，label和input在不同行，值为vertical
  // 水平布局，label和input在同一行
  layout: 'horizontal',
  schema: [
    {
      component: 'Input',
      componentProps: {
        placeholder:  $t('page.common.placeholder'),
      },
      fieldName: 'installmentSequence',
      labelWidth: 120,
      label: $t('page.contractGeneration.installmentSequence'),
    }, 
    {
      component: 'Select',
      componentProps: {
        allowClear: true,
        filterOption: true,
        options: [
          // {
          //   label: $t('page.contractGeneration.status'),
          //   value: -1,
          // },
          {
            label: $t('page.contractGeneration.batchStatus'),
            value: 0,
          },
          {
            label: $t('page.contractGeneration.batchStatus1'),
            value: 1,
          },
          {
            label: $t('page.contractGeneration.batchStatus2'),
            value: 2,
          },
          {
            label: $t('page.contractGeneration.batchStatus3'),
            value: 3,
          },
          // {
          //   label: $t('page.contractGeneration.batchStatus4'),
          //   value: 4,
          // },
        ],
      },
      // 字段名
      fieldName: 'status',
      label: $t('page.common.status'),
    },
  ],
  // 是否可展开
  showCollapseButton: false,
  submitButtonOptions: {
    content: $t('page.common.searchBtn'),
  },
  wrapperClass: 'grid-cols-3',
});
async function onSubmit(values) {
  let params = values
  fromInfo.value = Object.assign({},fromInfo.value,params)
  await tableApi.reload();
}
async function onReset() {
  resetForm();
  fromInfo.value = {
    page: 1,
    pageSize: 20,
    contractH5Id: detailInfo.value.id,
    installmentNo:detailInfo.value.no,
    installmentSequence:"",
    status: "",
  }
  await tableApi.reload();
}



//列表
const gridOptions = {
  columns: [
    { field: 'installmentSequence', title: $t('page.contractGeneration.installmentSequence'),slots: { default: 'installmentSequence' }},
    { field: 'installmentNo', title: $t('page.contractGeneration.installmentNo')},
    { field: 'installmentAmount', title: $t('page.contractGeneration.installmentAmount')},
    { field: 'actualAmount', title: $t('page.contractGeneration.actualAmount')},
    { field: 'totalInstallmentAmount', title: $t('page.contractGeneration.totalInstallmentAmount')},
    { field: 'totalServiceFee', title: $t('page.contractGeneration.totalServiceFee')},
    { field: 'plannedRepaymentDate', title: $t('page.contractGeneration.plannedRepaymentDate')},
    { field: 'actualRepaymentDate', title: $t('page.contractGeneration.actualRepaymentDate')},
    { field: 'status', title: $t('page.common.status'), slots: { default: 'status' },},
    {
      field: 'action',
      fixed: 'right',
      slots: { default: 'action' },
      title:$t('page.common.action'),
      width: 150,
    },
  ],
  pagerConfig: {},
  keepSource: true,
  proxyConfig: {
    ajax: {
      query: async ({ page }) => {
        fromInfo.value.page = page.currentPage
        fromInfo.value.pageSize = page.pageSize
        let params = fromInfo.value;
        return await getList(params)
      },
    },
  },
  rowConfig: {
    isHover: true,
  },
};
const tableArr = ref([])
const [Grid,tableApi] = useVbenVxeGrid({ gridOptions})
const getList = async(params) => {
  const { code,data,msg } = await getH5ContractBatchList(params);
  if(!handleIsCode(code)){
    message.error(msg)
    return
  } 
  data.items = data.list || [];
  // console.log(data)
  tableArr.value = []
  return data
}
const detailInfo = ref({id:null,no:null})
const setInfoFunc = (type,obj) => {
  
  detailInfo.value = obj
  fromInfo.value.contractH5Id = obj.id;
  fromInfo.value.installmentNo = obj.no
  console.log(obj)
  tableApi.reload();
}
const modelType = ref('view')
const modelInfo = ref({repaymentProofUrls: []})
const showModel = (type,obj) => {
  modelType.value = type;
  modelInfo.value = obj;
  modalApi.open();
}


//上传打款证明 
const token = ref('')
token.value = localStorage.getItem("token")
token.value = JSON.parse(token.value).accessToken
const requestHeaders = ref({
  "ithings-token": token.value,
  "ithings-user-role": 1,
})
const fileInfo = ref({filePath:null,fileUri:null,convertedImageUrls:null})

const fileList = ref([]);
const fileInfoArr = ref([]);
const isFileFormat = ref(false)
const beforeUpload = (file: UploadProps['fileList'][number]) => {
  isFileFormat.value = true;
  return true; 
};
const selectFunc = (info: UploadChangeParam) => {
  debounceFunc(handleChange(info),1000)
}
const customRequest = (file: any) => {
  setTimeout(() => {
    file.onSuccess();
  }, 1000);
}
const imgloading = ref(false);
const handleChange = async (info: UploadChangeParam) => {
  
  if(info.file.status !== 'done'){return}
  // return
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
  formData.append('type', "loanDisbursementCertificate");
  imgloading.value = true;
  const { code,data,msg } = await uploadH5ContractManagementFile(formData);
  if(!handleIsCode(code)){
    imgloading.value = false;
    message.error(msg)
    return 
  }
  imgloading.value = false;
  fileList.value.length = 0;
  fileInfoArr.value.push(data)
  fileInfo.value = data;
};

//删除文件
const delRepayment = (val) => {
  fileInfoArr.value = fileInfoArr.value?.filter((item,i) => { return i !== val })
}

//保存打款信息
const repaymentInfo = ref({
  remark: "",
  actualAmount: "",
  repaymentDate: undefined
})
const saveRemittance = async() => {
  let arr = fileInfoArr.value.map(item => item.fileUri);
  if(!repaymentInfo.value.actualAmount){
    message.error($t('page.contractGeneration.periodsAmount') + $t('page.common.isNullText'))
    return
  };
  if(!repaymentInfo.value.repaymentDate){
    message.error($t('page.common.selectPlaceholder') + $t('page.contractGeneration.repaymentDueDate'))
    return
  };
  if(arr.length == 0){
    message.error($t('page.common.upload') + $t('page.contractGeneration.repaymentCertificateUrl'))
    return;
  }
  // let status = 0;
  // switch(modelInfo.value.status){
  //   case 0:
  //     status = repaymentInfo.value.actualAmount < modelInfo.value.installmentAmount ? 4 : 1
  //   break;
  //   case 2:
  //     status = 3
  //   break;
  //   case 4:
  //     status = (repaymentInfo.value.actualAmount + modelInfo.value.actualAmount) < modelInfo.value.installmentAmount ? 4 : 1
  //   break
  // }
  let date = handleDateYYDDMM(repaymentInfo.value.repaymentDate);
  let parmes = {
    id: modelInfo.value.id,
    status: modelInfo.value.status == 0 ? 1 : 3,
    proofUrls: arr,
    ...repaymentInfo.value,
    repaymentDate: date
  } 
  console.log(parmes)
  // return;
  const { code,msg } = await setH5ContractBatchInstallmentRepaymentCertificate(parmes);
  if(!handleIsCode(code)){
    message.error(msg);
    return;
  }
  message.success(msg);
  fileInfoArr.value = [];
  repaymentInfo.value = {
    remark: "",
    actualAmount: "",
    repaymentDate: undefined
  }
  modalApi.close()
  tableApi.reload()
}
//设置逾期
const settingOverdue = async(obj) => {
  console.log(obj)
  const { code,msg } = await setH5ContractBatchInstallmentRepaymentCertificate({
    id:obj.id,
    status: 2,  
  })
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  message.success(msg)
  await tableApi.reload()
}
defineExpose({
  setInfoFunc
})
</script>



<template>
  <div>
    <SearchForm />
    <Tag :bordered="false" color="lime" class="pointer">{{ $t('page.contractGeneration.batch') }} : {{ detailInfo.no}}</Tag> 
    <Grid>
      <template #installmentSequence="{ row }">
        {{ $t('page.contractGeneration.the') + '   ' + row.installmentSequence + '   ' + $t('page.contractGeneration.period') }}
      </template>
      <template #status="{ row }">
        <Tag :bordered="false" :color="row.status == 0 ? 'warning' : 
              row.status == 1 ? 'success' : 
              row.status == 2 ? 'error' : 
              row.status == 3 ? 'success' : 
              row.status == 4 ? 'lime' :  
              'error'">
            {{ 
              row.status == 0 ? $t('page.contractGeneration.batchStatus') : 
              row.status == 1 ? $t('page.contractGeneration.batchStatus1') : 
              row.status == 2 ? $t('page.contractGeneration.batchStatus2') : 
              row.status == 3 ? $t('page.contractGeneration.batchStatus3') : 
              row.status == 4 ? $t('page.contractGeneration.batchStatus4') :  
              $t('page.contractGeneration.status')
            }}
        </Tag>
      </template>
      <template #action="{ row }">
        <div v-if="detailInfo.status >= 3">
          <Tag type="text" color="green" class="pointer" v-if="row.status == 0 || row.status == 2" @click="showModel('repayment',row)">{{ $t('page.contractGeneration.repayment') }}</Tag>
          <Dropdown v-if="row.actualAmount > 0 || row.status == 0">
            <Tag type="text" color="lime" class="pointer">{{ $t('page.common.more') }}</Tag>
            <template #overlay>
              <Menu>
                <MenuItem>
                  <Tag type="text" color="processing" class="pointer" v-if="row.actualAmount > 0" @click="showModel('view',row)">{{ $t('page.common.view') }}</Tag>
                </MenuItem>
                <MenuItem v-if="row.status == 0">
                  <Popconfirm
                    :title="$t('page.contractGeneration.modelOverdue') + $t('page.contractGeneration.the') + '   ' +  row.installmentSequence  + '   ' +  $t('page.contractGeneration.period') + $t('page.contractGeneration.modelOverdueMsg') "
                    :ok-text="$t('page.common.confirm')"
                    :cancel-text="$t('page.common.cancel')"
                    @confirm="settingOverdue(row)"
                    @cancel="cancel"
                  >
                    <Tag type="text" color="warning" class="pointer">{{ $t('page.contractGeneration.settingOverdue') }}</Tag><!-- @click="showModelInfo('overdue',row)"-->
                  </Popconfirm>
                </MenuItem>
              </Menu>
            </template>
          </Dropdown>
        </div>
      </template>
    </Grid>
     <Modal class="w-[600px]" :footer="false" :title="$t('page.contractGeneration.batchRepaymentProofUrls')">
      <div class="common-flex-con" v-if="modelType == 'view'">
        <div class="common-flex-con-item" v-for="(item,i) in modelInfo.repaymentProofUrls" :key="i">
          <Image :src="viewFile + item"  :preview="true" class="w-100"/>
        </div>
        <div class="w-100">
          <Descriptions>
            <DescriptionsItem :label="$t('page.repaymentManage.remark')">{{ modelInfo.repaymentRemark }}</DescriptionsItem>
          </Descriptions> 
        </div>
      </div>
      <div v-else>
        <Spin :spinning="imgloading">
        <div class="flex view-file mt-20">
          <div class="file-title mr-10"> {{ $t('page.contractGeneration.periodsAmount') }} : </div>
          <InputNumber v-model:value="repaymentInfo.actualAmount" style="width: 80%" size="default" :placeholder="$t('page.common.placeholder')"/> 
        </div>
        <div class="flex view-file mt-20">
          <div class="file-title mr-10"> {{ $t('page.contractGeneration.repaymentDueDate') }} : </div>
          <DatePicker style="width: 80%" v-model:value="repaymentInfo.repaymentDate"/>
        </div>
        <div class="flex view-file mt-20">
          <div class="file-title mr-10"> {{ $t('page.repaymentManage.remark') }} : </div>
          <Input v-model:value="repaymentInfo.remark" style="width: 80%" size="default" :placeholder="$t('page.common.placeholder')"/> 
        </div>
        <div class="flex view-file mt-20">
            <div class="mr-10 file-title"> {{ $t('page.contractGeneration.repaymentCertificateUrl') }} : </div>
                <Upload 
                  name="file"
                  v-model:fileList="fileList"
                  :headers="requestHeaders"
                  :show-upload-list="false"
                  :action="false"
                  :before-upload="beforeUpload"
                  :customRequest="customRequest"
                  @change="selectFunc"> 
                  <Button type="primary" ghost size="small">{{ $t('page.common.fileTextErr') }}</Button>
                </Upload>
          </div>
          <div class="w-100 flex text-center mt-20" style="gap: 10px; flex-wrap: wrap; " v-if="fileInfoArr">
            <div class="flex p-relative" v-for="(item,i) in fileInfoArr" :key="i">
              <div class="common-flex-con-item-close" style="color:#000;z-index:2" >
                  <CloseCircleOutlined class="pointer" style="color:#000;z-index:2" @click="delRepayment(i)"/>
                </div>
              <Button v-if="!isImageByExtension(item.fileUri)" type="primary" ghost >{{ handleFileName(item.fileUri) }}</Button>
              <Image v-else :src="viewFile + item.fileUri" :height="100" :width="200"></Image>
            </div>
          </div>
          <div class="text-right mt-20">
            <Button type="primary" class="ml-20" @click="saveRemittance">
              {{ $t('page.common.save') }}
            </Button>  
          </div>  
        </Spin>
      </div>
    </Modal>
  </div>
</template>
<style lang="less" scoped>
.file-title{
  font-size: 14px;
  line-height: 22px;
}
</style>
