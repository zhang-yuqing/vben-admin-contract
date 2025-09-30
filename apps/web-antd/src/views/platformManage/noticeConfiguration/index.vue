<script lang="ts" setup>
import { ref,onMounted,h,nextTick } from "vue";
import { Input, message,Button,Select,Tag,Tabs,Popconfirm,Table  } from "ant-design-vue";
import { $t } from '#/locales';
import { getNotifyList,delNotifyInfo } from '#/api'
import { AnalysisChartCard, useVbenDrawer } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { useVbenForm } from '#/adapter/form';
import { handleIsCode } from '#/common'
import InfoTemp from './component/info.vue'

const [Drawer, drawerApi] = useVbenDrawer();

const { TabPane } = Tabs;
const acitveTab = ref<number>(1)

//表格
const fromInfo = ref<Object>({
  withAdminUser:true,
  isGetAll: true,
  page:{
    page: 1,
    size: 20
  }
})
const columns = ref([
  { 
    dataIndex: 'group', 
    title: $t('page.noticeConfiguration.group'),
    customCell: (row:any) => ({ rowSpan: row.rowSpan || 0})
  },
  { dataIndex: 'code', title: $t('page.noticeConfiguration.code')},
  { dataIndex: 'name', title: $t('page.noticeConfiguration.name'),
   },
  { dataIndex: 'supportTypes', title: $t('page.noticeConfiguration.type'),
   width: 150,
   },
  { dataIndex: 'isRecord', title: $t('page.noticeConfiguration.record'),
   },
  { dataIndex: 'params', title: $t('page.noticeConfiguration.attr') ,
   },
   { dataIndex: 'desc', title: $t('page.noticeConfiguration.desc') ,
   },
  {
    dataIndex: 'action',
    fixed: 'right',
    slots: { default: 'action' },
    title:$t('page.common.action'),
    width: 100,
  },
])
const tableData = ref([])
const getList = async() => {
  const { code,data,msg } = await getNotifyList(fromInfo.value);
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  const list = data.list?.map(item => {
    item.rowSpan = item.children.length
    return item
  })
  // console.log(list)
  
  
// 执行扁平化
  const flattenedArray = flattenArray(list);
  let arr = [];
  flattenedArray?.forEach(item => {
    if(item.desc !== undefined){
      arr.push(item)
    }
  })
  tableData.value = handleData(arr,'group');

  // let list = data.list?.map(item => {
  //   item.userName = item.adminUser.userName
  //   return item
  // })
  // data.items = list;
  // console.log(data)
  // return data
}
 const handleData = (array, key) => {
  if(array.length === 0) return
  let arr = [...array]
  // 1、startItem(默认rowSpan = 1)记录开始计数的对象
  let startItem:any = arr[0]
  startItem.rowSpan = 1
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
  return arr
}
/**
 * 将嵌套数组扁平化为一维数组
 * @param {Array} arr - 嵌套数组
 * @param {Array} result - 结果数组（用于递归传递）
 * @returns {Array} 扁平后的一维数组
 */
function flattenArray(arr, result = []) {
    arr?.forEach(item => {
        // 复制当前项并移除children属性（避免嵌套）
        const { children, ...itemWithoutChildren } = item;
        // 将当前项添加到结果数组
        result.push(itemWithoutChildren);
        
        // 如果有children，递归处理
        if (item.children && item.children.length > 0) {
            flattenArray(item.children, result);
        }
    });
    return result;
}

//搜索表单
const [SearchForm,{resetForm}] = useVbenForm({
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
      component: 'Input',
      // 对应组件的参数
      componentProps: {
        placeholder:  $t('page.common.placeholder'),
      },
      // 字段名
      fieldName: 'name',
      // 界面显示的label
      label: $t('page.noticeConfiguration.name'),
    },
     {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Input',
      // 对应组件的参数
      componentProps: {
        placeholder:  $t('page.common.placeholder'),
      },
      // 字段名
      fieldName: 'code',
      // 界面显示的label
      label:$t('page.openAuthentication.code'),
    },
    {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Input',
      // 对应组件的参数
      componentProps: {
        placeholder:  $t('page.common.placeholder'),
      },
      // 字段名
      fieldName: 'group',
      // 界面显示的label
      label: $t('page.noticeConfiguration.group'),
    },
  ],
  // 是否可展开
  showCollapseButton: false,
  submitButtonOptions: {
    content: $t('page.common.searchBtn'),
  },
  wrapperClass: 'grid-cols-2 md:grid-cols-3',
});
async function onSubmit(values) {
  let params = {
    ...values,
    "page":{"page":1,"size":20}
  }
  fromInfo.value = Object.assign({},params,fromInfo.value)
  getList();
}

async function onReset() {
  resetForm();
  fromInfo.value = {
      withAdminUser:true,
      isGetAll: true,
      page:{
        page: 1,
        size: 20
      }
  }
  getList();
}

const childrenType = ref('add')
//新增
const detailInfo = ref(null)
const refInfoTemp = ref(null)
const btnFunc = (type,obj) => {
  childrenType.value = type;
  detailInfo.value = obj;
  console.log(obj)
  drawerApi.open();
  nextTick(() => {
    refInfoTemp.value.setInfoFunc(type,obj)
  })
}

//删除
const delInfo = async (obj) => {
  const { code,msg } = await delNotifyInfo({id:obj.id})
  if(!handleIsCode(code)){
    message.error(msg);
    return;
  }
  message.success(msg);
  await getList();
}

const handleModelEvent = async () => {
  drawerApi.close();
  await getList();
}

//处理通知类型

onMounted(() => {
  getList()
})
</script>

<template>
  <div>
    <AnalysisChartCard class="w-100 mb-20 p-relative" :title="$t('page.projectManage.title')">
      <div class="mb-10">
        <Button type="primary" @click="btnFunc('add',null)">{{ $t('page.common.add') }}</Button>
      </div>
      <SearchForm />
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
         <template v-if="column.dataIndex === 'supportTypes'">
          <!-- 支持的通知类型 sms(短信),email(邮箱),dingTalk(钉钉机器人),dingWebhook(钉钉webhook),wxEWebHook(企业微信webhook) -->
            <span v-for="(item,i) in record.supportTypes" :key="i">
               <Tag type="text" color="success">
                {{ 
                  item == 'sms' ? $t('page.noticeConfiguration.sms'):
                  item == 'email' ?  $t('page.noticeConfiguration.email'):
                  item == 'dingTalk' ?  $t('page.noticeConfiguration.dingTalk'):
                  item == 'dingWebhook' ?  $t('page.noticeConfiguration.dingWebhook'):                
                  $t('page.noticeConfiguration.wxEWebHook')
                }}</Tag>
            </span>
          </template>
          <template v-if="column.dataIndex === 'isRecord'">
              {{ record.isRecord == 1 ? $t('page.common.yes') : $t('page.common.no')  }}
          </template>
          <template v-if="column.dataIndex === 'params'">
              {{ record.params }}
          </template>
          <template v-if="column.dataIndex === 'action'">
            <Tag type="text" color="success" class="pointer" @click="btnFunc('edit',record)">{{ $t('page.common.edit') }}</Tag>
            <Popconfirm
                :title="$t('page.common.delTipTitle')"
                :ok-text="$t('page.common.confirm')"
                :cancel-text="$t('page.common.cancel')"
                @confirm="delInfo(record)"
                @cancel="cancel"
              >
                <Tag type="text" color="error" class="pointer" >{{ $t('page.common.delete') }}</Tag>
            </Popconfirm>
          </template>
        </template>
      </Table> 
    </AnalysisChartCard>
    <Drawer class="w-[600px]" :footer="false" :title="childrenType == 'add' ? $t('page.common.add') : $t('page.common.view')">
      <InfoTemp ref="refInfoTemp" @handleModelEvent="handleModelEvent"/>
    </Drawer>
  </div>
</template>
<style lang="less" scoped>
:deep(.vxe-grid){
  padding: 8px 0;
}
</style>
