<script lang="ts" setup>
import { ref,onMounted,h,defineProps,watchEffect,watch,defineExpose,nextTick } from "vue";
import { Input, message,Button,Select,Tag,Tabs, Upload,Table,Image,Switch,Alert,Popconfirm } from "ant-design-vue";
import { CloseCircleOutlined,PlusOutlined,LeftSquareOutlined,RightSquareOutlined,ExclamationCircleOutlined,MinusSquareOutlined } from '@ant-design/icons-vue';
import { $t } from '#/locales';

import { useVbenForm, z  } from '#/adapter/form';
import { useVbenModal, VbenButton, useVbenDrawer } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { useVbenVxeGrid } from '#/adapter/vxe-table';

import { getAccessApiList ,delAccessApiInfo,setAccessApiInfo,editAccessApiInfo } from '#/api'

import { handleIsCode } from '#/common'

const [Modal, modalApi] = useVbenModal();

const emit = defineEmits<{ select: [string] }>();

const showDefaultBtn = ref(true)

const detailInfo = ref(null)

const fromInfo = ref({
  page:{
    page: 1,
    size: 20,
  },
  accessCode: ''
})

const resetFunc = (obj) => {
  detailInfo.value = obj
  fromInfo.value.accessCode = obj.code;
  if( obj.code == '') return;
  tableApi.reload();
}
const gridOptions = {
  columns: [
    { field: 'name', title: $t('page.platformauthManage.portName') },
    { field: 'route', title: $t('page.platformauthManage.portUrl') },
    { field: 'method', title: $t('page.platformauthManage.portType') },
    { field: 'businessType', title: $t('page.platformauthManage.portBusinessType') ,slots: { default: 'businessType' },},
    { field: 'isAuth', title: $t('page.platformauthManage.isAuth'),slots: { default: 'isAuth' }, },
    { field: 'recordLogMode', title: $t('page.platformauthManage.log') },
    { field: 'desc', title: $t('page.common.desc') },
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

const [Grid,tableApi] = useVbenVxeGrid({ gridOptions });


//获取列表
const getList = async(params) => {
  const { code,data,msg } = await getAccessApiList(params);
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  data.items = data.list || [];
  return data
}

//删除
const delInfo = async (obj) => {
  const { code,msg } = await delAccessApiInfo({id:obj.id})
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  message.success(msg)
  tableApi.reload();
}


//弹窗
const modelType = ref('add');
const apiInfo = ref(null)
const showModel = (typeValue,obj)  => {
  modelType.value = typeValue;
  modalApi.open()
  console.log(typeValue,obj)
  nextTick(() => {
    typeValue != 'add' ? (setValues(obj),apiInfo.value = obj) : resetForm();
    setFieldValue("accessCode",fromInfo.value.accessCode)
  })
}

//表单内容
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
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Input',
      // 对应组件的参数
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      // 字段名
      fieldName: 'accessCode',
      defaultValue: fromInfo.value.accessCode,
      disabled:true,
      // 界面显示的label
      label: $t('page.platformauthManage.authCode'),
      // rules: 'required',
      rules: z.string().min(1, { message:  $t('page.platformauthManage.authCode')}),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'route',
      label: $t('page.platformauthManage.portUrl'),
      rules: z.string().min(1, { message:  $t('page.platformauthManage.portUrl')}),
    },
    {
      component: 'Select',
      componentProps: {
        allowClear: true,
        filterOption: true,
        // 1 GET 2 POST 3 HEAD 4 OPTIONS 5 PUT 6 DELETE 7 TRACE 8 CONNECT 9 其它
        options: [
          {label: 'GET',value: 'GET'},
          {label: 'POST',value: 'POST'},
          {label: 'HEAD',value: 'HEAD'},
          {label: 'OPTIONS',value: 'OPTIONS'},
          {label: 'PUT',value: 'PUT'},
          {label: 'DELETE',value: 'DELETE'},
          {label: 'TRACE',value: 'TRACE'},
          {label: 'CONNECT',value: 'CONNECT'},
          {label: $t('page.common.other'),value: $t('page.common.other')},
        ],
        placeholder: $t('page.common.selectPlaceholder'),
        showSearch: true,
      },
      defaultValue: 'GET',
      fieldName: 'method',
      label: $t('page.platformauthManage.portType'),
      rules: z.string().min(1, { message:  $t('page.platformauthManage.portType')}),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'name',
      label: $t('page.platformauthManage.portName'),
      rules: z.string().min(1, { message:  $t('page.platformauthManage.portName')}),
    },
    {
      component: 'Select',
      componentProps: {
        allowClear: true,
        filterOption: true,
        // 1 GET 2 POST 3 HEAD 4 OPTIONS 5 PUT 6 DELETE 7 TRACE 8 CONNECT 9 其它
        options: [
          {label: $t('page.platformauthManage.logText1'),value: 1},
          {label: $t('page.platformauthManage.logText2'),value: 2},
          {label: $t('page.platformauthManage.logText3'),value: 3},
        ],
        placeholder: $t('page.common.selectPlaceholder'),
        showSearch: true,
      },
      defaultValue: 1,
      fieldName: 'recordLogMode',
      label: $t('page.platformauthManage.log'),
    },
    {
      component: 'Select',
      componentProps: {
        allowClear: true,
        filterOption: true,
        options: [
          {label: $t('page.common.add'),value: 1},
          {label: $t('page.common.edit'),value: 2},
          {label: $t('page.common.delete'),value: 3},
          {label: $t('page.common.searchBtn'),value: 4},
          {label: $t('page.common.other'),value: 5},
        ],
        placeholder: $t('page.common.selectPlaceholder'),
        showSearch: true,
      },
      defaultValue: 1,
      fieldName: 'businessType',
      label: $t('page.platformauthManage.portBusinessType'),
      rules: 'required',
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      fieldName: 'desc',
      label: $t('page.common.desc'),
    },
    {
      component: 'RadioGroup',
      componentProps: {
        options: [
          {
            label: $t('page.common.yes'),
            value: 1,
          },
          {
            label: $t('page.common.no'),
            value: 2,
          },
        ],
      },
      defaultValue: 1,
      fieldName: 'isNeedAuth',
      label: $t('page.platformauthManage.isAuth'),
    },
  ]
})

async function onSubmit(values) { 
  const params = values;
  const { code,msg } = modelType.value == 'edit' ? (params.id = apiInfo.value.id, await editAccessApiInfo(params)) : await setAccessApiInfo(params)
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  modalApi.close();
  resetForm();
  tableApi.reload();
}

defineExpose({
  resetFunc
})


</script>


<template>
  <div class="w-100">
    <div class="mb-10 text-right">
      <Button type="primary" @click="showModel('add')"> {{ $t('page.common.add') }} </Button>
    </div>
    <Grid ref="gridRef">
      <template #businessType="{ row }">
        <!-- 1新增 2修改 3删除 4查询 5其它 -->
        {{ row.businessType == 1 ? $t('page.common.add') :
        row.businessType == 2 ? $t('page.common.edit') :
        row.businessType == 3 ? $t('page.common.delete') :
        row.businessType == 4 ? $t('page.userManage.searchBtn') : $t('page.common.other') }}
      </template>
      <template #isAuth="{ row }">
        {{ row.isAuth == 1 ? $t('page.common.yes') : $t('page.common.no') }}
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

    <Modal class="w-[600px]" :footer="false" :title="modelType == 'edit' ?  $t('page.common.edit') : $t('page.common.add')">
      <Form></Form>
    </Modal>
  </div>
</template>
<style lang="less" scoped>

</style>
