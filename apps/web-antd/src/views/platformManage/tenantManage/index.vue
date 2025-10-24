<script setup>
import { ref,onMounted,h,nextTick } from "vue";
import { Input, message,Button,Select,Tag,Tabs   } from "ant-design-vue";
import { $t } from '#/locales';
import { getTenantList } from '#/api'
import { AnalysisChartCard } from '@vben/common-ui';
import { useVbenModal, VbenButton, useVbenDrawer } from '@vben/common-ui';
// import type { VxeGridProps } from '#/adapter/vxe-table';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import AppInfoTemp from './component/app.vue'
import AuthInfoTemp from './component/auth.vue'
import InfoTemp from './component/info.vue'
import SystemTemp from './component/system.vue'
import MenuTemp from './component/menuInfo.vue'
import { handleIsCode } from '#/common'

const [Modal, modalApi] = useVbenModal();
const { TabPane } = Tabs;
const roleData = ref([])

const roleTabActive = ref(1)
const roleChildRef = ref(null);

const fromInfo = ref({
  "page":{
    "page":1,
    "size":1000
  },
  "name":"",
  code: "",
})
const tabActive = ref(null)
const tabData = ref([])
const tenantId = ref(null)
const tenantInfo = ref(null)
const selectTab = () => {
  tabTypeActive.value = 1;
  tenantId.value = tabActive.value;
  let list = tabData.value?.filter(item => item.id == tabActive.value)
  tenantInfo.value = list[0];
  nextTick(() => {
    refAppInfo.value.getInfo(list[0]?.code)
  })
}

const getList = async() => {
  const { code,data,msg } = await getTenantList(fromInfo.value);
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  tabData.value = data.list
  tabActive.value = data.list[0]?.id
  tenantId.value = data.list[0]?.id
  tenantInfo.value = data.list[0]
  nextTick(() => {
    refAppInfo.value.getInfo(data.list[0]?.code)
  })
}
const tabTypeActive = ref(1)
const refAppInfo = ref(null)
const refAuthInfo = ref(null)
const refInfo = ref(null)
const refMenuInfo = ref(null)
const refSystem = ref(null)
const getAppInfoFunc = () => {
  console.log(tabTypeActive.value)
  nextTick(() => {
    tabTypeActive.value == 2 ? refAuthInfo.value.getAtuhList(tenantInfo.value.code) :
    tabTypeActive.value == 3 ? refInfo.value.setTenantInfo(tenantInfo.value) :
    tabTypeActive.value == 5 ? refMenuInfo.value.getAtuhList(tenantInfo.value): 
    tabTypeActive.value == 4 ? refSystem.value.setInfoFunc(tenantInfo.value) : ''
  })
}

const handleEvent = async () => {
  await getList();
}

//新增租户
const addFunc = () => {
   nextTick(() => {
    refAppInfo.value.callFunc()
  })
}

onMounted(async() => {
  await getList();
})

</script>


<template>
<div class="p-20 flex con">
    <AnalysisChartCard class="w-100 p-relative card-no-title" title="">
      <div class="flex">
        <div class="w-40 flex group-con">
          <Input allow-clear style="width:80%" class="mr-10" @change="clearInput" v-model:value="fromInfo.name" :placeholder="$t('page.userManage.placeholder')"/>
          <Button  style="width:20%" type="primary" @click="getList">{{ $t('page.userManage.searchBtn') }}</Button>
        </div>
        <div class="w-60 text-right">
          <Button type="primary" @click="addFunc">{{ $t('page.common.add') }}</Button>
        </div>
      </div>
        <div class="mt-20 h-100 p-relative">
          <div class="title mb-20">{{ $t('page.tenant.list') }}</div>
          <Tabs v-model:activeKey="tabActive" class="tab-h z-index" :tab-position="'left'" @change="selectTab">
            <TabPane v-for="(item,i) in tabData" class="tab-style" :key="item.id" :tab="item.name"></TabPane>
          </Tabs> 
          <Tabs v-model:activeKey="tabTypeActive" @change="getAppInfoFunc" class="info-con">
            <TabPane :tab="$t('page.tenant.text')" :key="1">
              <InfoTemp :tenantId="tenantId" ref="refAppInfo" @handleEvent="handleEvent"/>
            </TabPane>
            <TabPane :tab="$t('page.tenant.tab1')" :key="2">
               <AuthInfoTemp ref="refAuthInfo"/>
            </TabPane>
            <TabPane :tab="$t('page.tenant.tab3')" :key="3">
              <AppInfoTemp :tenantId="tenantId" ref="refInfo"/>
            </TabPane>
            <TabPane :tab="$t('page.tenant.tab4')" :key="5">
               <MenuTemp ref="refMenuInfo"/>
            </TabPane>
            <TabPane :tab="$t('page.system.tenantConfiguration')" :key="4">
               <SystemTemp ref="refSystem"/>
            </TabPane>
          </Tabs>
          <!-- <RoleInfoTemp ref="roleChildRef" @handleModelEvent="handleModelEvent" class="role-info"/> -->
        </div>
    </AnalysisChartCard>
    <Modal class="w-[600px]" :footer="false" :title="$t('page.common.add')">
      <!-- <ModelTemp :type="'add'" :detailId="null" @handleModelEvent="handleModelEvent"></ModelTemp> -->
    </Modal>
</div>
</template>
<style lang="less" scoped>
.tab-h{
  height: 58vh !important;
}
.con{
  min-height: 84.5vh;
}
.title{
  height: 30px;
  width: 120px;
  text-align: center;
  font-weight: bold;
  border-bottom: 3px solid rgba(229, 229, 229, 0.1);
}:deep(.ant-tabs-nav){
  min-width: 120px !important;
}
:deep(.card-no-title .flex) {
  padding-bottom: 0px !important;
}
:deep(.ant-tabs-content-holder){
  margin-top: -60px !important;
}
.info-con{
  position: absolute;
  top: 0px;
  left: 150px;
  width: calc(100% - 150px);
}
:deep(.ant-tabs-content-holder){
  margin-top: 0px !important;
}
</style>
