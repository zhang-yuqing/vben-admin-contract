<script lang="ts" setup>
import { ref,onMounted,h,nextTick } from "vue";
import { Input, message,Button,Select,Tag,Tabs,Popconfirm ,Table,Upload,InputNumber,SelectOption } from "ant-design-vue";
import { $t } from '#/locales';
import { getAccessInfoList,delAccessInfo } from '#/api'
import {useVbenModal,  AnalysisChartCard, useVbenDrawer } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { handleIsCode,getNeedMerge } from '#/common'
const [Drawer, drawerApi] = useVbenDrawer();

const [Modal, modalApi] = useVbenModal();

import InfoTemp from './component/info.vue'
import InterfaceTemp from './component/interface.vue'
import UploadInfoTemp from './component/uploadInfo.vue'

const { TabPane } = Tabs;
const acitveTab = ref<number>(1)

//表格
const fromInfo = ref<Object>({
  // page:{
  //   page: 1,
  //   size: 999999999999
  // }
})
const columns = ref([
  { 
    dataIndex: 'module', 
    title: $t('page.platformauthManage.module'),
    customCell: (row:any) => ({ rowSpan: row.rowSpan || 0 })
  },
  { dataIndex: 'group', title: $t('page.platformauthManage.group'),
    customCell: (row:any) => ({ rowSpan: row.rowTypeSpan || 0 })
  },
  { dataIndex: 'name', title: $t('page.platformauthManage.auth'),
   },
  { dataIndex: 'code', title: $t('page.platformauthManage.authCode'),
   },
  { dataIndex: 'isNeedAuth', title: $t('page.platformauthManage.isAuthentication'),
   },
  { dataIndex: 'desc', title: $t('page.common.desc') ,
   },
  {
    dataIndex: 'action',
    fixed: 'right',
    slots: { default: 'action' },
    title:$t('page.common.action'),
    width: 200,
    
  },
])

const tableData = ref([])

// 处理数据rowSpan函数
const handleData = (array, key,type) => {
  if(array.length === 0) return
  let arr = [...array]

  // 1、startItem(默认rowSpan = 1)记录开始计数的对象
  let startItem:any = arr[0]
  let startItems:any = arr[0]
  startItem.rowSpan = 1
  startItems.rowTypeSpan = 1
  // 2、遍历数组，取下一项进行比较，当name相同则startItem的rowSpan+1, 否则设置新的startItem为下一项
  arr.forEach((item:any, index) => {
    let nextItem:any = arr[index+1] || {}
    if(item[key] === nextItem[key]){
      startItem.rowSpan++
    }else{
      startItem = nextItem
      startItem.rowSpan = 1
    }
  })
  // 2、遍历数组，取下一项进行比较，当name相同则startItem的rowSpan+1, 否则设置新的startItem为下一项
  arr.forEach((item:any, index) => {
    let nextItem:any = arr[index+1] || {}
    if(item[type] === nextItem[type]){
      startItems.rowTypeSpan++
    }else{
      startItems = nextItem
      startItems.rowTypeSpan = 1
    }
  })
  return arr
}
  
const tableArr = ref([])
const searchArr = ref([{label:"全部模块",value:"全部模块"}])

const getList = async(params) => {
  const { code,data,msg } = await getAccessInfoList(params);
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  // tableData.value = data.list//getNeedMerge(data.list, tempcol.value)
  let modulelist = dealTableModuleList(data.list)
  searchArr.value = modulelist?.map(item => {
    return {label:item,value:item}
  })
  console.log(searchArr.value)
  let grouplist = dealTableGroupList(data.list,modulelist)
  let list = reorganizeDynamicData(data.list,modulelist,grouplist)
  tableData.value = handleData(list, 'module','group')
  tableArr.value = handleData(list, 'module','group')
}

const dealTableModuleList = (data) => {
  // 方法1：使用Set和map去重（推荐）
  const uniqueModules2 = data?.filter((item, index, self) => {
    // 只保留第一次出现的模块
    return self.findIndex(i => i.module === item.module) === index;
  }).map(item => item.module);
  return uniqueModules2;
}

const dealTableGroupList = (data, moduleOrder) => {
  // 创建结果对象
  const result = {};
  
  // 初始化每个模块的分组数组
  moduleOrder.forEach(module => {
    result[module] = [];
  });
  
  // 用于记录每个模块下已添加的分组（去重）
  const addedGroups = {};
  moduleOrder.forEach(module => {
    addedGroups[module] = new Set();
  });
  
  // 遍历数据，提取分组
  data.forEach(item => {
    const { module, group } = item;
    // 只处理在moduleOrder中定义的模块
    if (moduleOrder.includes(module) && !addedGroups[module].has(group)) {
      // 添加新分组并标记为已添加
      result[module].push(group);
      addedGroups[module].add(group);
    }
  });
  
  return result;
}

/**
 * 按module和group重组动态数据，使相同类别集中展示
 * @param {Array} data - 接口获取的动态数据
 * @param {Array} moduleOrder - 模块的优先展示顺序
 * @param {Object} groupOrder - 每个模块下分组的优先展示顺序
 * @returns {Array} 重组后的有序数据
 */
function reorganizeDynamicData(
  data,
  moduleOrder,// = ['基础', '物联网'], // 模块展示顺序
  groupOrder// = {
  //   '基础': ['模块管理'], // 基础模块下的分组顺序
  //   '物联网': ['产品管理', '设备自定义'] // 物联网模块下的分组顺序
  // }
) {
  // 1. 创建分组映射：module -> group -> 数据列表
  const groupMap = {};
  
  data.forEach(item => {
    // 初始化模块分组
    if (!groupMap[item.module]) {
      groupMap[item.module] = {};
    }
    const moduleGroup = groupMap[item.module];
    
    // 初始化组内分组
    if (!moduleGroup[item.group]) {
      moduleGroup[item.group] = [];
    }
    
    // 添加数据到对应分组
    moduleGroup[item.group].push({...item}); // 深拷贝避免修改原数据
  });
  
  // 2. 按照指定顺序重组数据
  const result = [];
  
  // 按模块顺序处理
  moduleOrder.forEach(module => {
    if (groupMap[module]) {
      // 按分组顺序处理当前模块下的分组
      groupOrder[module]?.forEach(group => {
        if (groupMap[module][group]) {
          result.push(...groupMap[module][group]);
        }
      });
      
      // 处理未在groupOrder中定义的分组（可选）
      Object.keys(groupMap[module]).forEach(group => {
        if (!groupOrder[module]?.includes(group)) {
          result.push(...groupMap[module][group]);
        }
      });
    }
  });
  
  // 处理未在moduleOrder中定义的模块（可选）
  Object.keys(groupMap).forEach(module => {
    if (!moduleOrder.includes(module)) {
      Object.values(groupMap[module]).forEach(groupItems => {
        result.push(...groupItems);
      });
    }
  });
  
  return result;
}


const type = ref('add')
const interfaceTitle = ref('')
//新增
const refInfoTemp = ref(null)
const refInterfaceTemp = ref(null)
const showModel = (value,obj) => {
  type.value = value;
  drawerApi.open();
  nextTick(() => {
    value !== 'interface' ? refInfoTemp.value.resetFunc(value,obj) : 
    (interfaceTitle.value = obj.name +'('+ $t('page.platformauthManage.interfaceTitleText')+')', refInterfaceTemp.value.resetFunc(obj))
  })
}

const handleModelEvent = async() => {
  // tableApi.reload();
  await getList({})
  drawerApi.close();
}

//删除
const delInfo = async (obj) => {
  const { code,msg } = await delAccessInfo({id:obj.id})
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  message.success(msg)
  await getList({})
}

const detailId = ref(null)
const refInfo =ref(null)
const editInfo = (obj) => {
  type.value = "edit";
  detailId.value = obj.id;
  drawerApi.open();
  nextTick(() => {
    refInfo.value.getOpenAuthInfo(obj)
  })
}

const handleModel = () => {
  modalApi.close();
  getList({});
}
const refUploadInfoTemp = ref(null)
const fileModel = () => {
  console.log('弹窗')
  modalApi.open();
}



//模块搜索
const searchModule = ref('全部模块');
const searchInfo = ref('');
//搜索查询tableArr.value
const searchTableFunc = () => {
  console.log(searchModule.value)
  if(searchModule.value == "全部模块"){
    tableData.value = [];
    return
  }
  
  const list = tableData.value?.filter(item => item.module == searchModule.value)
  console.log('search--',list)
  const arr = list?.filter(item => item.group == searchInfo.value)
  tableData.value = searchInfo.value == '' ? list : handleData(arr, 'module','group')
  console.log('search--',arr)
}

//重置搜索
const resetSearchFunc = () => {
  searchModule.value = "全部模块";
  searchInfo.value = "";
  // tableData.value = tableArr.value;
  getList({});
}

onMounted(() => {
  getList({});
})
</script>

<template>
  <div class="p-20">
    <AnalysisChartCard class="w-100 p-relative" :title="$t('page.platformauthManage.title')">
      <div class="mb-10 flex">
        <div class="w-70">
          <Input class="w-50 mr-20" v-model:value="searchInfo">
            <template #addonBefore>
              <Select style="min-width: 120px" v-model:value="searchModule">
                <SelectOption v-for="(item,i) in searchArr" :key="i" :value="item.value">{{ item.label }}</SelectOption>
              </Select>
            </template>
          </Input>
          <Button type="primary" @click="searchTableFunc" class="mr-20">{{ $t('page.common.searchBtn') }}</Button>
          <Button @click="resetSearchFunc" >{{ $t('page.common.reset') }}</Button>
        </div>
        <div class="w-30 text-right">
          <Button type="primary" @click="fileModel" ghost class="mr-20">{{ $t('page.common.importText') }}</Button>
          <Button type="primary" @click="showModel('add')">{{ $t('page.common.add') }}</Button>
        </div>
      </div>
        <Table
        :scroll="{ x: 800, y: 420 }"
        :rowKey="(record, index) => { return index; }"
        :columns="columns"
        :dataSource="tableData"
        size="middle"
        class="table-standbook"
        :pagination="false"
        @change="onPageChanged"
        bordered
      >
        <template #bodyCell="{ column, record }">
          <!-- <template v-if="column.dataIndex === 'authType'">
            <a href="javascript:;">{{ record.authType }}</a>
          </template> -->
          <template v-if="column.dataIndex === 'isNeedAuth'">
            {{ record.isNeedAuth == 1 ? $t('page.common.yes') : $t('page.common.no') }}
          </template>
          <template v-if="column.dataIndex === 'action'">
            <Tag type="text" color="success" class="pointer" @click="showModel('edit',record)">{{ $t('page.common.edit') }}</Tag>
            <Popconfirm
                :title="$t('page.common.delTipTitle')"
                :ok-text="$t('page.common.confirm')"
                :cancel-text="$t('page.common.cancel')"
                @confirm="delInfo(record)"
                @cancel="cancel"
              >
                <Tag type="text" color="error" class="pointer" >{{ $t('page.common.delete') }}</Tag>
            </Popconfirm>
            <Tag type="text" color="success" class="pointer" @click="showModel('interface',record)" >{{ $t('page.platformauthManage.InterfaceText') }}</Tag>
          </template>
        </template>
      </Table>
    </AnalysisChartCard>
    <Drawer class="w-[1000px]" :footer="false" :title="type == 'add' ? $t('page.common.add') : type == 'interface' ? interfaceTitle :$t('page.common.edit')">
      <InfoTemp ref="refInfoTemp" v-if="type !== 'interface'" @handleModelEvent="handleModelEvent"/>
      <InterfaceTemp ref="refInterfaceTemp" v-else  @handleModelEvent="handleModelEvent"/>
    </Drawer>
    <Modal class="w-[600px]" :footer="false" :title="$t('page.platformauthManage.importText')">
      <UploadInfoTemp ref="refUploadInfoTemp" @handleModel="handleModel"/>
    </Modal>
  </div>
</template>
<style lang="less" scoped>
:deep(.vxe-grid){
  padding: 8px 0;
}
</style>
