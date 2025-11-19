<script lang="ts" setup>
import { ref,onMounted,h,nextTick,onUnmounted,reactive } from "vue";
import { Input, message,Button,Select,Tag,Tabs,Popconfirm,Alert,Upload,Dropdown,Menu,MenuItem,DatePicker,Image,Textarea } from "ant-design-vue";
import { notification } from 'ant-design-vue'
import { $t } from '#/locales';
import { getH5CommonContractList } from '#/api'
import { useVbenModal, AnalysisChartCard, useVbenDrawer } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { useVbenForm } from '#/adapter/form';
import useClipboard from 'vue-clipboard3'

// import InfoTemp from './component/info.vue';
// import ViewInfoTemp from './component/view.vue'
// import CheckInfoTemp from './component/checkInfo.vue'

import type { UploadChangeParam, UploadProps } from 'ant-design-vue';
import { handleIsCode,handleTimestamp,convertProxyToFile,debounceFunc ,handleFileName,isImageByExtension,downloadFile } from '#/common'
 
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
  username:"",
  mobile: ""
})

const [Drawer, drawerApi] = useVbenDrawer();
const gridOptions = {
  columns: [
    { field: 'username', title: $t('page.contractGeneration.username')},
    { field: 'mobile', title: $t('page.contractGeneration.mobile')},
    { field: 'borrowingAmount', title: $t('page.contractGeneration.amount')},
    { field: 'loanDate', title: $t('page.contractGeneration.loanDate')},
    { field: 'repaymentDueDate', title: $t('page.contractGeneration.repaymentDueDate')},
    { field: 'repaymentDate', title: $t('page.contractGeneration.repaymentDate')},
    { field: 'status', title: $t('page.common.status'), slots: { default: 'status' },},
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
  const { code,data,msg } = await getH5CommonContractList(params);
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
      component: 'Input',
      componentProps: {
        placeholder:  $t('page.common.placeholder'),
      },
      fieldName: 'username',
      labelWidth: 120,
      label: $t('page.contractGeneration.username'),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder:  $t('page.common.placeholder'),
      },
      fieldName: 'mobile',
      labelWidth: 120,
      label: $t('page.contractGeneration.mobile'),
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
    username:"",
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

onMounted(() => {
  if(route.query.userMobile){
    setValues({mobile: route.query.userMobile});
    fromInfo.value.mobile = route.query.userMobile;
    tableApi.reload();
  }
  // getTempList();
})
</script>

<template>
  <div class="p-20">
    <AnalysisChartCard class="w-100 mb-20 p-relative" :title="$t('page.contractGeneration.title')">
      <div class="flex">
        <SearchForm />
        <!-- <Button type="primary" class="ml-20" @click="showModel('add',null)">{{ $t('page.common.add') }}</Button> -->
      </div>
      <Grid>
        <template #status="{ row }">
          <Tag :bordered="false" :color="row.status == 7 ? 'processing' : 
            row.status == 0 ? 'blue' : 
            row.status == 1 ? 'warning' : 
            row.status == 2 ? 'error' : 
            row.status == 3 ? 'success' : 
            row.status == 4 ? 'lime' : 
            row.status == 5 ? 'green' : 
            row.status == 6 ? 'success' : 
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
      </Grid>
    </AnalysisChartCard>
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
