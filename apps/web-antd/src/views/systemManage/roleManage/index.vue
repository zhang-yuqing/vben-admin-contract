<script setup>
import { ref,onMounted,h,nextTick } from "vue";
import { Input, message,Button,Select,Tag,Tabs   } from "ant-design-vue";
import { $t } from '#/locales';
import { getRoleList,getUserList } from '#/api'
import { AnalysisChartCard } from '@vben/common-ui';
import { useVbenModal, VbenButton, useVbenDrawer } from '@vben/common-ui';
// import type { VxeGridProps } from '#/adapter/vxe-table';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import RoleInfoTemp from './component/roleTemp.vue'
import ModelTemp from './component/model.vue'
import { handleIsCode } from '#/common'

const [Modal, modalApi] = useVbenModal();
const { TabPane } = Tabs;
const roleData = ref([])

const roleTabActive = ref(1)
const roleChildRef = ref(null);

const roleFrom = ref({
  "page":{
    "page":1,
    "size":1000
  },
  "name":""
})

const getRole = async () => {
  const {code,data,msg} = await getRoleList(roleFrom.value)
  if(!handleIsCode(code)){
    message.error(msg)
  }
  roleData.value = data.list;
  data.list.lenght != 0 ? (roleTabActive.value = data.list[0].id,
  nextTick(()=>{
  roleChildRef.value.setInfoFunc(data.list[0])
  })) : ''
}

const deptValue = ref('')
const showDept = ref(true)

const searchDept = (e) => {
  let name = deptInfo.value.name;
  showDept.value = true
  if(name.indexOf(deptValue.value) == -1){
    showDept.value = false
  }
}

const selectType = ref('')
const searchValue = ref('')
const fromInfo = ref({
  account: "",
  nickname: "",
  userIDs: [],
  page:{
    page: 1,
    size: 20
  }
})

const onSelect = () => {
  console.log(selectType.value)
}


//表格
const gridOptions = {
  columns: [
    { field: 'userID', title: $t('page.userManage.userID')},
    { field: 'userName', title: $t('page.userManage.userName')},
    { field: 'nickName', title: $t('page.userManage.nickname') },
    { field: 'labe', title: $t('page.userManage.userLabel') },
    { field: 'createdTime', title: $t('page.userManage.createTime') },
    { field: 'phone', title: $t('page.userManage.phone')},
    { field: 'email', title: $t('page.userManage.email')},
    { field: 'isAllData', title: $t('page.userManage.devices') },
    {
      field: 'status',
      slots: { default: 'status' },
      title: $t('page.common.status'),
      width: 100,
    },
    {
      field: 'action',
      fixed: 'right',
      slots: { default: 'action' },
      title:$t('page.common.action'),
      width: 200,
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
 
const getList = async(params) => {
  const { code,data,msg } = await getUserList(params);
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  data.items = data.list;
  return data
}

const [Grid,tableApi] = useVbenVxeGrid({ gridOptions });

const searchUser = async () => {
  roleFrom.value.name = searchValue.value
  await getRole()
  // await tableApi.reload();
}

const clearInput = async () => {
  if(searchValue.value) return;
  roleFrom.value.name = searchValue.value
  await getRole()
}

// 定义子组件引用
const selectTab = () => {
  let info = roleData.value?.filter(item => item.id == roleTabActive.value)
  roleChildRef.value.setInfoFunc(info[0]);
}

const addFunc = () => {
  modalApi.open();
}

const handleModelEvent = async() => {
  modalApi.close();
  await getRole()
}

onMounted(() => {
  getRole()
})
</script>
<template>
  <div class="p-20 flex con">
      <AnalysisChartCard class="w-100 mb-20 p-relative card-no-title" title="">
        <div class="flex">
          <div class="w-60">
            <Button type="primary" @click="addFunc">{{ $t('page.roleManage.addBtn') }}</Button>
          </div>
          <div class="w-40 flex group-con">
            <Input allow-clear style="width:80%" @change="clearInput" v-model:value="searchValue" :placeholder="$t('page.userManage.placeholder')"/>
            <Button  style="width:20%" type="primary" @click="searchUser">{{ $t('page.userManage.searchBtn') }}</Button>
          </div>
        </div>
          <div class="mt-10 h-100 p-relative">
            <div class="title mb-20">{{ $t('page.roleManage.roleListTitle') }}</div>
            <Tabs v-model:activeKey="roleTabActive" class="h-80 z-index" :tab-position="'left'" @change="selectTab">
              <TabPane v-for="(item,i) in roleData" class="tab-style" :key="item.id" :tab="item.name">
              </TabPane>
            </Tabs>
            <RoleInfoTemp ref="roleChildRef" @handleModelEvent="handleModelEvent" class="role-info"/>
          </div>
      </AnalysisChartCard>
      <Modal class="w-[600px]" :footer="false" :title="$t('page.common.add')">
        <ModelTemp :type="'add'" :detailId="null" @handleModelEvent="handleModelEvent"></ModelTemp>
      </Modal>
  </div>
</template>
<style scoped>

.left-con{
  width: 30%;
  min-width: 200px;
  margin-right: 20px;
}
.right-con{
  width: 70%;
  min-width: 500px;
}
:deep(.ant-tabs-nav){
  min-width: 120px !important;
}
.card-no-title{
    min-height: calc(100vh - 25vh);
}
:deep(.card-no-title .flex) {
  padding-bottom: 0px !important;
}
:deep(.ant-tabs-content-holder){
  margin-top: -60px !important;
}
.role-info{
  position: absolute;
  top: 0px;
  left: 150px;
  width: calc(100% - 150px);
}
.right-btn{
  position: absolute;
  right: 0;
}
.group-con{
  width: calc(100% - 100px);
  margin-left: auto;
}
.h-100{
  min-height: calc(100vh - 40vh);
}
.h-80{
  min-height: calc(100vh - 40vh);
}
.title{
  height: 30px;
  width: 120px;
  text-align: center;
  font-weight: bold;
  border-bottom: 3px solid rgba(229, 229, 229, 0.1);
}
.z-index{
  z-index: 20;
}
</style>
