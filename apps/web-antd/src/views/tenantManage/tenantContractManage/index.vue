<script lang="ts" setup>
import { ref,onMounted,h,nextTick,onUnmounted } from "vue";
import { Input, message,Button,Select,Tag,Tabs,Popconfirm,Alert,List,ListItem,ListItemMeta  } from "ant-design-vue";
import { notification } from 'ant-design-vue'
import { $t } from '#/locales';
import { getUserContractManagementList, } from '#/api'
import { useVbenModal, AnalysisChartCard, useVbenDrawer } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { useVbenForm } from '#/adapter/form';
import InfoTemp from './component/info.vue'
import CheckInfoTemp from './component/checkInfo.vue'

import { useRouter } from 'vue-router';
const router = useRouter();

import { handleIsCode,handleTimestamp,downloadFile } from '#/common'
 
const [Modal, modalApi] = useVbenModal();

//表格
const fromInfo = ref({
  page: 1,
  pageSize: 20,
})

const [Drawer, drawerApi] = useVbenDrawer();
const gridOptions = {
  columns: [
    { field: 'userMobile', title: $t('page.authentication.phone')},
    { field: 'tenantCode', title: $t('page.authentication.code')},
    { field: 'contractTitle', title: $t('page.contractManage.name')},
    { field: 'status', title: $t('page.common.status'),slots: { default: 'status' } },
    { field: 'userVerificationStatus', title: $t('page.authentication.userStatus'),  slots: { default: 'userStatus' } }, 
    { field: 'createTime', title: $t('page.common.createTime'),slots: { default: 'createTime' },}, 
    {
      field: 'action',
      fixed: 'right',
      // align: 'left',
      slots: { default: 'action' },
      title:$t('page.common.action'),
      width: 320,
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

const [Grid,tableApi] = useVbenVxeGrid({ gridOptions})
const getList = async(params) => {
  const { code,data,msg } = await getUserContractManagementList(params);
  if(!handleIsCode(code)){
    message.error(msg)
    return
  } 
  data.items = data.list || [];
  return data
}

//搜索表单
const [SearchForm,{resetForm}] = useVbenForm({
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
      fieldName: 'userMobile',
      // 界面显示的label
      labelWidth: 80,
      label: $t('page.contractManage.userName'),
    },
    {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Input',
      // 对应组件的参数
      componentProps: {
        placeholder:  $t('page.common.placeholder'),
      },
      // 字段名
      fieldName: 'contractTitle',
      // 界面显示的label
      labelWidth: 80,
      label: $t('page.contractManage.name'),
    },
  ],
  // 是否可展开
  showCollapseButton: false,
  submitButtonOptions: {
    content: $t('page.common.searchBtn'),
  },
  wrapperClass: 'grid-cols-2 md:grid-cols-3',
});
async function onSubmit(values) {
  let params = values
  // values.dateRangeList != undefined ? params.dateRange = {end:values.dateRangeList[1],start:values.dateRangeList[0]} : '';
  console.log(params)
  fromInfo.value = Object.assign({},fromInfo.value,params)
  await tableApi.reload();
}
async function onReset() {
  resetForm();
  fromInfo.value = {
    page: 1,
    pageSize: 20,
  }
  await tableApi.reload();
}



const refInfoTemp = ref(null)
const type = ref('add')
const showModel = (typeValue,obj) => {
  type.value = typeValue;
  drawerApi.open();
  nextTick(() => {
    refInfoTemp.value.setInfoFunc(typeValue,obj)
  })
}

const handleModelEvent = () => {
  drawerApi.close();
  tableApi.reload();
}
const hintList = ref([
  {msg:"提示1"},
  {msg:"提示2"},
  {msg:"提示3"},
  {msg:"提示4"},
  {msg:"提示1"},
  {msg:"提示2"},
  {msg:"提示3"},
  {msg:"提示4"},
  {msg:"提示1"},
  {msg:"提示2"},
  {msg:"提示3"},
  {msg:"提示4"},
  {msg:"提示1"},
  {msg:"提示2"},
  {msg:"提示3"},
  {msg:"提示4"},
  {msg:"提示1"},
  {msg:"提示2"},
  {msg:"提示3"},
  {msg:"提示4"},
  {msg:"提示1"},
  {msg:"提示2"},
  {msg:"提示3"},
  {msg:"提示4"},
])
const modelType = ref('hint')
const checkInfo = ref(null)
const showModelInfo = (type,obj) => {
  modelType.value = type;
  checkInfo.value = obj;
  modalApi.open();
}

// 滚动相关变量
const listContainer = ref(null);
let scrollTimer = null;
const scrollStep = 1; // 每次滚动像素（数值越小越平滑）
const scrollInterval = 30; // 滚动间隔（毫秒，数值越小速度越快）

// 开始自动滚动
const startScroll = () => {
  if (!listContainer.value) return;

  const container = listContainer.value;
  scrollTimer = setInterval(() => {
    // 当滚动到接近底部时，重置到顶部（实现循环）
    if (container.scrollTop >= container.scrollHeight - container.clientHeight - 10) {
      container.scrollTop = 0; // 瞬间回到顶部
    } else {
      container.scrollTop += scrollStep; // 逐步滚动
    }
  }, scrollInterval);
};

// 停止滚动
const stopScroll = () => {
  if (scrollTimer) clearInterval(scrollTimer);
};

//去审核
const jumpPage = (obj) => {
 router.push('/contract-user-certification?userMobile=' + obj.userMobile)
}
const downFile = (row) => {
  let fileName = row.contractUrl?.split('/').pop()
  fileName = fileName.split('.').shift()
  downloadFile(row.contractUrl,fileName)
}

// 组件挂载后启动滚动
onMounted(() => {
  // 延迟启动，确保DOM渲染完成
  setTimeout(startScroll, 5000);
});

// 组件卸载时清除定时器
onUnmounted(() => {
  stopScroll();
});
</script>

<template>
  <div class="p-20">
    <!-- <div class="msg-con flex" @click="showModelInfo">
      {{ $t('page.contractManage.tipTitle') }} :
      <div class="carousel-list-container ml-10">
        <div 
          ref="listContainer" 
          class="list-scroll"
          @mouseenter="stopScroll"  
          @mouseleave="startScroll" 
        >
          <div class="list-item" v-for="(item,i) in hintList" :key="i">
            {{ item.msg }}
          </div>
        </div>
      </div>
    </div> -->
    
    <AnalysisChartCard class="w-100 mt-20 mb-20 p-relative" :title="$t('page.contractManage.title')">
      <div class="flex">
        <SearchForm />
        <!-- <Button type="primary" class="ml-20" @click="showModel('add',null)">{{ $t('page.common.add') }}</Button> -->
      </div>
      <Grid>
        <template #status="{ row }">
          {{
            row.status == 1 ? $t('page.contractManage.status1') :
            row.status == 2 ? $t('page.contractManage.status2') :
            row.status == 3 ? $t('page.contractManage.status3') : 
            row.status == 4 ? $t('page.contractManage.status4') : $t('page.contractManage.status1')
          }}
        </template>
        <template #userStatus="{ row }">
          {{
              row.userVerificationStatus == 1 ? $t('page.common.unverified') : 
              row.userVerificationStatus == 2 ? $t('page.common.pendingReview') : 
              row.userVerificationStatus == 3 ? $t('page.common.verified') : $t('page.common.authFailure') 
          }}
        </template>
        <template #createTime="{ row }">
          {{ 
              handleTimestamp(row.createTime)
           }}
         </template>
        <template #action="{ row }">
          <Tag type="text" color="cyan" class="pointer" @click="downFile(row)">{{ $t('page.contractManage.tempDown') }}</Tag>
          <Tag type="text" color="processing" class="pointer" @click="showModel('view',row)">{{ $t('page.common.view') }}</Tag>
          <Popconfirm
              :title="$t('page.common.delTipTitle')"
              :ok-text="$t('page.common.confirm')"
              :cancel-text="$t('page.common.cancel')"
              @confirm="delInfo(row)"
              @cancel="cancel"
            >
              <Tag type="text" color="error" class="pointer" >{{ $t('page.common.delete') }}</Tag>
          </Popconfirm>
           <Tag type="text" color="success" class="pointer" @click="showModel('edit',row)" v-if="row.status != 3 && row.status != 4">{{ $t('page.common.edit') }}</Tag>
           <Tag type="text" color="warning" class="pointer" @click="showModel('check',row)" v-if="row.status == 5">{{ $t('page.common.check') }}</Tag>
           <Tag type="text" color="blue" class="pointer" @click="jumpPage(row)" v-if="row.userVerificationStatus == 2 || row.userVerificationStatus == 4">{{ $t('page.authentication.real') }}</Tag>
        </template>
      </Grid>
    </AnalysisChartCard>
    <Drawer  class="w-[800px]" :footer="false" :title="type == 'add' ? $t('page.common.add') : 
    type == 'edit' ? $t('page.common.edit') :  type == 'check' ? $t('page.common.check') : $t('page.common.view')">
      <CheckInfoTemp v-if="type == 'check'" ref="refInfoTemp" @handleModelEvent="handleModelEvent"/>
      <InfoTemp v-else ref="refInfoTemp" @handleModelEvent="handleModelEvent"/>
    </Drawer>
    <Modal class="w-[600px]" :footer="false" :title="$t('page.contractManage.hintList')">
        <div class="hint">
          <div class="w-100 mb-10" v-for="(item,i) in hintList" :key="i">
              <Alert :message="item.msg" class="pointer" type="info" closable/>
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
  min-height: 200px;
  max-height: 500px;
  overflow: hidden;
  overflow-y: auto;
}
.msg-con{
  background-color:#111a28;
  border: 1px solid #0e2e53;
  border-radius: 10px;
  color: rgba(242, 242, 242, 0.85);
  font-size: 14px;
  word-wrap:break-word;
  padding: 8px 12px;
  max-height: 40px;
}
.carousel-list-container {
  // width: 400px; /* 列表宽度 */
  // margin: 20px;
}

.list-scroll {
  height: 20px; /* 固定容器高度（控制显示行数） */
  overflow: hidden; /* 隐藏滚动条（可选） */
  color: #faad14;
  /* 如需显示滚动条，改为 overflow-y: auto */
}

/* 列表项样式优化（可选） */
.ant-list-item {
  // padding: 12px 16px;
}
</style>
