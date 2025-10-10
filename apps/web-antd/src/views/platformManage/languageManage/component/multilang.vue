<script lang="ts" setup>
import { ref,onMounted,h,nextTick } from "vue";
import { Input, message,Button,Select,Tag,Tabs,Popconfirm,Upload  } from "ant-design-vue";
import { $t } from '#/locales';
import { getMuleiLangList,delMuleiLangInfo,setMuleiLangInfo,editMuleiLangInfo } from '#/api'
import { useVbenModal,AnalysisChartCard, useVbenDrawer } from '@vben/common-ui';
import type { VxeGridProps,UploadProps } from '#/adapter/vxe-table';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { handleIsCode,handleTimestamp } from '#/common'
import { useVbenForm, z  } from '#/adapter/form';
const [Drawer, drawerApi] = useVbenDrawer();
  
const [Modal, modalApi] = useVbenModal();

const modelType = ref('add');
const detailInfo = ref(null)
const langInfo = ref(null)
const showModel = (type,obj) => {
  modelType.value = type;
  type != 'add' ? (fromInfo.value.languageCode = obj.code,detailInfo.value = obj,setValues(obj)): ''; 
  nextTick(() => {
    modalApi.open();
  })
}
//表格
const fromInfo = ref({
  page:{
    page: 1,
    size: 20
  },
  languageCode: "",
  responseCode:"",
  responseMessage: "",
})

const gridOptions = {
  columns: [
    { field: 'responseCode', title: $t('page.languageManage.responseCode')},
    { field: 'responseMessage', title: $t('page.languageManage.responseMessage')},
    { field: 'createdTime', title: $t('page.common.createTime'), slots: { default: 'createdTime' },},
    { field: 'sortOrder', title: $t('page.languageManage.sortOrder') },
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
        // /api/v1/system/multilang/response?languageCode=&responseCode=&responseMessage=&page=
        let params = `languageCode=${fromInfo.value.languageCode}&responseCode=${fromInfo.value.responseCode}&responseMessage=${fromInfo.value.responseMessage}`;//&page=${fromInfo.value.page}
          console.log(params)
        return await getList(params)
      },
    },
  },
  rowConfig: {
    isHover: true,
  },
};
const [Grid,tableApi] = useVbenVxeGrid({ gridOptions})
const getList = async(params) => {
  const { code,data,msg } = await getMuleiLangList(params);
  if(!handleIsCode(code)){
    message.error(msg)
    return
  } 
  data.items = data.list || [];
  // console.log(data)
  return data
}



const setInfoFunc = (type,obj) => {
  fromInfo.value.languageCode = obj.code
  langInfo.value = obj;
  tableApi.reload();
}

const searchFunc = () => {
  tableApi.reload();
}


//删除多语言信息
const delInfo = async (obj) => {
  const { code,msg } = await delMuleiLangInfo(obj.id)
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  message.success(msg)
  tableApi.reload();
}

/***
 * 表单内容
 */

const [Form,{resetForm,setFieldValue,setValues,updateSchema}] = useVbenForm({
  // 所有表单项共用，可单独在表单内覆盖
  commonConfig: {
    // 所有表单项
    componentProps: {
      class: 'w-full',
    },
  },
  // 提交函数
  showCollapseButton:false,
  handleSubmit: onSubmit,
  // 垂直布局，label和input在不同行，值为vertical
  // 水平布局，label和input在同一行
  scrollToFirstError: true,
  layout: 'horizontal',
  schema: [
    {
      component: 'InputNumber',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'responseCode',
      label: $t('page.languageManage.responseCode'),
      rules: z.number().min(1, { message:  $t('page.languageManage.responseCode')}),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'responseMessage',
      label: $t('page.languageManage.responseMessage'),
      rules: z.string().min(1, { message:  $t('page.languageManage.responseMessage')}),
    },
    {
      component: 'InputNumber',
      componentProps: {
        placeholder: $t('page.languageManage.sortOrder'),
      },
      fieldName: 'sortOrder',
      defaultValue: 0,
      label: $t('page.languageManage.sortOrder'),
    },
  ]
})


async function onSubmit(values){
  const params = values;
  params.languageCode = langInfo.value.code;
  params.languageId = langInfo.value.id;
  modelType.value == 'edit' ? params.id = detailInfo.value.id : '';
  console.log(params)
  // return;
  const { code,msg } =  modelType.value == 'edit' ? await editMuleiLangInfo(params) : await setMuleiLangInfo(params)
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  message.success(msg)
  resetForm()
  fromInfo.value.languageCode = langInfo.value.code;
  modalApi.close();
  tableApi.reload();
}


defineExpose({
  setInfoFunc
})
</script>



<template>
  <div class="w-100"> 
    <div class="mb-10 flex">
      <div class="w-40 flex group-con">
        <Input allow-clear style="width:80%" class="mr-10" v-model:value="fromInfo.responseMessage" :placeholder="$t('page.userManage.placeholder')"/>
        <Button  style="width:20%" type="primary" @click="searchFunc">{{ $t('page.userManage.searchBtn') }}</Button>
      </div>
      <div class="w-60 text-right">
        <Button type="primary" @click="showModel('add',null)">{{ $t('page.common.add') }}</Button>
      </div>
    </div>
    <div class="w-100 table">
      <Grid>
        <template #createdTime="{ row }">
          {{ handleTimestamp(row.createdTime) }}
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
    </div>
    <Modal class="w-[800px]" :footer="false" :title="modelType = 'add' ? $t('page.common.add') : $t('page.common.edit')">
      <Form></Form>
    </Modal>
  </div>
</template>
