<script setup lang="ts">
import { ref,onMounted,h,nextTick,defineExpose,watch } from "vue";
import { Input, message,Button,Select,Tag,Tabs ,Image,Popconfirm,Table,Checkbox  } from "ant-design-vue";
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
// 递归收集id的函数
const collectIds = (obj) => {
  const ids = [obj.id]; // 先添加当前对象的id
  // 如果有children，递归处理每个子对象并合并id数组
  if (obj.children && obj.children.length) {
    obj.children.forEach(child => {
      ids.push(...collectIds(child));
    });
  }
  return ids;
}

const toggleArrayItem = (arr, target) => {
  // 检查数组中是否包含目标元素
  const index = arr.indexOf(target); // 也可用 arr.includes(target) 判断
  
  if (index !== -1) {
    // 存在则删除（通过索引删除）
    arr.splice(index, 1);
  } else {
    // 不存在则添加
    arr.push(target);
  }
  
  return arr; // 返回修改后的数组
}
const getDiff = (arr1, arr2) => {
   // 将数组转为 Set 提升查询效率
  const setA = new Set(arr1);
  const setB = new Set(arr2);

  // 筛选仅在 arr1 中存在的元素
  const uniqueToArr1 = arr1.filter(item => !setB.has(item));
  // 筛选仅在 arr2 中存在的元素
  const uniqueToArr2 = arr2.filter(item => !setA.has(item));

  // 合并结果
  return [...uniqueToArr1, ...uniqueToArr2];
}
const changeRows = (row) => {
  console.log(row)
}
let filterList = ref([])

// 存储选中的节点 ID（受控状态）
const selectedRowKeys = ref([]);

// 递归获取某个节点的所有子节点 ID（包括深层子节点）
const getAllChildIds = (record) => {
  let ids = [];
  if (record.children && record.children.length) {
    record.children.forEach(child => {
      ids.push(child.id);
      // 递归收集子节点的子节点 ID
      ids = [...ids, ...getAllChildIds(child)];
    });
  }
  return ids;
};
const isAcitve = ref(false)
// 处理单个节点的勾选/取消
const handleSelect = (record, selected) => {
  const { id, children } = record;
  let newSelectedKeys = [...selectedRowKeys.value];
    console.log(newSelectedKeys)
  if (selected) {
    // 勾选操作
    if (children && children.length) {
      // 父节点：添加自身 ID + 所有子节点 ID
      console.log("4",newSelectedKeys,id)
      const childIds = getAllChildIds(record);
      newSelectedKeys = [...newSelectedKeys, id, ...childIds];
    } else {
      // 子节点：仅添加自身 ID
      console.log("3",newSelectedKeys,id)
      newSelectedKeys.push(id);
    }
    isAcitve.value = false;
  } else {
    // 取消勾选操作
    if (children && children.length) {
      // 父节点：移除自身 ID + 所有子节点 ID
      const childIds = getAllChildIds(record);
      newSelectedKeys = newSelectedKeys.filter(
        key => key !== id && !childIds.includes(key)
      );
    } else {
      // 子节点：仅移除自身 ID
      newSelectedKeys = newSelectedKeys.filter(key => key !== id);
    }
    isAcitve.value = true;
  }

  // 去重并更新选中状态（避免重复添加）
  selectedRowKeys.value = [...new Set(newSelectedKeys)];
  selectedRowKeys.value = [...selectedRowKeys.value,...authData.value]
  selectedRowKeys.value = [...new Set(selectedRowKeys.value)]
  console.log(selectedRowKeys.value)
  rowSelection.value.selectedRowKeys = selectedRowKeys.value
  if(!isAcitve.value){
    editAuthInfo()
  }
};

// 处理全选/取消全选（可选）
const handleSelectAll = async(selected, selectedRows) => {
  if (selected) {
    // 全选：收集所有节点 ID
    const getAllIds = (data) => {
      let ids = [];
      data.forEach(item => {
        ids.push(item.id);
        if (item.children) ids = [...ids, ...getAllIds(item.children)];
      });
      return ids;
    };
    selectedRowKeys.value = getAllIds(tableData.value);
    rowSelection.value.selectedRowKeys = selectedRowKeys.value
  } else {
    // 取消全选：清空选中
    selectedRowKeys.value = [];
    rowSelection.value.selectedRowKeys = selectedRowKeys.value
  }
  getAtuhList(tenantInfo.value)
  editAuthInfo()
};

const editAuthInfo = async () => {
  let data = [...new Set(selectedRowKeys.value)];
  const { code,msg } = await editTenantMenuInfo({tenantCode:tenantInfo.value.code,accessMenuIds:data})
  if(!handleIsCode(code)){
    message.error(msg);
    return;
  }
  message.success(msg);
  getAtuhList(tenantInfo.value)
}

const rowSelection = ref({
  type: 'checkbox',
  // defaultSelectedRowKeys: authData.value,
  selectedRowKeys: authData.value,
  onChange: (keys) => {
    // 基础 onChange 事件（保持选中状态同步）
    // selectedRowKeys.value = selectedRowKeys.value;
    selectedRowKeys.value = keys;
    console.log("a",selectedRowKeys.value)
    if(isAcitve.value){
      rowSelection.value.selectedRowKeys = selectedRowKeys.value;
      editAuthInfo();
    }
  },
  onSelect: handleSelect, // 单个节点勾选/取消回调
  onSelectAll: handleSelectAll, // 全选回调
  // 禁用父节点的"半选"状态（子节点操作不影响父节点）
  hideDefaultSelections: true,
  // checkStrictly: false,
  // type: 'checkbox', // 或 'radio' 单选
  // onChange: async (selectedRowKeys, selectedRows) => {
  //   // authData.value = selectedRowKeys
  //   let arr = [];
  //   if(selectedRows.length != 0){
  //     selectedRows.map(item => {
  //       // console.log(collectIds(item))
  //       arr = [...collectIds(item)] //...arr,
  //     })
  //     arr = [...new Set(arr)]; // 转换为数组
  //   }
  //   console.log(arr)
  //   console.log(authData.value)
  //   console.log([...arr,...authData.value])
  //   rowSelection.value.selectedRowKeys = [...arr,...authData.value];
  //   // const diff = [];
  //   // filterList.value = selectedRowKeys;
  //   // if(filterList.value.length != 0){
  //   //   console.log(filterList.value)
  //   //   console.log(selectedRowKeys)
  //   //   // let s = getDiff(filterList.value,selectedRowKeys)
  //   //   const bSet = new Set(selectedRowKeys);
  //   //   const diff = filterList.value.filter(item => !bSet.has(item));
  //   //   console.log(diff)
  //   // }
  //   // console.log(filterList.value,selectedRowKeys)
  //     // console.log(selectedRowKeys)
  //   // console.log(toggleArrayItem(arr,selectedRows[0].id),selectedRows[selectedRows.length -1].id)
  //   // rowSelection.value.selectedRowKeys = toggleArrayItem(arr,0)
  //   // let a = toggleArrayItem(arr,0)
  //   // console.log(rowSelection.value.selectedRowKeys)
  //   // if(selectedRows.children){
     
  //   // }
  //   // rowSelection.value.selectedRowKeys = selectedRowKeys
  //   // const { code,msg } = await editTenantMenuInfo({tenantCode:tenantInfo.value.code,accessMenuIds:selectedRowKeys})
  //   // if(!handleIsCode(code)){
  //   //   message.error(msg);
  //   //   return;
  //   // }
  //   // message.success(msg);
  //   // console.log(selectedRowKeys)
  //   // selectedRows.forEach(item => {
  //   //   this.defaultCheckedId.push(item.id)//在默认选中的基础上，做了另外选择（如果没写，则会出现的问题：除了选中id为1，2，3，的数据，选择不上其他数据）
  //   // })
  //   // authData.value?.forEach((item,i) => {
  //   //   selectedRowKeys.forEach(obj => {
  //   //     if(item == obj){
  //   //       console.log(item+'--------'+i)
  //   //     }
  //   //   })
  //   // })
  //   // rowSelection.value.selectedRowKeys = authData.value.filter(item => selectedRowKeys.includes(item));
  //   // authData.value = authData.value.filter(item => selectedRowKeys.includes(item));
  //   // console.log(rowSelection.value.selectedRowKeys.length,authData.value.length)
  //   // authData.value = authData.value.filter((item) => item != selectedRowKeys)
  //   // console.log(`selectedRowKeys: ${selectedRowKeys}`, 'selectedRows: ', selectedRows);
  // },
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
  // expandedRowKeys.value = [];
  await getList()
  const { code,data,msg } = await getTenantMenuList({code:val.code})//,isRetTree: true
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  const timer = setTimeout(() => {
    clearTimeout(timer)
    data.list = data.list || [];
    authData.value = data.list?.map(item => item.templateID);
    console.log(authData.value);
    rowSelection.value.selectedRowKeys = authData.value || [];
    // rowSelection.value.selectedRowKeys.push(95)
    // console.log(rowSelection.value.selectedRowKeys)
  },500)
  // await Promise.resolve(); // 等效于nextTick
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
      </div> :row-selection="rowSelection"   -->
      <div class="table">
        <Table :columns="columns" :data-source="tableData" :row-selection="rowSelection"
          :pagination="false"
          :expandedRowKeys="expandedRowKeys"
          :row-key="(record) => record.id"
          @expand="openRow"
          :scroll="{ x: 300, y: 350 }">
          <!-- <template #checkbox="{ row }">
            <Checkbox v-model:checked="row.id">cs</Checkbox>
          </template> -->
          </Table> 
      </div>
    </div>
  </div>
</template>
