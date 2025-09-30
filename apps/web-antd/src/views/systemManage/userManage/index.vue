<script lang="ts" setup>
import { ref,onMounted,h,nextTick } from "vue";
import { Input, message,Button,Select,Tag,Tree,Popconfirm  } from "ant-design-vue";
import { $t } from '#/locales';
import { getDeptInfoList,getUserList,deleteUserInfo } from '#/api'
import { AnalysisChartCard, useVbenDrawer } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import InfoTemp from './component/info.vue'
import { handleIsCode } from '#/common'
import DetailTemp from './component/detail.vue'

const [Drawer, drawerApi] = useVbenDrawer();

const deptInfo = ref<Object>([])
const getDeptList = async () => {
  const {code,data,msg} = await getDeptInfoList({"id":"1","withFather":false,"withChildren":true})
  if(!handleIsCode(code)){
    message.error(msg)
  }
  deptInfo.value.push(data);
}

const deptValue = ref<string>('')
const showDept = ref<boolean>(true)

const searchDept = (e) => {
  let name = deptInfo.value.name;
  showDept.value = true
  if(name.indexOf(deptValue.value) == -1){
    showDept.value = false
  }
}

const selectType = ref<string>('')
const searchValue = ref<string>('')
const fromInfo = ref<Object>({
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
  fromInfo.value = {
    account: "",
    nickname: "",
    userIDs: [],
    page:{
      page: 1,
      size: 20
    }
  }
   if(searchValue.value && !selectType.value){
    message.error($t('page.userManage.selectType'))
    return;
   }
  switch (selectType.value) {
    case "account":
      fromInfo.value.account = searchValue.value;
      break;
    case "nickname":
      fromInfo.value.nickname = searchValue.value;
      break;
    case "userID":
      fromInfo.value.userIDs.push(searchValue.value);
      break;
  }
  await getList(fromInfo.value)
  await tableApi.reload();
}

const deptTreeKeys = ref<string[]>([]);;

const deptKeys = ref<string[]>([]);

const selectTree = async (id) => {
  fromInfo.value = id == 1 ? {
     page:fromInfo.value.page
  } : {
    deptID:id,
    page:fromInfo.value.page
  } 

  // await getList(fromInfo.value)
    await tableApi.reload();
}

const isType = ref("add")


//新增用户
const drawerInfo= ref (null)
const drawerEditInfo = ref(null)
const addUser = () => {
  isType.value = "add";
  drawerApi.open();
  // drawerInfo.value.resetEvent()
}

//删除用户
const delUserInfo = async (obj) => {
  isType.value = "del";
  let params = {userID:obj.userID}
  const { code,msg } = await deleteUserInfo(params)
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  message.success(msg)
  await tableApi.reload();
  await getDeptList();
}

//查看用户
const viewUserInfo = (type,obj) => {
  type == "view" ? isType.value = "view" : isType.value = "edit";
  drawerApi.open();
  nextTick(()=> {
    type !== "view" ? drawerEditInfo.value.setInfoEvent(type,obj) : drawerInfo.value.setInfoEvent(type,obj);
  })
}


const closeDrawer = async () => {
  drawerApi.close();
  await tableApi.reload();
}

onMounted(() => {
  getDeptList()
})
</script>
<template>
  <div class="p-20 flex">
    <div class="left-con">
      <AnalysisChartCard class="w-100 mb-20 p-relative card-no-title" title="">
          <Input class="" v-model:value="deptValue" :placeholder="$t('page.userManage.placeholder')" @change="searchDept"/>
          <div class="user-info mt-20" v-if="showDept">
            <Tree :tree-data="deptInfo">
              <template #title="{ name,userCount,id }">
                <span @click="selectTree(id)">{{ name + "( " + userCount + "人 )" }}</span>
                <!-- <span v-if="key === '0-0-1-0'" style="color: #1890ff">{{ title }}</span>
                <template v-else>{{ title }}</template> -->
              </template>
            </Tree>
            <!-- {{ deptInfo.name + "( " + deptInfo.userCount + "人 )" }} -->
          </div>
      </AnalysisChartCard>
    </div>
    <div class="right-con">
       <AnalysisChartCard class="w-100 mb-20 p-relative card-no-title" title="">
         <div class="flex p-2">
          <div class="w-50">
            <Button type="primary" @click="addUser">{{ $t('page.userManage.addUser') }}</Button>
          </div>
          <div class="w-50 flex">
            <Select
              v-model:value="selectType"
              class="w-[100px] mr-10"
              placeholder=""
              allow-clear
              :class="{ 'valid-success': !! selectType }"
              :options="[
                { label: $t('page.userManage.account'), value: 'account' },
                { label: $t('page.userManage.nickname'), value: 'nickname' },
                { label: $t('page.userManage.userID'), value: 'userID' },
              ]"
              @change="onSelect"
            />
            <div class="p-relative group-con">
              <Input class="" v-model:value="searchValue" :placeholder="$t('page.userManage.placeholder')"/>
              <div class="input-inquire" type="primary" @click="searchUser">{{ $t('page.userManage.searchBtn') }}</div>
            </div>
          </div>
         </div>
         <div class="table-con">
          <Grid>
              <template #status="{ row }">
                <Tag :color="row.status == 1 ? 'success' : 'error' ">{{ row.status == 1 ? $t('page.status.success') : $t('page.status.error') }}</Tag>
              </template>
            <template #action="{ row }">
              <Tag type="text" color="warning" class="pointer" @click="viewUserInfo('edit',row)">{{ $t('page.common.edit') }}</Tag>
              <Tag type="text" color="success" class="pointer" @click="viewUserInfo('view',row)">{{ $t('page.common.view') }}</Tag>
              <Popconfirm
                  :title="$t('page.common.delTipTitle')"
                  :ok-text="$t('page.common.confirm')"
                  :cancel-text="$t('page.common.cancel')"
                  @confirm="delUserInfo(row)"
                  @cancel="cancel"
                >
                  <Tag type="text" color="error" class="pointer" >{{ $t('page.common.delete') }}</Tag>
              </Popconfirm>
            </template>
          </Grid>
         </div>
      </AnalysisChartCard>
      <Drawer class="w-[900px]" :footer="false" :title="isType == 'add' ? $t('page.userManage.addUser') : 
      isType == 'edit' ? $t('page.userManage.editUser') : $t('page.userManage.viewUser')">
        <InfoTemp v-if="isType != 'view'" ref="drawerEditInfo" @refreshList="closeDrawer" />
        <DetailTemp v-else  ref="drawerInfo"></DetailTemp>
      </Drawer>
    </div>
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
:deep(.card-no-title .flex) {
  padding-bottom: 0px !important;
}
.right-btn{
  position: absolute;
  right: 0;
}
.group-con{
  width: calc(100% - 100px);
  margin-left: auto;
}
</style>
