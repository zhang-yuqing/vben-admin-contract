<script lang="ts" setup>
import { ref,onMounted,h } from "vue";
import { Input, message,Button,Select,Tag,Tabs  } from "ant-design-vue";
import { $t } from '#/locales';
import { getDeptInfoList,getFeedbackList } from '#/api'
import { AnalysisChartCard } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { handleIsCode } from '#/common'
const { TabPane } = Tabs;
const acitveTab = ref<number>(1)

//表格
const fromInfo = ref<Object>({
  status: acitveTab.value,
  page:{
    page: 1,
    size: 20
  }
})

const gridOptions = {
  columns: [
    { field: 'userID', title: $t('page.feedback.feedbackID')},
    { field: 'userName', title: $t('page.feedback.account')},
    { field: 'issueDesc', title: $t('page.feedback.type') },
    { field: 'contactInformation', title: $t('page.feedback.content') },
    { field: 'createdTime', title: $t('page.feedback.phone') },
    { field: 'phone', title: $t('page.feedback.createTime')},
    {
      field: 'status',
      slots: { default: 'status' },
      title:  $t('page.common.status'),
      width: 100,
    },
  ],
  pagerConfig: {},
  keepSource: true,
  proxyConfig: {
    ajax: {
      query: async ({ page }) => {
        fromInfo.value.page.page = page.currentPage
        fromInfo.value.page.size = page.pageSize
        let params = fromInfo.value;
        return await getList(params)
      },
    },
  },
  rowConfig: {
    isHover: true,
  },
};

const [Grid,tableApi] = useVbenVxeGrid({ gridOptions });
const getList = async(params) => {
  const { code,data,msg } = await getFeedbackList(params);
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  let list = data.list?.map(item => {
    item.userID = item.user.userID,
    item.userName = item.user.userName
  })
  data.items = list;
  return data
}
const selectTab = () => {
  console.log(acitveTab.value)
  getList(fromInfo.value)
}


</script>

<template>
  <div>
    <AnalysisChartCard class="w-100 mb-20 p-relative" :title="$t('page.feedback.title')">
      <Tabs v-model:activeKey="acitveTab" @change="selectTab">
        <TabPane :tab="$t('page.status.pendingAcceptance')" :key="1"></TabPane>
        <TabPane :tab="$t('page.status.underProcessing')" :key="2"></TabPane>
        <TabPane :tab="$t('page.status.completed')" :key="3"></TabPane>
      </Tabs>
      <Grid>
        <template #status="{ row }">
          <Tag :color="row.status == 1 ? 'error' : row.status == 2 ? 'warning' : 'success' ">
            {{ row.status == 1 ? $t('page.status.pendingAcceptance') : row.status == 2 ? $t('page.status.underProcessing') : $t('page.status.completed') }}
            </Tag>
        </template>
      </Grid>
    </AnalysisChartCard>
  </div>
</template>
<style lang="less" scoped>
:deep(.vxe-grid){
  padding: 8px 0;
}
</style>
