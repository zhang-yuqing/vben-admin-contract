<script lang="ts" setup>
import { ref,onMounted,h } from "vue";
import { Input, message,Button,Select,Tag,Tabs,Popconfirm,Menu,RadioGroup,RadioButton } from "ant-design-vue";
import { $t } from '#/locales';
import { getUserAuthenticationList,getUserApplicationContractList,getContractManagementList,getH5ContractStatisticsList } from '#/api'
import { AnalysisChartCard, useVbenDrawer } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { useVbenForm } from '#/adapter/form';
import { handleIsCode,handleTimestamp,handleDateYYDDMM } from '#/common'
import dayjs from 'dayjs';
import type { EchartsUIType } from '@vben/plugins/echarts';
import { EchartsUI, useEcharts } from '@vben/plugins/echarts';
import { VbenCountToAnimator } from '@vben/common-ui';

const [Drawer, drawerApi] = useVbenDrawer();

const { TabPane } = Tabs;
const acitveTab = ref<number>(1)

const infoType = ref(['list'])
const infoTypeData = ref([
  {
    key: 'list',
    label: $t('page.common.list'),
    title: $t('page.common.list'),
  },
  {
    key: 'chart',
    label: $t('page.common.chart'),
    title: $t('page.common.chart'),
  },
])

//搜索表单
const [SearchForm,searchFormApi] = useVbenForm({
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
      component: 'Select',
      componentProps: {
        allowClear: true,
        filterOption: true,
        options: []
      },
      // 字段名
      fieldName: 'userId',
      // 界面显示的label
      labelWidth: 80,
      label: $t('page.contractStatistics.userId'),
    },
    {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Select',
      componentProps: {
        allowClear: true,
        filterOption: true,
        options: []
      },
      // 字段名
      fieldName: 'contractId',
      // 界面显示的label
      labelWidth: 80,
      label: $t('page.contractStatistics.contractId'),
    },
    {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'RangePicker',
      // 字段名
      fieldName: 'date',
      // 界面显示的label
      labelWidth: 30,
      label: $t('page.contractStatistics.date'),
    },
    {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Select',
      // 对应组件的参数
      componentProps: {
        allowClear: true,
        filterOption: true,
        options: [
          {
            label: $t('page.contractStatistics.periodType1'),
            value: 0,
          },
          {
           label: $t('page.contractStatistics.periodType2'),
            value: 1,
          },
          {
           label: $t('page.contractStatistics.periodType3'),
            value: 2,
          },
          {
            label: $t('page.contractStatistics.periodType4'),
            value: 3,
          },
          {
            label: $t('page.contractStatistics.periodType5'),
            value: 4,
          },
          {
            label: $t('page.contractStatistics.periodType6'),
            value: 5,
          },
          {
            label: $t('page.contractStatistics.periodType7'),
            value: 6,
          },
        ],
        placeholder: $t('page.common.selectPlaceholder'),
        showSearch: true,
      },
      // 字段名
      fieldName: 'periodType',
      // 界面显示的label
      // labelWidth: 80,
      label: $t('page.contractStatistics.periodType'),
    },
  ],
  // 是否可展开
  showCollapseButton: false,
  submitButtonOptions: {
    content: $t('page.common.searchBtn'),
  },
  wrapperClass: 'grid-cols-2 md:grid-cols-3',
});

//获取用户列表
const getUserList = async() => {
  let params = {
    page:1,
    pageSize: 99999999
  }
  const { code,data,msg } = await getUserAuthenticationList(params);
  if(!handleIsCode(code)){
    message.error(msg)
    return
  } 
  let list = data.list || [];
  list = list?.map(item => {
     return {
        label: item.realName,
        value: item.id
      }
  })
  searchFormApi.updateSchema([
    {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Select',
      componentProps: {
        allowClear: true,
        filterOption: true,
        options: list
      },
      // 字段名
      fieldName: 'userId',
      // 界面显示的label
      labelWidth: 80,
      label: $t('page.contractStatistics.userId'),
    },
  ])
}

//获取合同模版列表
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
  list = list?.map(item => {
     return {
        label: item.title,
        value: item.id
      }
  })
  searchFormApi.updateSchema([
    {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Select',
      componentProps: {
        allowClear: true,
        filterOption: true,
        options: list
      },
      // 字段名
      fieldName: 'contractId',
      // 界面显示的label
      labelWidth: 80,
      label: $t('page.contractStatistics.contractId'),
    },
  ])
}

async function onSubmit(values) {
  let params = await values
  // values.dateRangeList != undefined ? params.dateRange = {end:values.dateRangeList[1],start:values.dateRangeList[0]} : '';
  if(params.date){
    params.startDate = handleDateYYDDMM(params.date[0]),//dayjs(params.date[0], 'YYYY/MM/DD'),
    params.endDate = handleDateYYDDMM(params.date[1]) //dayjs(params.date[1], 'YYYY/MM/DD')
  }
  // console.log(params.startDate)
  let info = params.startDate != undefined ? {
    startDate: handleDateYYDDMM(params.date[0]),
    endDate: handleDateYYDDMM(params.date[1]),
    userId: params.userId,
    contractId: params.contractId,
  } : {
    userId: params.userId,
    contractId: params.contractId,
    periodType: params.periodType,
  }
  await getAppInfo(info)
}
async function onReset() {
  const params = searchFormApi.resetForm();
  await getAppInfo(params.value)
}

const chartRef = ref<EchartsUIType>();
const { renderEcharts } = useEcharts(chartRef);
const summary = ref([
  {
    title: $t('page.contractStatistics.totalOrders'),
    value: 0,
  },
  {
    title: $t('page.contractStatistics.totalApproved'),
    value: 0,
  },
  {
    title: $t('page.contractStatistics.totalRepaid'),
    value: 0,
  },
  {
    title: $t('page.contractStatistics.avgLoanRate'),
    value: 0,
  },
  {
    title: $t('page.contractStatistics.avgRepaymentRate'),
    value: 0,
  },
  {
    title: $t('page.contractStatistics.totalBorrowingAmount'),
    value: 0,
  },
  {
    title: $t('page.contractStatistics.approvedBorrowingAmount'),
    value: 0,
  },
  {
    title: $t('page.contractStatistics.overdueBorrowingAmount'),
    value: 0,
  },
  {
    title: $t('page.contractStatistics.repaidBorrowingAmount'),
    value: 0,
  },
  {
    title: $t('page.contractStatistics.overdueRepaidBorrowingAmount'),
    value: 0,
  },
  {
    title: $t('page.contractStatistics.totalRepaymentAmount'),
    value: 0,
  },
  // {
  //   "avgLoanRate": 0,
  //   "avgRepaymentRate": 0,
  //   "totalApproved": 0,
  //   "totalOrders": 0,
  //   "totalRepaid": 0,
  // }
])
const getAppInfo = async (parmes) => {
  const { code,data,msg } = statisticsType.value == "app" ? await getContractManagementList(parmes) : await getH5ContractStatisticsList(parmes);
  if(!handleIsCode(code)){
    message.error(msg)
    return;
  }
  data.dataPoints.sort((a, b) => {
    // 将时间字符串转为时间戳（毫秒数）
    const timeA = new Date(a.date).getTime();
    const timeB = new Date(b.date).getTime();
    return timeA - timeB; // 正数则交换位置
  });
  summary.value[0].value = data.summary.totalOrders || 0;
  summary.value[1].value = data.summary.totalApproved || 0;
  summary.value[2].value = data.summary.totalRepaid || 0;
  summary.value[3].value = data.summary.avgLoanRate || 0;
  summary.value[4].value = data.summary.avgRepaymentRate || 0;
  summary.value[5].value = data.summary.totalBorrowingAmount || 0;
  summary.value[6].value = data.summary.approvedBorrowingAmount || 0;
  summary.value[7].value = data.summary.overdueBorrowingAmount || 0;
  summary.value[8].value = data.summary.repaidBorrowingAmount || 0;
  summary.value[9].value = data.summary.overdueRepaidBorrowingAmount || 0;
  summary.value[10].value = data.summary.totalRepaymentAmount || 0;
  // console.log(data.dataPoints),data.summary
  await getInitEcharts(data.dataPoints);
}

const getInitEcharts = (data) => {
  renderEcharts({
    tooltip: {
      trigger: 'axis'
    },
    grid: {
      top: 30,// 图表主体在标题下方，距离顶部80px（避开标题）
      left: 60,   // 左侧距离容器边缘的距离（可设像素值或百分比，如 '10%'）
      right: 60,  // 右侧距离容器边缘的距离
    },
    legend: {
      // data: [ $t('page.contractStatistics.totalOrders'), '放款率', '逾期率', '还款率', '逾期结款率']
      data: [ $t('page.contractStatistics.totalOrders'), $t('page.contractStatistics.loanRate'), 
      $t('page.contractStatistics.overdueRate'),$t('page.contractStatistics.repaymentRate'), 
      $t('page.contractStatistics.overdueRepaymentRate'),
      $t('page.contractStatistics.totalBorrowingAmount'),$t('page.contractStatistics.approvedBorrowingAmount'),
      $t('page.contractStatistics.overdueBorrowingAmount'),$t('page.contractStatistics.repaidBorrowingAmount'),
      $t('page.contractStatistics.overdueRepaidBorrowingAmount'),$t('page.contractStatistics.totalRepaymentAmount'),],
      bottom: 0,
    },
    xAxis: {
      type: 'category',
      data: data.map(point => point.date)
    },
    yAxis: [
      {
        type: 'value',
        name: $t('page.contractStatistics.num'),
        position: 'left'
      },
      {
        type: 'value',
        name: $t('page.contractStatistics.percentage'),
        position: 'right'
      }
    ],
    series: [
      {
        name: $t('page.contractStatistics.totalOrders'),
        type: 'line',
        data: data.map(point => point.totalOrders),
        yAxisIndex: 0
      },
      {
        name: $t('page.contractStatistics.loanRate'),
        type: 'line',
        data: data.map(point => point.loanRate.toFixed(2)),
        yAxisIndex: 1
      },
      {
        name: $t('page.contractStatistics.overdueRate'),
        type: 'line',
        data: data.map(point => point.overdueRate.toFixed(2)),
        yAxisIndex: 1
      },
      {
        name: $t('page.contractStatistics.repaymentRate'),
        type: 'line',
        data: data.map(point => point.repaymentRate.toFixed(2)),
        yAxisIndex: 1
      },
      {
        name: $t('page.contractStatistics.overdueRepaymentRate'),
        type: 'line',
        data: data.map(point => point.overdueRepaymentRate.toFixed(2)),
        yAxisIndex: 1
      },
      {
        name: $t('page.contractStatistics.totalBorrowingAmount'),
        type: 'line',
        data: data.map(point => point.totalBorrowingAmount.toFixed(2)),
        yAxisIndex: 1
      },
      {
        name: $t('page.contractStatistics.approvedBorrowingAmount'),
        type: 'line',
        data: data.map(point => point.approvedBorrowingAmount),
        yAxisIndex: 1
      },
      {
        name: $t('page.contractStatistics.overdueBorrowingAmount'),
        type: 'line',
        data: data.map(point => point.overdueBorrowingAmount),
        yAxisIndex: 1
      },
      {
        name: $t('page.contractStatistics.repaidBorrowingAmount'),
        type: 'line',
        data: data.map(point => point.repaidBorrowingAmount),
        yAxisIndex: 1
      },
      {
        name: $t('page.contractStatistics.overdueRepaidBorrowingAmount'),
        type: 'line',
        data: data.map(point => point.overdueRepaidBorrowingAmount),
        yAxisIndex: 1
      },
      {
        name: $t('page.contractStatistics.totalRepaymentAmount'),
        type: 'line',
        data: data.map(point => point.totalRepaymentAmount),
        yAxisIndex: 1
      },
    ]
  })
}

//合同数据类型
const statisticsType = ref("h5")
const switchType = async () => {
  await onSubmit(searchFormApi.getValues());
  // await getAppInfo(searchFormApi.getValues());
}
onMounted(async () => {
  await getUserList();
  await getTempList();
  searchFormApi.setValues({
    date: [
      dayjs().subtract(30, 'day'),
      dayjs()
    ], // 直接绑定计算好的日期区间
  });
  await onSubmit(searchFormApi.getValues());
})
</script>

<template>
  <div class="p-20">
    <AnalysisChartCard class="w-100 mb-20 p-relative" :title="$t('page.contractStatistics.title')">
      <SearchForm :initialValues="initialValues"/>
      <RadioGroup v-model:value="statisticsType" button-style="solid" @change="switchType">
        <RadioButton value="h5">{{ $t('page.contractGeneration.titleType') }}</RadioButton>
        <RadioButton value="app">{{ $t('page.contractStatistics.titleType') }}</RadioButton>
      </RadioGroup>
      <div class="flex mb-20 mt-20" style="gap: 10px;flex-wrap: wrap;">
        <div class="card" v-for="(item,i) in summary" :key="i">
          {{ item.title}}
          <div class="text-center" style="font-size: 24px; font-weight: bold;" >
          <VbenCountToAnimator :duration="3000" color="#1677ff" :end-val="item.value" :start-val="0" />
            <!-- <Statistic :value="item.value"  :value-style="{ color: '#1677ff' }"/> -->
          </div>
        </div>
      </div>
      <EchartsUI ref="chartRef" />  
    </AnalysisChartCard>
  </div>
</template>
<style lang="less" scoped>
.card{
  padding: 10px;
  padding-bottom: 5px;
  border: 1px solid #303030;
  border-radius: 5px;
  font-size: 12px;
  width: 18%;
  text-align: center;
}
</style>
