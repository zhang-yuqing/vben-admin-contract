<script lang="ts" setup>
import { ref,onMounted,h,nextTick,onUnmounted,reactive } from "vue";
import { Input, message,Button,Select,Tag,Tabs,Popconfirm,Alert,Upload,Dropdown,Menu,MenuItem,DatePicker,Image,Textarea,InputNumber  } from "ant-design-vue";
import { notification } from 'ant-design-vue'
import { $t } from '#/locales';
import { getH5ContractManagementList,shareH5ContractManagement,uploadH5ContractManagementFile,
checkH5ContractManagementInfo,getUserApplicationContractList } from '#/api'
import { useVbenModal, AnalysisChartCard, useVbenDrawer } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { useVbenForm } from '#/adapter/form';
import useClipboard from 'vue-clipboard3'

import InfoTemp from './component/info.vue';
import ViewInfoTemp from './component/view.vue'
import CheckInfoTemp from './component/checkInfo.vue'
import RepaymentBatch from './component/repaymentBatch.vue'

import type { UploadChangeParam, UploadProps } from 'ant-design-vue';
import { handleIsCode,handleTimestamp,convertProxyToFile,debounceFunc ,handleFileName,isImageByExtension,downloadFile,downloadPDFFile } from '#/common'
import download from "downloadjs";
import { useRoute, useRouter } from 'vue-router';
import dayjs from "dayjs";
const route = useRoute();
const router = useRouter();
const { toClipboard } = useClipboard()
const shareUrl = reactive(import.meta.env.VITE_BASE_H5_API_URL)
const viewFile = reactive(import.meta.env.VITE_FILE_API_URL);
const [Modal, modalApi] = useVbenModal();

//表格
const fromInfo = ref({
  page: 1,
  pageSize: 20,
  tenantCode:localStorage.getItem("tenantCode"),
  mobile: ""
})

const [Drawer, drawerApi] = useVbenDrawer();
const gridOptions = {
  columns: [
    { field: 'username', title: $t('page.contractGeneration.username')},
    { field: 'borrowingAmount', title: $t('page.contractGeneration.amount')},
    { field: 'loanDate', title: $t('page.contractGeneration.loanDate')},
    { field: 'repaymentDueDate', title: $t('page.contractGeneration.repaymentDueDate')},
    { field: 'installmentCount', title: $t('page.contractGeneration.periods'), slots: { default: 'installmentCount' },},
    { field: 'installmentType', title: $t('page.contractGeneration.periodsType'), slots: { default: 'installmentType' },},
    { field: 'status', title: $t('page.common.status'), slots: { default: 'status' },},
    { field: 'shareExpireTime', title: $t('page.contractGeneration.shareDate'), slots: { default: 'shareExpireTime' },},
    { field: 'mobile', title: $t('page.contractGeneration.mobile')},
    {
      field: 'action',
      fixed: 'right',
      slots: { default: 'action' },
      title:$t('page.common.action'),
      width: 180,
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
  const { code,data,msg } = await getH5ContractManagementList(params);
  if(!handleIsCode(code)){
    message.error(msg)
    return
  } 
  data.items = data.list || [];
  console.log(data)
  tableArr.value = data.items
  return data
}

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
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Input',
      // 对应组件的参数
      componentProps: {
        placeholder:  $t('page.common.placeholder'),
      },
      // 字段名
      fieldName: 'mobile',
      // 界面显示的label
      labelWidth: 120,
      label: $t('page.contractGeneration.mobile'),
    },
    {
      component: 'Select',
      componentProps: {
        allowClear: true,
        filterOption: true,
        options: [
          {
            label: $t('page.contractGeneration.status0'),
            value: 0,
          },
          {
            label: $t('page.contractGeneration.status1'),
            value: 1,
          },
          {
            label: $t('page.contractGeneration.status2'),
            value: 2,
          },
          {
            label: $t('page.contractGeneration.status3'),
            value: 3,
          },
          {
            label: $t('page.contractGeneration.status4'),
            value: 4,
          },
          {
            label: $t('page.contractGeneration.status5'),
            value: 5,
          },
          {
            label: $t('page.contractGeneration.status6'),
            value: 6,
          },
          {
            label: $t('page.contractGeneration.status7'),
            value: 7,
          },
        ],
      },
      // 字段名
      fieldName: 'status',
      label: $t('page.common.status'),
    },
    // {
    //   component: 'RangePicker',
    //   fieldName: 'date',
    //   label: $t('page.contractGeneration.date'),
    // },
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
    tenantCode:localStorage.getItem("tenantCode"),
  }
  await tableApi.reload();
}



const refInfoTemp = ref(null)
const type = ref('add')
const showModel = (typeValue,obj) => {
  type.value = typeValue;
  drawerApi.open();
  nextTick(() => {
    refInfoTemp.value.setInfoFunc(type,obj)
  })
}

const handleModelEvent = () => {
  drawerApi.close();
  tableApi.reload();
}

//分享链接
const copyInfo = (obj) => {
  // let url = shareUrl + "?id=" + obj.shareIdentifier
  let url = `https://${obj.shareIdentifier}.jdth.cc` //?id=${obj.shareIdentifier}
  // let url = "https://" + obj.shareIdentifier + ".jdth.cc?id=" + obj.shareIdentifier
  toClipboard(url);
  message.success(url + $t('ui.widgets.userInfo.copyMsg'));
}

//设置链接过期时间
const shareExpireTime = ref(null)
const saveShareExpireTime = async() => {
  if(!shareExpireTime.value){
    message.error($t('page.common.selectPlaceholder') + $t('page.contractGeneration.shareExpireTime'));
    return
  }
  let params = {
    id: modelInfo.value.id,
    expireTime: dayjs(shareExpireTime.value).format('YYYY-MM-DD HH:mm:ss')  
  }
  const { code,msg } = await shareH5ContractManagement(params);
  if(!handleIsCode(code)){
    message.error(msg);
    return;
  }
  tableApi.reload();
  let timer = setTimeout(() => {
    clearTimeout(timer)
    let arr = tableArr.value.filter(item => item.id == modelInfo.value.id)
    copyInfo(arr[0])
    message.success(msg)
    modalApi.close();
  },1000)
}

//打款证明
const modelType = ref('share')
const modelInfo = ref({id:null})
const showModelInfo = async (type,row) => {
  modelType.value = type;
  modelInfo.value = row;
  fileInfoArr.value.length = 0;
  let nowDate = dayjs().add(1, 'hour').format('YYYY-MM-DD HH:mm:ss')
  shareExpireTime.value = row.shareExpireTime != undefined ? dayjs(row.shareExpireTime,'YYYY-MM-DD HH:mm:ss') : dayjs(nowDate,'YYYY-MM-DD HH:mm:ss');
  fileInfo.value = {filePath:null,fileUri:null,convertedImageUrls:null}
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
  const { code,data,msg } = await uploadH5ContractManagementFile(formData);
  if(!handleIsCode(code)){
    message.error(msg)
    return 
  }
  fileList.value.length = 0;
  fileInfoArr.value.push(data)
  fileInfo.value = data;
};

//保存打款信息
const loanDisbursementCertificateRemark = ref('')
const saveRemittance = async() => {
  let arr = fileInfoArr.value.map(item => item.fileUri);
  let parmes = {
    id: modelInfo.value.id,
    status:  modelInfo.value.status == 3 ? 4 : modelInfo.value.status == 4 ? 5 : 7,
    imageUrl: arr,
    remark: loanDisbursementCertificateRemark.value,
  } 
  const { code,msg } = await checkH5ContractManagementInfo(parmes);
  if(!handleIsCode(code)){
    message.error(msg);
    return;
  }
  message.success(msg);
  resetForm();
  modalApi.close()
  tableApi.reload()
}
//删除
const delInfo = async (obj) => {
  const { code,msg } = await checkH5ContractManagementInfo({
    id:obj.id,
    status: -1,  
  })
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  message.success(msg)
  await tableApi.reload()
}
// //获取合同模版列表
// const tempArr = ref([])
// const getTempList = async() => {
//   let params = {
//     page:1,
//     pageSize: 99999999
//   }
//   const { code,data,msg } = await getUserApplicationContractList(params);
//   if(!handleIsCode(code)){
//     message.error(msg)
//     return
//   } 
//   tempArr.value = data.list || []; 
// }
//合同下载
const downFile = (obj) => {
  // let info = tempArr.value?.filter(item => item.id == modelInfo.value.templateId)
  // console.log(info[0])
  // if(!info)return;
  download(viewFile + obj.signedContractUrl);
  // downloadPDFFile(viewFile + obj.signedContractUrl);
  // modalApi.close();
}
onMounted(() => {
  if(route.query.userMobile){
    setValues({mobile: route.query.userMobile});
    fromInfo.value.mobile = route.query.userMobile;
    tableApi.reload();
  }
  // getTempList();
})

//设置逾期
const settingOverdue = async(obj) => {
  const { code,msg } = await checkH5ContractManagementInfo({
    id:obj.id,
    status: 6,  
  })
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  message.success(msg)
  await tableApi.reload()
}

//判断日期《时间小于第二天才可以下载》
const isDownPDF = (val) => {
  if(!val){
    return false
  }
  return true
  // let tomorrow = dayjs().add(1, 'day').format('YYYY-MM-DD');
  // // let time = dayjs().format('YYYY-MM-DD')
  // if(val > tomorrow){
  //   return true
  // }
  // return false
}
//还款期数
// const periodsOptions = ref([{value: 1,label:"第一期"},{value: 2,label:"第二期"}])
</script>

<template>
  <div class="p-20">
    <AnalysisChartCard class="w-100 mb-20 p-relative" :title="$t('page.contractGeneration.title')">
      <div class="flex">
        <SearchForm />
        <Button type="primary" class="ml-20" @click="showModel('add',null)">{{ $t('page.common.add') }}</Button>
      </div>
      <Grid>
        <template #installmentCount="{ row }">
          <Dropdown>
            <Tag :bordered="false" color="volcano" class="pointer">
              {{ row.installmentCount }}
            </Tag>
            <template #overlay>
              <Menu v-if="row.installmentNos">
                <MenuItem>
                  <span>{{ $t('page.contractGeneration.batchNo') }} :</span>
                </MenuItem>
                <MenuItem v-for="(item,i) in row.installmentNos" :key="i">
                  <Tag :bordered="false" color="cyan" class="pointer"  @click="showModel('batch',{id:row.id,no:item,status:row.status})">
                    {{ item }}
                  </Tag>
                </MenuItem>
              </Menu>
            </template>
          </Dropdown>
        </template>
        <template #installmentType="{ row }">
          <div>
            {{
              row.installmentType == "day" ? $t('page.contractGeneration.day') : 
              row.installmentType == "week" ? $t('page.contractGeneration.week') : 
              row.installmentType == "month" ?  $t('page.contractGeneration.month') : ''
            }}
          </div>
        </template>
        <template #status="{ row }">
          <Tag :bordered="false" :color="row.status == 7 ? 'processing' : 
            row.status == 0 ? 'blue' : 
            row.status == 1 ? 'warning' : 
            row.status == 2 ? 'error' : 
            row.status == 3 ? 'success' : 
            row.status == 4 ? 'lime' : 
            row.status == 5 ? 'cyan' : 
            row.status == 6 ? 'error' : 
            'error'">
          {{ 
            row.status == 7 ? $t('page.contractGeneration.status7') : 
            row.status == 0 ? $t('page.contractGeneration.status0') : 
            row.status == 1 ? $t('page.contractGeneration.status1') : 
            row.status == 2 ? $t('page.contractGeneration.status2') : 
            row.status == 3 ? $t('page.contractGeneration.status3') : 
            row.status == 4 ? $t('page.contractGeneration.status4') : 
            row.status == 5 ? $t('page.contractGeneration.status5') : 
            row.status == 6 ? $t('page.contractGeneration.status6') : 
            $t('page.contractGeneration.status')
          }}
          </Tag>
        </template>
        <template #shareExpireTime="{ row }">
          <Tag :bordered="false" :color="row.shareExpireTime == undefined ? 'warning' : 
          row.shareExpireTime <= dayjs().format('YYYY-MM-DD HH:mm:ss') ? 'error' : 'success'">
          {{
            row.shareExpireTime == undefined ? $t('page.contractGeneration.notSet') :
            row.shareExpireTime >= dayjs().format('YYYY-MM-DD HH:mm:ss') ? $t('page.contractGeneration.effective') : 
            $t('page.contractGeneration.expired')
          }}
          </Tag>
        </template>
        <template #action="{ row }">
          <Popconfirm
              :title="$t('page.common.delTipTitle')"
              :ok-text="$t('page.common.confirm')"
              :cancel-text="$t('page.common.cancel')"
              @confirm="delInfo(row)"
              @cancel="cancel"
            >
              <Tag type="text" color="error" v-if="row.status <= 3" class="pointer">{{ $t('page.common.delete') }}</Tag>
          </Popconfirm>
          <Tag type="text" color="processing" class="pointer" @click="showModel('view',row)">{{ $t('page.common.view') }}</Tag>
          <!-- <Tag type="text" color="processing" class="pointer" @click="showModelInfo('temp',row)">{{ $t('page.contractManage.tempDown') }}</Tag> -->
          <Dropdown>
            <Tag type="text" color="lime" class="pointer">{{ $t('page.common.more') }}</Tag>
            <template #overlay>
              <Menu>
                <!--<MenuItem >v-if="row.status == 2 || (row.shareExpireTime && row.status == 0)"
                  <Tag type="text" color="success" class="pointer" @click="copyInfo(row)">{{ $t('page.contractGeneration.shareUrl') }}</Tag>
                </MenuItem>-->
                <MenuItem><!--!row.shareExpireTime && row.status == 0   v-if="row.status == 2 || row.status == 0" -->
                  <Tag type="text" color="success" class="pointer" @click="showModelInfo('share',row)">{{ $t('page.contractGeneration.shareSetting') }}</Tag>
                </MenuItem>
                <MenuItem v-if="row.status == 1">
                  <Tag type="text" color="warning" class="pointer" @click="showModel('check',row)">{{ $t('page.contractGeneration.contract') + $t('page.common.check') }}</Tag>
                </MenuItem>
                <MenuItem v-if="row.status == 3"> <!--   -->
                  <Tag type="text" color="green" class="pointer" @click="showModelInfo('payment',row)">{{ $t('page.contractGeneration.proofOfPayment') }}</Tag>
                </MenuItem>
                <MenuItem v-if="row.status == 4 || row.status == 6"> <!--   -->
                  <Tag type="text" color="cyan" class="pointer" @click="showModelInfo('repayment',row)">{{ $t('page.contractGeneration.repayment') }}</Tag>
                </MenuItem>
                <MenuItem v-if="row.status == 3 || row.status == 4"> <!-- 逾期 -->
                  <Popconfirm
                    :title="$t('page.contractGeneration.overdue') + row.username + $t('page.contractGeneration.overdueMsg') "
                    :ok-text="$t('page.common.confirm')"
                    :cancel-text="$t('page.common.cancel')"
                    @confirm="settingOverdue(row)"
                    @cancel="cancel"
                  >
                    <Tag type="text" color="warning" class="pointer">{{ $t('page.contractGeneration.settingOverdue') }}</Tag><!-- @click="showModelInfo('overdue',row)"-->
                  </Popconfirm>
                </MenuItem>
                <MenuItem v-if="row.status >= 3 && isDownPDF(row.signedContractUrl) == true">
                  <Tag type="text" color="cyan" class="pointer" @click="downFile(row)">{{ $t('page.contractGeneration.down') }}</Tag>
                </MenuItem>
              </Menu>
            </template>
          </Dropdown>
          <!-- <Tag type="text" color="warning" class="pointer" v-if="row.status == 2" @click="showModel('check',row)">{{ $t('page.common.check') }}</Tag> -->
        </template>
      </Grid>
    </AnalysisChartCard>
    <Drawer  class="w-[900px]" :footer="false" :title="type == 'add' ? $t('page.common.add') : 
    type == 'edit' ? $t('page.common.edit') : type == 'batch' ? $t('page.contractGeneration.batchList') : 
    type == 'check' ? $t('page.common.check') : $t('page.common.view')">
      <ViewInfoTemp v-if="type == 'view'" ref="refInfoTemp" />
      <CheckInfoTemp v-else-if="type == 'check'" ref="refInfoTemp"  @handleModelEvent="handleModelEvent"/>
      <RepaymentBatch v-else-if="type == 'batch'" ref="refInfoTemp"  @handleModelEvent="handleModelEvent" />
      <InfoTemp v-else ref="refInfoTemp" @handleModelEvent="handleModelEvent"/>
    </Drawer>
    <Modal class="w-[600px]" :footer="false" :title="modelType == 'share' ? $t('page.contractGeneration.shareExpireTime') : 
    modelType == 'repayment' ? $t('page.contractGeneration.repaymentCertificateUrl') : 
    modelType == 'temp' ? $t('page.contractManage.tempDown') : 
    $t('page.contractGeneration.proofOfPayment')">
        <div class="" v-if="modelType == 'share'">
          <div class="flex">
            <div class="model-title"> {{ $t('page.contractGeneration.shareExpireTime') }} </div>
            <div class="">
              <DatePicker show-time v-model:value="shareExpireTime" format="YYYY-MM-DD HH:mm:ss"></DatePicker>
            </div>
          </div> 
          <div class="text-right mt-20">
            <Button type="primary" class="ml-20" @click="saveShareExpireTime">
              {{ $t('page.contractGeneration.shareUrl') }}
            </Button>  
          </div>  
        </div>
        <!-- <div v-if="modelType == 'temp'">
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
        </div> -->
        <div class="" v-else>
          <!-- <div class="flex">
            <div class="model-title"> {{ $t('page.contractGeneration.proofOfRemark') }} </div>
            <div class="w-60">
              <Textarea v-model="loanDisbursementCertificateRemark"/>
            </div>
          </div> -->
          <!-- <div class="flex view-file">
            <div class="model-titles"> {{ $t('page.contractGeneration.periods') }} </div>
            <Select :options="periodsOptions" class="w-100" :placeholder="$t('page.common.selectPlaceholder')"/> 
          </div>
          <div class="flex view-file mt-20">
            <div class="model-titles"> {{ $t('page.contractGeneration.periodsAmount') }} </div>
            <InputNumber  class="w-100" :placeholder="$t('page.common.placeholder')"/> 
          </div> -->
          <div class="flex view-file mt-20">
            <div class="mr-20"> {{ modelType == 'repayment' ? $t('page.contractGeneration.repaymentCertificateUrl') : $t('page.contractGeneration.upProofOfPayment')}} : </div>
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
          <div class="w-100 flex text-center mt-20" style="gap: 10px; flex-wrap: wrap; justify-content: center;" v-if="fileInfoArr">
            <div class="flex" v-for="(item,i) in fileInfoArr" :key="i">
              <Button v-if="!isImageByExtension(item.fileUri)" type="primary" ghost >{{ handleFileName(item.fileUri) }}</Button>
              <Image v-else :src="viewFile + item.fileUri" :height="100" :width="200"></Image>
            </div>
          </div>
          <div class="text-right mt-20">
            <Button type="primary" class="ml-20" @click="saveRemittance">
              {{ $t('page.common.save') }}
            </Button>  
          </div>  
        </div>
    </Modal>
  </div>
</template>
<style lang="less" scoped>
.hint{
  max-height: 500px;
  overflow: hidden;
  overflow-y: auto;
}
.view-file{
   display: flex;
  justify-content: center; /* 水平居中 */
  align-items: center;     /* 垂直居中 */
  // padding:10% 0;
}
.model-title{
  padding-left: 25%;
  margin-right: 10px;
  font-size: 14px;
  text-align: right;
  line-height: 30px;
}
.model-titles{
  // padding-left: 10%;
  width: 140px;
  margin-right: 10px;
  font-size: 14px;
  text-align: right;
  line-height: 30px;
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
</style>
