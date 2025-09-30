<script lang="ts" setup>
import { ref,onMounted,h,nextTick } from "vue";
import { Input, message,Button,Select,Tag,Tabs,Popconfirm  } from "ant-design-vue";
import { $t } from '#/locales';
import { getDictDetailList } from '#/api'
import { useVbenModal,AnalysisChartCard, useVbenDrawer,useVbenForm } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { handleIsCode } from '#/common'

import DetailModel from './detailModel.vue' 
import Codemirror from "codemirror-editor-vue3";

const [Modal, modalApi] = useVbenModal();
const emit = defineEmits<{ select: [string] }>();

const tenantCode = localStorage.getItem('tenantCode');
const type = ref('add')

const fromInfo = ref({
  page:{
    page: 1,
    size: 20
  },
  dictCode: "",
  group:"",
  name:"",
  status:null
})


//搜索表单
const [SearchForm,{resetForm,getValues,setValues}] = useVbenForm({
  // 默认展开
  collapsed: false,
  // 所有表单项共用，可单独在表单内覆盖
  commonConfig: {
    // 所有表单项
    componentProps: {
      class: 'w-full',
    },
    labelWidth: 50
  },
  // 提交函数
  showDefaultActions:false,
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
      label: $t('page.dictManage.name'),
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
      label: $t('page.dictManage.num'),
    },
    {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Select',
      componentProps: {
        allowClear: true,
        filterOption: true,
        // 1 GET 2 POST 3 HEAD 4 OPTIONS 5 PUT 6 DELETE 7 TRACE 8 CONNECT 9 其它
        options: [
          {label: $t('page.common.enable'),value: 1},
          {label: $t('page.common.forbidden'),value: 2},
        ],
        placeholder: $t('page.common.selectPlaceholder'),
        showSearch: false,
      },
      // 字段名
      fieldName: 'status',
      // 界面显示的label
      label: $t('page.feedback.status'),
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
  let params = await getValues();
  fromInfo.value = {...fromInfo.value,...params}
  console.log(fromInfo.value)
  await tableApi.reload();
}
async function onReset() {
  await resetForm();
  // await setValues({group:"",name:"",status:null});
  fromInfo.value.page.page = 1;
  fromInfo.value.page.size = 20;
  fromInfo.value.group = "";
  fromInfo.value.name = "";
  fromInfo.value.status = null;
  await tableApi.reload();
}


//表格

const gridOptions = {
  columns: [
    { field: 'id', title: $t('page.dictManage.id')},
    { field: 'label', title: $t('page.dictManage.name')},
    { field: 'value', title: $t('page.dictManage.num') },
    { field: 'body', title: $t('page.dictManage.text'),slots: { default: 'bodyInfo' } },
    { field: 'sort', title: $t('page.departmentManage.sort') ,slots: { default: 'sort' }},
    { field: 'desc', title: $t('page.common.desc') },
    { field: 'structType', title: $t('page.dictManage.type'),slots: { default: 'structType' } },
    { field: 'status', title: $t('page.feedback.status'),slots: { default: 'status' } },
    {
      field: 'action',
      fixed: 'right',
      slots: { default: 'action' },
      title:$t('page.common.action'),
      width: 120,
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
const dictCodes = ref([])
const [Grid,tableApi] = useVbenVxeGrid({ gridOptions })

const getList = async(params) => {
  const { code,data,msg } = await getDictDetailList(params);
  if(!handleIsCode(code)){
    message.error(msg)
    return
  } 
  data.items = data.list || [];
  // console.log(data)
  return data
}

const dictInfoObj = ref(null)
//获取详情
const getInfo = async (val,obj) => {
  type.value = val;
  resetForm();
  dictInfoObj.value = obj;
  fromInfo.value.dictCode = obj.code;
  tableApi.reload();
}

//自定义字典
const bodyValue = ref('')
const modelType = ref('add')

const viewBody = (type,obj) => {
  modelType.value = 'body';
  bodyValue.value = obj.body;
  modalApi.open();
}

const refDetailModel = ref(null)
const showModel = (type,obj) => {
  modelType.value = type;
  // console.log(dictInfoObj.value)
  // obj.parentID = dictInfoObj.value.id
  modalApi.open();
  nextTick(() => {
    refDetailModel.value.getInfo(type,obj,dictInfoObj.value)
  })
}

const handleModelEvent = () => {
  modalApi.close();
  tableApi.reload();
}

onMounted(() => {
})
defineExpose({
  getInfo
})

</script>
<template>
  <div class="w-100">
    <SearchForm />
    <div class="flex w-100">
      <div class=" w-100 text-right">
        <Button class="mr-20" type="default" @click="onReset">{{ $t('page.common.reset') }}</Button>
        <Button class="mr-20" type="primary" @click="onSubmit">{{ $t('page.common.searchBtn') }}</Button>
        <Button class="mr-20" type="primary" @click="showModel('add', null)">{{ $t('page.common.add') }}</Button>
      </div>
    </div>
    <Grid>
        <template #structType="{ row }">
          {{ row.structType == 1 ? $t('page.dictManage.list') : $t('page.dictManage.tree') }}
        </template>
        <template #bodyInfo="{ row }">
          <Tag class="pointer" color="cyan" @click="viewBody('body',row)"> {{ $t('page.common.view') }} </Tag>
        </template>
        <template #status="{ row }">
          <Tag :color="row.status == 1 ? 'success' : 'error' " :bordered="false"> {{ row.status == 1 ? $t('page.common.enable') : $t('page.common.forbidden') }} </Tag>
        </template>
        <template #sort="{ row }">
          {{ row.sort == 1 ? $t('page.common.enable') : $t('page.common.forbidden') }}
        </template>
        <template #action="{ row }">
          <Tag type="text" color="success" class="pointer" @click="showModel('edit',row)">{{ $t('page.common.edit') }}</Tag>
          <Popconfirm
              :title="$t('page.common.delTipTitle')"
              :ok-text="$t('page.common.confirm')"
              :cancel-text="$t('page.common.cancel')"
              @confirm="delInfo(row)"
              @cancel="cancel"
            >
              <Tag type="text" color="error" class="pointer" >{{ $t('page.common.delete') }}</Tag>
          </Popconfirm> 
        </template>
      </Grid>
      <Modal class="w-[600px]" :footer="false" :title="$t('page.common.view') + $t('page.dictManage.text')">
        <div class="w-100" v-if="modelType == 'body'">
          <Codemirror v-model:value="bodyValue" :height="1000"></Codemirror>
        </div>
        <div class="w-100" v-else>
          <DetailModel ref="refDetailModel" @handleModelEvent="handleModelEvent" />
        </div>
      </Modal>
  </div>
</template>
