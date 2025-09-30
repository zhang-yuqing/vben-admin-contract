<script lang="ts" setup>
import { ref,onMounted,h } from "vue";
import { Input, message,Button,Select,Tag,Tabs, Table ,Popconfirm  } from "ant-design-vue";
import { $t } from '#/locales';
import { getDeptList,getDeptInfoList,delDeptList } from '#/api'
import { AnalysisChartCard } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { useVbenModal, VbenButton, useVbenDrawer } from '@vben/common-ui';
import { handleIsCode } from '#/common'
import ModelTemp from './component/model.vue'

const [Modal, modalApi] = useVbenModal();
const expandedRowKeys = ref(['1'])
//表格
const fromInfo = ref<Object>({
  name: "",
  page:{
    page: 1,
    size: 20
  }
})

// 数据实例
const tableData = ref([]);
const columns = ref([
    { key: 'name',dataIndex: 'name', title: $t('page.departmentManage.name')},
    { key: 'sort',dataIndex: 'sort', title: $t('page.departmentManage.sort')},
    { key: 'desc',dataIndex: 'desc', title: $t('page.departmentManage.desc') },
    { key: 'status',dataIndex: 'status', title: $t('page.common.status') },
    {
      key: 'action',
      fixed: 'right',
      dataIndex: 'action',
      slots: { default: 'action' },
      title:$t('page.common.action'),
      width: 240,
    },
])

const parentID = ref("1")
const getList = async () => {
  const { code,data,msg } = await getDeptInfoList({id: "1",withChildren: true});
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  tableData.value = [];
  expandedRowKeys.value.push(data.id)
  tableData.value.push(data)
}

const handleModelEvent = async(val) => {
  modalApi.close();
  fromInfo.value.name == "" ? await getList() : await searchFunc();
}

const roleFrom = ref({})

const searchValue = ref('');
const searchFunc = async () => {
  if(fromInfo.value.name == ""){
    await getList();
    return;
  }
  const { code,data,msg } = await getDeptList(fromInfo.value);
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  tableData.value = [];
  tableData.value = data.list
}
const modelType = ref('add');
const detailId = ref(null)
//添加部门信息
const addFunc = (type,row) => {
  row != undefined ? detailId.value = row.id : '';
  type == 'add' ? parentID.value = "1" : parentID.value = row.id;
  modelType.value = type;
  modalApi.open();
}

const delInfo = async (obj) => {
  const { code,msg } = await delDeptList({id:obj.id});
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  await getList();
}

//树状操作
const openRow = (expanded,record) => {
  console.log(expanded,record)
  if(expanded){
    // expandedRowKeys.value = [];
    expandedRowKeys.value.push(record.id)
    return
  }
  expandedRowKeys.value.length != 0 ? expandedRowKeys.value = expandedRowKeys.value?.filter(item => item != record.id) :

  expandedRowKeys.value = [];
}

onMounted(async () => {
  await getList();
})
</script>

<template>
  <div class="p-20">
    <AnalysisChartCard class="w-100 p-relative card-no-title" title="">
      <div class="flex mb-20">
        <div class="w-60">
          <Button type="primary" @click="addFunc('add')">{{ $t('page.roleManage.addBtn') }}</Button>
        </div>
        <div class="w-40 flex group-con">
          <Input allow-clear style="width:80%"  v-model:value="fromInfo.name" :placeholder="$t('page.userManage.placeholder')"/>
          <Button  style="width:20%" type="primary" @click="searchFunc">{{ $t('page.userManage.searchBtn') }}</Button>
        </div>
      </div>
      <!-- <div class="mb-20">
        <Button type="primary" @click="() => modalApi.open()">{{ $t('page.common.add') }}</Button>
      </div> -->
      <Table :columns="columns" :data-source="tableData"
        :expandedRowKeys="expandedRowKeys"
        :row-key="(record) => record.id" @expand="openRow">
        <template #bodyCell="{ column,record  }">
          <template v-if="column.dataIndex === 'status'">
            {{ record.status == 1 ? '启用' : '禁用' }}
          </template>
          <template v-if="column.dataIndex === 'action'">
            <div v-if="record.id != 1">
              <Tag type="text" color="warning" @click="addFunc('addInfo',record)" class="pointer">{{ $t('page.common.add') }}</Tag>
              <Tag type="text" color="lime" @click="addFunc('edit',record)" class="pointer">{{ $t('page.common.edit') }}</Tag>
              <Tag type="text" color="success" @click="addFunc('view',record)" class="pointer">{{ $t('page.common.view') }}</Tag>
              <Popconfirm
                  :title="$t('page.common.delTipTitle')"
                  :ok-text="$t('page.common.confirm')"
                  :cancel-text="$t('page.common.cancel')"
                  @confirm="delInfo(record)"
                  @cancel="cancel"
                >
                  <Tag type="text" color="error" class="pointer" >{{ $t('page.common.delete') }}</Tag>
              </Popconfirm>
            </div>
          </template>
        </template>
      </Table> 
      <!-- <Grid>
        <template #status="{ row }">
          <Tag :color="row.status == 1 ? 'error' : row.status == 2 ? 'warning' : 'success' ">
            {{ row.status == 1 ? $t('page.status.pendingAcceptance') : row.status == 2 ? $t('page.status.underProcessing') : $t('page.status.completed') }}
          </Tag>
        </template>
        <template #action>
          <Button type="link">{{ $t('page.common.edit') }}</Button>
          <Button type="link">{{ $t('page.common.view') }}</Button>
          <Button type="link">{{ $t('page.common.delete') }}</Button>
        </template>
      </Grid> -->
    </AnalysisChartCard>
    <Modal class="w-[600px]" :footer="false" :title="modelType == 'view' ?  $t('page.common.view') : modelType == 'edit' ?  $t('page.common.edit') : $t('page.common.add')">
      <ModelTemp :parentID="parentID" :detailId="detailId" :type="modelType" @handleModelEvent="handleModelEvent"/>  
    </Modal>
  </div>
</template>
<style lang="less" scoped>
:deep(.vxe-grid){
  padding: 8px 0;
}
:deep(.card-no-title .flex) {
  padding-bottom: 0px !important;
}
</style>
