<script setup lang="ts">
import { ref,onMounted,h,nextTick,defineExpose,watch } from "vue";
import { Input, message,Button,Select,Tag,Tabs ,Image,Popconfirm,Table  } from "ant-design-vue";
import { $t } from '#/locales';
import { getSystemMenuList,getTenantMenuList,editTenantMenuInfo } from '#/api'
import { AnalysisChartCard } from '@vben/common-ui';
import { useVbenModal, VbenButton, useVbenDrawer } from '@vben/common-ui';
// import type { VxeGridProps } from '#/adapter/vxe-table';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import useClipboard from 'vue-clipboard3'
import { handleIsCode } from '#/common'


const [Drawer, drawerApi] = useVbenDrawer();

const emit = defineEmits<{ select: [string] }>();

const props = defineProps({
  tenantId:{
    type: Number,
    default: '1'
  }
})
const tenantId = ref(null)
const tenantInfo = ref(null)
//获取数据
const authTypeList = ref([])
const authTabActive = ref(null)
const tableData = ref([]);
const columns = ref([
    { key: 'name',dataIndex: 'name', title: $t('page.moduleManage.modelMenuName')},
    { key: 'type',dataIndex: 'type', title: $t('page.moduleManage.modelMenuType') },
    { key: 'path',dataIndex: 'path', title: $t('page.moduleManage.modelMenuPath') },
])
const getList = async () => {
  const { code,data,msg } = await getSystemMenuList({isRetTree: true});
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }


  tableData.value = data.list.filter(item => item.hideInMenu != 1)
  // authTabActive.value = data.list[0].id
  // authTypeList.value = data.list
  // selectAuthTab()
}

const selectAuthTab = () => {
  let list  = authTypeList.value.filter(item => item.id === authTabActive.value)
  tableData.value = list[0].children;

  // getRolePermissions();
}




const authData = ref([])

const expandedRowKeys = ref([])

const openRow = (expanded,record) => {
  // console.log(expanded,record)
  if(expanded){
    expandedRowKeys.value = [];
    expandedRowKeys.value.push(record.id)
    return
  }
  expandedRowKeys.value = [];
}
const rowSelection = ref({
  type: 'checkbox',
  // checkStrictly: false, 
  defaultSelectedRowKeys: authData.value,
  // selectedRowKeys: authData.value,
  // checkStrictly: false,
  // type: 'checkbox', // 或 'radio' 单选
  onChange: async (selectedRowKeys, selectedRows) => {
    const { code,msg } = await editTenantMenuInfo({tenantCode:tenantInfo.value.code,accessMenuIds:selectedRowKeys})
    if(!handleIsCode(code)){
      message.error(msg);
      return;
    }
    message.success(msg);
    console.log(selectedRowKeys)
    // selectedRows.forEach(item => {
    //   this.defaultCheckedId.push(item.id)//在默认选中的基础上，做了另外选择（如果没写，则会出现的问题：除了选中id为1，2，3，的数据，选择不上其他数据）
    // })
    // authData.value?.forEach((item,i) => {
    //   selectedRowKeys.forEach(obj => {
    //     if(item == obj){
    //       console.log(item+'--------'+i)
    //     }
    //   })
    // })
    // rowSelection.value.selectedRowKeys = authData.value.filter(item => selectedRowKeys.includes(item));
    // authData.value = authData.value.filter(item => selectedRowKeys.includes(item));
    // console.log(rowSelection.value.selectedRowKeys.length,authData.value.length)
    // authData.value = authData.value.filter((item) => item != selectedRowKeys)
    // console.log(`selectedRowKeys: ${selectedRowKeys}`, 'selectedRows: ', selectedRows);
  },
  // onSelect: (record, selected, selectedRows) => {
  //   console.log(record, selected, selectedRows);
  // },
  // onSelectAll: (selected, selectedRows, changeRows) => {
  //   console.log(selected, selectedRows, changeRows);
  // },
  // getCheckboxProps: record =>({//重点部分
  //   props: {
  //     defaultChecked: rolePermissionsData.value?.indexOf(record.code) > -1 ? true : false,//defaultCheckedId里面是默认选中的id，判断是否含有这些id，有的那就选中，没有的就不选中
  //     id: record.code + '' //使得id的数据类型为string
  //   }
  // })
});
const tableKey = ref(0)
//获取已绑定菜单
const getAtuhList = async (val) => {
  tableKey.value++;
  tenantInfo.value = val;
  authData.value = [];
  expandedRowKeys.value = [];
  await getList()
  const { code,data,msg } = await getTenantMenuList({code:val.code})//,isRetTree: true
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  const timer = setTimeout(() => {
    clearTimeout(timer)
    authData.value = data.list?.map(item => item.id);
    console.log(authData.value)
  },500)
  // await Promise.resolve(); // 等效于nextTick
  //   rowSelection.value.selectedRowKeys = data.accessCodes;
  //   authData.value = data.accessCodes
  // console.log(authData.value.length)
}

defineExpose({
  getAtuhList
})

onMounted(async () => {
  tableKey.value = 0;
})

// 监听对象类型 props（需要深度监听）
watch(() => props.tenantId,
  (newVal, oldVal) => {
    console.log('projectId 变化:', newVal, oldVal);
    tenantId.value = newVal;
  },
  { deep: true } // 深度监听对象内部属性变化
);

</script>

<template>
  <div class="con">
    <div class="flex w-100" style="">
      <!-- <div class="p-relative">
        <Tabs v-model:activeKey="authTabActive" class="h-100 z-index" :tab-position="'left'" @change="selectAuthTab">
          <TabPane v-for="(item,i) in authTypeList" class="tab-style" :key="item.id" :tab="item.name">
          </TabPane>
        </Tabs>
      </div> -->
      <div class="table">
        <Table :columns="columns" :data-source="tableData" :row-selection="rowSelection"
        :key="tableKey"
        :expandedRowKeys="expandedRowKeys"
        :pagination="false"
        :row-key="(record) => record.id"
        @expand="openRow"
        :scroll="{ x: 300, y: 350 }">
        </Table> 
      </div>
    </div>
  </div>
</template>
