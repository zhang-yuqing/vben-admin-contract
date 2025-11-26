<script lang="ts" setup>
import type { EchartsUIType } from '@vben/plugins/echarts';
import { Input, message,Button,Select,Tag,Tabs,Popconfirm,Alert ,Card,Statistic,RadioGroup,RadioButton } from "ant-design-vue";
import { VbenCountToAnimator } from '@vben/common-ui';
import { onMounted, ref } from 'vue';

import { DoubleRightOutlined } from '@ant-design/icons-vue';
import { EchartsUI, useEcharts } from '@vben/plugins/echarts';
import { $t } from '#/locales';

import { getContractManagementList,getAllMenusApi,getH5ContractStatisticsList } from '#/api'
import { handleIsCode } from '#/common'

import { preferences } from '@vben/preferences';

import { useRoute,useRouter } from 'vue-router';

const route = useRoute();
const router = useRouter();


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
const getInfo = async () => {
  const { code,data,msg } = statisticsType.value == "app" ?  await getContractManagementList({periodType: 5}) : await getH5ContractStatisticsList({periodType: 5});
  if (code >= 401400 && code < 402000) {
    message.error(msg)
    console.log("页面")
    router.push('/auth/login')
    return 
  }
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
      bottom: 100
    },
    legend: {
      // data: ['总订单数', '放款率', '逾期率', '还款率', '逾期结款率',总借款金额,审核通过借款金额,逾期借款金额,已还款借款金额,逾期后已还款借款金额,总还款金额（含服务费）]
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
        data: data.map(point => point.totalBorrowingAmount),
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

const jumpPage = () => {
  localStorage.setItem('moduleCode','systemManage')
  router.push('/contract-amount-statistics')
}

//获取导航列表
const getMenu = async() => {
  const { code ,data ,msg } = await getAllMenusApi({"moduleCode":'systemManage'});
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  if(!data.list) return;
  localStorage.setItem('modelMenuInfo',JSON.stringify(data.list))
}
//合同数据类型
const statisticsType = ref("h5")
const switchType = async () => {
  await getInfo();
  // await getAppInfo(searchFormApi.getValues());
}
onMounted(() => {
  getInfo();
});
</script>

<template>
  <div class="w-100 h-100">
    <div class="flex mb-10 mt-10">
      <div class="w-50">
        <RadioGroup v-model:value="statisticsType" button-style="solid" @change="switchType">
          <RadioButton value="h5">{{ $t('page.contractGeneration.titleType') }}</RadioButton>
          <RadioButton value="app">{{ $t('page.contractStatistics.titleType') }}</RadioButton>
        </RadioGroup>
      </div>
      <div class="text-right w-50" style="font-size:12px;margin-bottom:5px">
        <span class="pointer" @click="jumpPage"> {{ $t('page.common.more') }} <DoubleRightOutlined /></span>
      </div>
    </div>
    <div class="flex mb-20" style="gap: 5px;flex-wrap: wrap;">
      <div class="card" v-for="(item,i) in summary" :key="i">
        <div>
          {{ item.title }}
        </div>
        <div class="text-center" style="font-size: 24px; font-weight: bold;" >
         <VbenCountToAnimator :duration="3000" color="#1677ff" :end-val="item.value" :start-val="0" />
          <!-- <Statistic :value="item.value"  :value-style="{ color: '#1677ff' }"/> -->
        </div>
      </div>
    </div>
    <EchartsUI ref="chartRef"/>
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
